import { isValidObjectId, Types } from "mongoose";
import { z } from "zod";
import { Comment } from "../../models/comment.model";
import { Notification } from "../../models/notification.model";
import { Post } from "../../models/post.model";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";

export const createCommentSchema = z.object({
  content: z.string().min(1).max(1000),
  parent_id: z
    .string()
    .refine((v) => isValidObjectId(v), "Invalid parent_id")
    .nullish(), // optional -> main comment, present -> reply
});

export const updateCommentSchema = z.object({ content: z.string().min(1).max(1000) });

// =============== CREATE (comment or reply) + auto notification ===============
export const createComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { content, parent_id } = req.body;
  const senderId = req.user!.id;

  const post = await Post.findById(postId);
  if (!post) throw new AppError("Post not found", 404);

  // who should be notified?
  let recipientId = post.author_id.toString(); // comment -> post owner
  let type: "comment" | "reply" = "comment";

  if (parent_id) {
    const parent = await Comment.findOne({ _id: parent_id, post_id: postId });
    if (!parent) throw new AppError("Parent comment not found in this post", 404);
    recipientId = parent.author_id.toString(); // reply -> parent comment owner
    type = "reply";
  }

  const comment = await Comment.create({
    post_id: postId,
    author_id: senderId,
    parent_id: parent_id || null,
    content,
  });

  // Auto-trigger notification (never notify yourself)
  if (recipientId !== senderId) {
    await Notification.create({
      recipient_id: recipientId,
      sender_id: senderId,
      type,
      target_id: comment._id,
      post_id: post._id,
    });
  }

  res.status(201).json({ success: true, data: comment });
});

// =============== READ ===============
type CommentNode = Record<string, any> & { replies: CommentNode[] };

// 1) fetch main comments (parent_id = null)
// 2) fetch their replies (parent_id = comment.id), level by level, to build the nested tree
export const getPostComments = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);

  const filter = { post_id: req.params.postId, parent_id: null };
  const [mainComments, total] = await Promise.all([
    Comment.find(filter)
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("author_id", "name")
      .lean(),
    Comment.countDocuments(filter),
  ]);

  const roots: CommentNode[] = mainComments.map((c) => ({ ...c, replies: [] }));
  const index = new Map<string, CommentNode>(roots.map((n) => [n._id.toString(), n]));
  let frontier = roots;

  while (frontier.length) {
    const replies = await Comment.find({ parent_id: { $in: frontier.map((n) => n._id) } })
      .sort({ created_at: 1 })
      .populate("author_id", "name")
      .lean();

    const nextLevel: CommentNode[] = [];
    for (const r of replies) {
      const node: CommentNode = { ...r, replies: [] };
      index.get(r.parent_id!.toString())!.replies.push(node);
      index.set(node._id.toString(), node);
      nextLevel.push(node);
    }
    frontier = nextLevel;
  }

  res.json({ success: true, page, limit, total, data: roots });
});

// direct replies of one comment
export const getReplies = asyncHandler(async (req, res) => {
  const replies = await Comment.find({ parent_id: req.params.commentId })
    .sort({ created_at: 1 })
    .populate("author_id", "name");
  res.json({ success: true, data: replies });
});

// =============== UPDATE (owner only) ===============
export const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new AppError("Comment not found", 404);
  if (comment.author_id.toString() !== req.user!.id) {
    throw new AppError("Only the comment owner can edit it", 403);
  }

  comment.content = req.body.content;
  await comment.save();
  res.json({ success: true, data: comment });
});

// =============== DELETE (comment owner or post owner) + cascade ===============
export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new AppError("Comment not found", 404);

  const post = await Post.findById(comment.post_id).select("author_id");
  const isCommentOwner = comment.author_id.toString() === req.user!.id;
  const isPostOwner = post?.author_id.toString() === req.user!.id;
  if (!isCommentOwner && !isPostOwner) {
    throw new AppError("Only the comment owner or the post owner can delete it", 403);
  }

  // collect the comment + all nested replies (any depth)
  const allIds: Types.ObjectId[] = [comment._id];
  let frontier: Types.ObjectId[] = [comment._id];
  while (frontier.length) {
    const children = await Comment.find({ parent_id: { $in: frontier } }).select("_id");
    frontier = children.map((c) => c._id);
    allIds.push(...frontier);
  }

  await Comment.deleteMany({ _id: { $in: allIds } });
  // auto-delete their notifications
  await Notification.deleteMany({ target_id: { $in: allIds } });

  res.json({ success: true, message: "Comment and its replies deleted", deleted: allIds.length });
});

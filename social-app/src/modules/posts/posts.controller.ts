import { z } from "zod";
import { Comment } from "../../models/comment.model";
import { Notification } from "../../models/notification.model";
import { Post } from "../../models/post.model";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";

export const postSchema = z.object({ content: z.string().min(1).max(2000) });

export const createPost = asyncHandler(async (req, res) => {
  const post = await Post.create({ author_id: req.user!.id, content: req.body.content });
  res.status(201).json({ success: true, data: post });
});

export const getPosts = asyncHandler(async (_req, res) => {
  const posts = await Post.find().sort({ created_at: -1 }).populate("author_id", "name");
  res.json({ success: true, data: posts });
});

export const getPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId).populate("author_id", "name");
  if (!post) throw new AppError("Post not found", 404);
  res.json({ success: true, data: post });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) throw new AppError("Post not found", 404);
  if (post.author_id.toString() !== req.user!.id) throw new AppError("Not allowed", 403);

  // clean everything that belongs to the post
  const comments = await Comment.find({ post_id: post._id }).select("_id");
  await Notification.deleteMany({ target_id: { $in: comments.map((c) => c._id) } });
  await Comment.deleteMany({ post_id: post._id });
  await post.deleteOne();

  res.json({ success: true, message: "Post deleted" });
});

import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate, validateObjectIds } from "../../middlewares/validate.middleware";
import commentsRouter from "../comments/post-comments.routes";
import { createPost, deletePost, getPost, getPosts, postSchema } from "./posts.controller";

const router = Router();
router.use(authenticate);

router.post("/", validate(postSchema), createPost);
router.get("/", getPosts);
router.get("/:postId", validateObjectIds("postId"), getPost);
router.delete("/:postId", validateObjectIds("postId"), deletePost);

// /api/posts/:postId/comments
router.use("/:postId/comments", validateObjectIds("postId"), commentsRouter);

export default router;

import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { createComment, createCommentSchema, getPostComments } from "./comments.controller";

// mounted at /api/posts/:postId/comments
const router = Router({ mergeParams: true });
router.post("/", validate(createCommentSchema), createComment);
router.get("/", getPostComments);
export default router;

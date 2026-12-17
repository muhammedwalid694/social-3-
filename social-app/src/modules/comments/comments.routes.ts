import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate, validateObjectIds } from "../../middlewares/validate.middleware";
import { deleteComment, getReplies, updateComment, updateCommentSchema } from "./comments.controller";

// mounted at /api/comments
const router = Router();
router.use(authenticate);

router.get("/:commentId/replies", validateObjectIds("commentId"), getReplies);
router.patch("/:commentId", validateObjectIds("commentId"), validate(updateCommentSchema), updateComment);
router.delete("/:commentId", validateObjectIds("commentId"), deleteComment);
export default router;

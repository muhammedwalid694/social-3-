import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { validateObjectIds } from "../../middlewares/validate.middleware";
import {
  deleteNotification,
  getMyNotifications,
  markAllAsSeen,
  markAsSeen,
} from "./notifications.controller";

// mounted at /api/notifications
const router = Router();
router.use(authenticate);

router.get("/", getMyNotifications);
router.patch("/seen-all", markAllAsSeen);
router.patch("/:notificationId/seen", validateObjectIds("notificationId"), markAsSeen);
router.delete("/:notificationId", validateObjectIds("notificationId"), deleteNotification);
export default router;

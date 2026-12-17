import { Notification } from "../../models/notification.model";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";

// NOTE: Create is automatic -> see createComment() in comments.controller.ts

// =============== READ: notifications + unseen count ===============
export const getMyNotifications = asyncHandler(async (req, res) => {
  const recipient_id = req.user!.id;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);

  const [notifications, unseen_count, total] = await Promise.all([
    Notification.find({ recipient_id })
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("sender_id", "name"),
    Notification.countDocuments({ recipient_id, is_seen: false }),
    Notification.countDocuments({ recipient_id }),
  ]);

  res.json({ success: true, unseen_count, total, page, limit, data: notifications });
});

// =============== UPDATE: mark one as seen (on click) ===============
export const markAsSeen = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.notificationId, recipient_id: req.user!.id },
    { is_seen: true },
    { new: true }
  );
  if (!notification) throw new AppError("Notification not found", 404);
  res.json({ success: true, data: notification });
});

// =============== UPDATE: mark all as seen ===============
export const markAllAsSeen = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient_id: req.user!.id, is_seen: false },
    { is_seen: true }
  );
  res.json({ success: true, modified: result.modifiedCount });
});

// =============== DELETE: manual delete by the user ===============
// (auto-delete when the original comment is deleted -> see deleteComment())
export const deleteNotification = asyncHandler(async (req, res) => {
  const result = await Notification.deleteOne({
    _id: req.params.notificationId,
    recipient_id: req.user!.id,
  });
  if (!result.deletedCount) throw new AppError("Notification not found", 404);
  res.json({ success: true, message: "Notification deleted" });
});

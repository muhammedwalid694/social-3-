import { Schema, model } from "mongoose";

// ===== 3) Notification collection =====
// notification_id -> exposed from the document _id
const notificationSchema = new Schema(
  {
    recipient_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sender_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["comment", "reply"], required: true },
    target_id: { type: Schema.Types.ObjectId, ref: "Comment", required: true, index: true }, // the comment/reply that caused it
    post_id: { type: Schema.Types.ObjectId, ref: "Post", required: true }, // helps the client navigate on click
    is_seen: { type: Boolean, default: false }, // the assignment calls it is_read / is_seen: same thing
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
    toJSON: {
      transform: (_doc, ret: Record<string, any>) => {
        ret.notification_id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Notification = model("Notification", notificationSchema);

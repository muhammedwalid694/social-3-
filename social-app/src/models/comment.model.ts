import { Schema, model } from "mongoose";

// One collection for comments AND replies.
// parent_id = null  -> main comment
// parent_id = <id>  -> reply to that comment
const commentSchema = new Schema(
  {
    post_id: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    author_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    parent_id: { type: Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
    content: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

export const Comment = model("Comment", commentSchema);

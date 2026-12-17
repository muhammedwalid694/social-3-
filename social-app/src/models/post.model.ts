import { Schema, model } from "mongoose";

const postSchema = new Schema(
  {
    author_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

export const Post = model("Post", postSchema);

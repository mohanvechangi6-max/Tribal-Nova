import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);

const forumPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    body: { type: String, required: true, trim: true, maxlength: 10000 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    moderationStatus: {
      type: String,
      enum: ["published", "hidden", "removed"],
      default: "published",
    },
    comments: { type: [commentSchema], default: [] },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

forumPostSchema.index({ villageId: 1, moderationStatus: 1, createdAt: -1 });

const ForumPost = mongoose.models.ForumPost || mongoose.model("ForumPost", forumPostSchema);

export default ForumPost;


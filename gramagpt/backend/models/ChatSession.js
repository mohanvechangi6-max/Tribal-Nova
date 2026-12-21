import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    text: { type: String, required: true, trim: true, maxlength: 12000 },
    createdAt: { type: Date, default: Date.now },
    sourceUrls: [{ type: String, trim: true, maxlength: 2048 }],
  },
  { _id: true },
);

const chatSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", default: null },
    title: { type: String, trim: true, maxlength: 160, default: "New conversation" },
    messages: { type: [messageSchema], default: [] },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

chatSessionSchema.index({ userId: 1, updatedAt: -1 });

const ChatSession = mongoose.models.ChatSession || mongoose.model("ChatSession", chatSessionSchema);

export default ChatSession;


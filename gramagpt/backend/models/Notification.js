import mongoose from "mongoose";

// What an alert is about. The Notifications page filters and colours alerts by it.
export const NOTIFICATION_CATEGORIES = [
  "general",
  "government",
  "education",
  "agriculture",
  "health",
  "emergency",
  "application",
  "community",
];

const categoryByType = {
  complaint: "application",
  forum: "community",
  health: "health",
  scheme: "government",
  event: "general",
  announcement: "general",
  system: "general",
};

export function categoryForType(type) {
  return categoryByType[type] || "general";
}

const notificationSchema = new mongoose.Schema(
  {
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["complaint", "announcement", "event", "forum", "health", "scheme", "system"],
      required: true,
    },
    category: { type: String, enum: NOTIFICATION_CATEGORIES, default: null },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    relatedModel: {
      type: String,
      enum: ["Complaint", "Announcement", "Event", "Project", "ForumPost", "Appointment", "MedicalRecord", "Scheme"],
      default: null,
    },
    relatedId: { type: mongoose.Schema.Types.ObjectId, default: null },
    readAt: { type: Date, default: null },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

notificationSchema.pre("validate", function setCategory() {
  if (!this.category) this.category = categoryForType(this.type);
});

notificationSchema.index({ recipientId: 1, readAt: 1, createdAt: -1 });

const Notification =
  mongoose.models.Notification || mongoose.model("Notification", notificationSchema);

export default Notification;

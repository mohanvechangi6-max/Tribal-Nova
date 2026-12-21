import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    body: { type: String, required: true, trim: true, maxlength: 10000 },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // The kind of alert people receive for it; "emergency" is shown as an urgent red alert.
    category: {
      type: String,
      enum: ["general", "government", "education", "agriculture", "health", "emergency"],
      default: "general",
    },
    audience: {
      type: String,
      enum: ["everyone", "citizens", "farmers", "staff"],
      default: "everyone",
    },
    officialSourceUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (value) => !value || /^https:\/\/\S+$/i.test(value),
        message: "Announcement source URL must use HTTPS",
      },
      default: "",
    },
    lastVerifiedAt: { type: Date, default: null },
    isPinned: { type: Boolean, default: false },
    publishedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

announcementSchema.pre("validate", function validateSourcePair() {
  if (Boolean(this.officialSourceUrl) !== Boolean(this.lastVerifiedAt)) {
    this.invalidate("officialSourceUrl", "A source URL and verification date must be provided together");
  }
});

announcementSchema.index({ villageId: 1, status: 1, publishedAt: -1 });

const Announcement =
  mongoose.models.Announcement || mongoose.model("Announcement", announcementSchema);

export default Announcement;


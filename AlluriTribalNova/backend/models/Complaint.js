import mongoose from "mongoose";

const complaintStatuses = [
  "submitted",
  "under_review",
  "in_progress",
  "resolved",
  "rejected",
  "in_review",
  "assigned",
];

const statusUpdateSchema = new mongoose.Schema(
  {
    status: { type: String, enum: complaintStatuses, required: true },
    note: { type: String, trim: true, maxlength: 1000, default: "" },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const complaintSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: {
      type: String,
      required: true,
      enum: ["roads", "water", "sanitation", "electricity", "education", "health", "other"],
    },
    status: { type: String, enum: complaintStatuses, default: "submitted" },
    priority: { type: String, enum: ["low", "normal", "high"], default: "normal" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: "Facility", default: null },
    locationDescription: { type: String, trim: true, maxlength: 500, default: "" },
    attachmentUrls: [{ type: String, trim: true, maxlength: 2048 }],
    statusHistory: { type: [statusUpdateSchema], default: [] },
    resolution: { type: String, trim: true, maxlength: 2000, default: "" },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

complaintSchema.index({ villageId: 1, status: 1, createdAt: -1 });
complaintSchema.index({ createdBy: 1, createdAt: -1 });

const Complaint = mongoose.models.Complaint || mongoose.model("Complaint", complaintSchema);

export default Complaint;


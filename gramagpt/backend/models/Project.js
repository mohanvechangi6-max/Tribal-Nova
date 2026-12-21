import mongoose from "mongoose";

const projectUpdateSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true, maxlength: 1000 },
    progressPercent: { type: Number, min: 0, max: 100 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["planned", "in_progress", "completed", "on_hold"], default: "planned" },
    startDate: { type: Date, default: null },
    targetDate: { type: Date, default: null },
    budgetAmount: { type: Number, min: 0, default: null },
    budgetCurrency: { type: String, default: "INR", enum: ["INR"] },
    updates: { type: [projectUpdateSchema], default: [] },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

projectSchema.index({ villageId: 1, status: 1 });

const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);

export default Project;


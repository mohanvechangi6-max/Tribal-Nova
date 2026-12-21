import mongoose from "mongoose";

const villageServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    officeName: { type: String, trim: true, maxlength: 180, default: "" },
    address: { type: String, trim: true, maxlength: 500, default: "" },
    contactPhone: { type: String, trim: true, maxlength: 20, default: "" },
    requiredDocuments: [{ type: String, trim: true, maxlength: 200 }],
    applicationSteps: [{ type: String, trim: true, maxlength: 500 }],
    officialSourceUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (value) => !value || /^https:\/\/\S+$/i.test(value),
        message: "Source URL must use HTTPS",
      },
      default: "",
    },
    lastVerifiedAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

villageServiceSchema.index({ villageId: 1, isActive: 1, category: 1 });

const VillageService =
  mongoose.models.VillageService || mongoose.model("VillageService", villageServiceSchema);

export default VillageService;

import mongoose from "mongoose";

const schemeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    summary: { type: String, required: true, trim: true, maxlength: 1000 },
    eligibility: { type: String, trim: true, maxlength: 4000, default: "" },
    benefits: { type: String, trim: true, maxlength: 4000, default: "" },
    requiredDocuments: [{ type: String, trim: true, maxlength: 200 }],
    applicationProcedure: [{ type: String, trim: true, maxlength: 500 }],
    category: {
      type: String,
      required: true,
      enum: [
        "agriculture",
        "education",
        "energy",
        "finance",
        "health",
        "livelihood",
        "rural-development",
        "social-security",
        "water-sanitation",
        "other",
      ],
    },
    scope: { type: String, enum: ["central", "andhra-pradesh"], required: true },
    officialSourceUrl: {
      type: String,
      required: true,
      trim: true,
      match: /^https:\/\/\S+$/i,
    },
    lastVerifiedAt: { type: Date, required: true },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", default: null },
    status: { type: String, enum: ["published", "draft", "archived"], default: "published" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

schemeSchema.index({ status: 1, category: 1, scope: 1 });

const Scheme = mongoose.models.Scheme || mongoose.model("Scheme", schemeSchema);

export default Scheme;


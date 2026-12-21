import mongoose from "mongoose";

const cropSourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    url: {
      type: String,
      required: true,
      trim: true,
      match: [/^https:\/\/\S+$/i, "Crop source URL must use HTTPS"],
    },
    lastVerifiedAt: { type: Date, required: true },
  },
  { _id: false },
);

const cropInfoSchema = new mongoose.Schema(
  {
    cropName: { type: String, required: true, trim: true, maxlength: 160 },
    season: {
      type: String,
      required: true,
      enum: ["kharif", "rabi", "zaid", "perennial", "year-round"],
    },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    recommendations: [{ type: String, required: true, trim: true, maxlength: 1000 }],
    sources: {
      type: [cropSourceSchema],
      required: true,
      validate: {
        validator: (sources) => sources.length > 0,
        message: "At least one authoritative source is required",
      },
    },
    isActive: { type: Boolean, default: true },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

cropInfoSchema.index({ villageId: 1, isActive: 1, season: 1 });

const CropInfo = mongoose.models.CropInfo || mongoose.model("CropInfo", cropInfoSchema);

export default CropInfo;

import mongoose from "mongoose";

const villageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    district: { type: String, required: true, trim: true },
    mandal: { type: String, required: true, trim: true },
    state: { type: String, required: true, default: "Andhra Pradesh", trim: true },
    pincode: { type: String, trim: true, match: /^\d{6}$/ },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    contactPhone: { type: String, trim: true, maxlength: 20 },
    population: { type: Number, min: 0, default: null },
    households: { type: Number, min: 0, default: null },
    latitude: { type: Number, min: -90, max: 90, default: null },
    longitude: { type: Number, min: -180, max: 180, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    isActive: { type: Boolean, default: true },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

const Village = mongoose.models.Village || mongoose.model("Village", villageSchema);

export default Village;


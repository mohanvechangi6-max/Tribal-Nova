import mongoose from "mongoose";

export const MAP_PLACE_LAYERS = ["hospitals", "schools", "agriculture", "government"];

// Facilities pinned on the Village Map by village or district officials.
const mapPlaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    layer: { type: String, required: true, enum: MAP_PLACE_LAYERS },
    kind: { type: String, trim: true, maxlength: 80, default: "" },
    mandalKey: { type: String, required: true, index: true },
    village: { type: String, trim: true, maxlength: 120, default: "" },
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    phone: { type: String, trim: true, maxlength: 20, default: "" },
    hours: { type: String, trim: true, maxlength: 120, default: "" },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

mapPlaceSchema.index({ mandalKey: 1, isActive: 1 });

export default mongoose.models.MapPlace || mongoose.model("MapPlace", mapPlaceSchema);

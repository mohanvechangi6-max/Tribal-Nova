import mongoose from "mongoose";

// Cached OpenStreetMap results, so each mandal is fetched from the public servers rarely.
// Expired entries are kept and served when the map servers cannot be reached.
const mapCacheSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    source: { type: String, required: true },
    partial: { type: Boolean, default: false },
    fetchedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: false },
);

export default mongoose.models.MapCache || mongoose.model("MapCache", mapCacheSchema);

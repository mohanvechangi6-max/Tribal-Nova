import mongoose from "mongoose";

export const VILLAGE_PROFILE_OPTIONS = Object.freeze({
  drinkingWater: ["tap", "borewell", "handpump", "well", "stream", "tanker", "none"],
  electricity: ["yes", "partial", "no"],
  roadConnectivity: ["allWeather", "kutcha", "footpath", "none"],
  mobileNetwork: ["good", "weak", "none"],
});

// Village details entered by officials for a village shown on the map (OpenStreetMap id).
const villageProfileSchema = new mongoose.Schema(
  {
    placeId: { type: String, required: true, unique: true, match: /^(node|way|relation)\/\d+$/ },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    mandalKey: { type: String, required: true, index: true },
    population: { type: Number, min: 0, max: 1000000, default: null },
    households: { type: Number, min: 0, max: 200000, default: null },
    populationSource: { type: String, trim: true, maxlength: 160, default: "" },
    drinkingWater: { type: String, enum: [...VILLAGE_PROFILE_OPTIONS.drinkingWater, ""], default: "" },
    electricity: { type: String, enum: [...VILLAGE_PROFILE_OPTIONS.electricity, ""], default: "" },
    roadConnectivity: { type: String, enum: [...VILLAGE_PROFILE_OPTIONS.roadConnectivity, ""], default: "" },
    mobileNetwork: { type: String, enum: [...VILLAGE_PROFILE_OPTIONS.mobileNetwork, ""], default: "" },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

export default mongoose.models.VillageProfile || mongoose.model("VillageProfile", villageProfileSchema);

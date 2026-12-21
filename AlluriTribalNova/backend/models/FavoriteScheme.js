import mongoose from "mongoose";

const favoriteSchemeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    schemeId: { type: mongoose.Schema.Types.ObjectId, ref: "Scheme", required: true },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

favoriteSchemeSchema.index({ userId: 1, schemeId: 1 }, { unique: true });

const FavoriteScheme =
  mongoose.models.FavoriteScheme || mongoose.model("FavoriteScheme", favoriteSchemeSchema);

export default FavoriteScheme;


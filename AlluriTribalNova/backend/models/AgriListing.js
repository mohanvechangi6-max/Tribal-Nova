import mongoose from "mongoose";

// A farmer's post in the Agriculture Hub marketplace: produce for sale,
// a buyer looking for produce, or farm equipment offered for rent.
export const LISTING_TYPES = ["produce", "buyer", "equipment"];
export const LISTING_UNITS = ["kg", "quintal", "tonne", "bag", "dozen", "piece", "litre", "acre", "hour", "day"];

const agriListingSchema = new mongoose.Schema(
  {
    type: { type: String, enum: LISTING_TYPES, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    item: { type: String, required: true, trim: true, maxlength: 80 },
    quantity: { type: Number, min: 0, max: 1_000_000, default: null },
    unit: { type: String, enum: LISTING_UNITS, default: null },
    price: { type: Number, min: 0, max: 10_000_000, default: null },
    priceUnit: { type: String, enum: LISTING_UNITS, default: null },
    mandal: { type: String, required: true, trim: true, maxlength: 80 },
    village: { type: String, trim: true, maxlength: 80, default: "" },
    contactName: { type: String, required: true, trim: true, maxlength: 100 },
    contactPhone: { type: String, required: true, trim: true, maxlength: 20 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: ["active", "closed"], default: "active" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

agriListingSchema.index({ status: 1, type: 1, expiresAt: -1 });
agriListingSchema.index({ userId: 1, status: 1 });

const AgriListing = mongoose.models.AgriListing || mongoose.model("AgriListing", agriListingSchema);

export default AgriListing;

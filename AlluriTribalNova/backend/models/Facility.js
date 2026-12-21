import mongoose from "mongoose";

const facilitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    type: {
      type: String,
      required: true,
      enum: ["health", "education", "government", "water", "community", "other"],
    },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    contactPhone: { type: String, trim: true, maxlength: 20 },
    openingHours: { type: String, trim: true, maxlength: 200 },
    services: [{ type: String, trim: true, maxlength: 160 }],
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

facilitySchema.index({ villageId: 1, type: 1, isActive: 1 });

const Facility = mongoose.models.Facility || mongoose.model("Facility", facilitySchema);

export default Facility;


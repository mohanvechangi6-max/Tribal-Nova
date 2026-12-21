import mongoose from "mongoose";

const { Schema } = mongoose;
const hospitalProfileSchema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  registrationNumber: { type: String, required: true, trim: true, uppercase: true, unique: true, maxlength: 100 },
  name: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, maxlength: 3000, default: "" },
  contactPhone: { type: String, required: true, trim: true, maxlength: 20 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
  branches: [{
    name: { type: String, trim: true, maxlength: 150, required: true },
    address: { type: String, trim: true, maxlength: 500, required: true },
    villageId: { type: Schema.Types.ObjectId, ref: "Village", default: null },
    contactPhone: { type: String, trim: true, maxlength: 20, default: "" },
    openingHours: { type: String, trim: true, maxlength: 200, default: "" },
  }],
  departments: [{ type: String, trim: true, maxlength: 100 }],
  facilities: [{ type: String, trim: true, maxlength: 160 }],
  infrastructure: [{ type: String, trim: true, maxlength: 160 }],
  openingHours: { type: String, trim: true, maxlength: 200, default: "" },
  doctorIds: [{ type: Schema.Types.ObjectId, ref: "DoctorProfile" }],
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  isActive: { type: Boolean, default: true },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
  reviewNote: { type: String, trim: true, maxlength: 1000, default: "" },
}, { timestamps: true });

hospitalProfileSchema.index({ status: 1, isActive: 1, name: 1 });
export default mongoose.models.HospitalProfile || mongoose.model("HospitalProfile", hospitalProfileSchema);

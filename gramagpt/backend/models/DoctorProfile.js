import mongoose from "mongoose";

const { Schema } = mongoose;
const doctorProfileSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  licenseNumber: { type: String, required: true, trim: true, uppercase: true, unique: true, maxlength: 100 },
  specialization: { type: String, required: true, trim: true, maxlength: 100 },
  qualifications: [{ type: String, trim: true, maxlength: 120 }],
  experienceYears: { type: Number, min: 0, max: 70, default: 0 },
  bio: { type: String, trim: true, maxlength: 2000, default: "" },
  languages: [{ type: String, trim: true, maxlength: 40 }],
  hospitalIds: [{ type: Schema.Types.ObjectId, ref: "HospitalProfile" }],
  consultationModes: { type: [{ type: String, enum: ["in_person", "online"] }], default: ["in_person"] },
  availability: [{
    weekday: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    slotMinutes: { type: Number, enum: [15, 20, 30, 45, 60], default: 30 },
  }],
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
  reviewNote: { type: String, trim: true, maxlength: 1000, default: "" },
}, { timestamps: true });

doctorProfileSchema.index({ status: 1, specialization: 1, updatedAt: -1 });
export default mongoose.models.DoctorProfile || mongoose.model("DoctorProfile", doctorProfileSchema);

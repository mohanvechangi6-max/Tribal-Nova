import mongoose from "mongoose";

const { Schema } = mongoose;
const medicalRecordSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", default: null },
  doctorId: { type: Schema.Types.ObjectId, ref: "DoctorProfile", default: null },
  hospitalId: { type: Schema.Types.ObjectId, ref: "HospitalProfile", default: null },
  recordType: { type: String, enum: ["visit", "diagnosis", "prescription", "lab_report", "vaccination", "other"], default: "visit" },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  notes: { type: String, required: true, trim: true, maxlength: 10000 },
  recordedAt: { type: Date, default: Date.now },
  followUpAt: { type: Date, default: null },
  attachment: {
    storageKey: { type: String, select: false },
    originalName: { type: String, trim: true, maxlength: 180 },
    mimeType: { type: String, enum: ["application/pdf", "image/jpeg", "image/png"], default: null },
    size: { type: Number, min: 0, max: 12582912, default: null },
  },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

medicalRecordSchema.index({ patientId: 1, recordedAt: -1 });
export default mongoose.models.MedicalRecord || mongoose.model("MedicalRecord", medicalRecordSchema);

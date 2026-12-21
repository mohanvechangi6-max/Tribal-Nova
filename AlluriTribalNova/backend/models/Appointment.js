import mongoose from "mongoose";

const { Schema } = mongoose;
const appointmentSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  doctorId: { type: Schema.Types.ObjectId, ref: "DoctorProfile", required: true, index: true },
  hospitalId: { type: Schema.Types.ObjectId, ref: "HospitalProfile", required: true, index: true },
  startsAt: { type: Date, required: true, index: true },
  endsAt: { type: Date, required: true },
  visitMode: { type: String, enum: ["in_person", "online"], default: "in_person" },
  appointmentType: { type: String, enum: ["booked", "walk_in"], default: "booked" },
  status: { type: String, enum: ["requested", "confirmed", "cancelled", "completed", "rejected"], default: "requested", index: true },
  reason: { type: String, trim: true, maxlength: 1000, default: "" },
  statusNote: { type: String, trim: true, maxlength: 500, default: "" },
  slotKey: { type: String, unique: true, sparse: true },
}, { timestamps: true });

appointmentSchema.index({ patientId: 1, startsAt: -1 });
appointmentSchema.index({ doctorId: 1, startsAt: 1, status: 1 });
appointmentSchema.index({ hospitalId: 1, startsAt: 1, status: 1 });
export default mongoose.models.Appointment || mongoose.model("Appointment", appointmentSchema);

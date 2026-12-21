import mongoose from "mongoose";

const { Schema } = mongoose;
const healthReviewSchema = new Schema({
  appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, unique: true },
  patientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  doctorId: { type: Schema.Types.ObjectId, ref: "DoctorProfile", required: true, index: true },
  hospitalId: { type: Schema.Types.ObjectId, ref: "HospitalProfile", required: true, index: true },
  doctorRating: { type: Number, min: 1, max: 5, required: true },
  hospitalRating: { type: Number, min: 1, max: 5, default: null },
  feedback: { type: String, trim: true, maxlength: 2000, default: "" },
}, { timestamps: true });

export default mongoose.models.HealthReview || mongoose.model("HealthReview", healthReviewSchema);

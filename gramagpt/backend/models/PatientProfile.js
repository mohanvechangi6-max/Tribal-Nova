import mongoose from "mongoose";

const { Schema } = mongoose;

const patientProfileSchema = new Schema({
  patientId: { type: String, required: true, unique: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  dateOfBirth: { type: Date, default: null },
  gender: { type: String, enum: ["female", "male", "other", "prefer_not_to_say"], default: "prefer_not_to_say" },
  bloodGroup: { type: String, enum: ["unknown", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], default: "unknown" },
  allergies: [{ type: String, trim: true, maxlength: 120 }],
  chronicConditions: [{ type: String, trim: true, maxlength: 180 }],
  familyHistory: [{ relation: { type: String, trim: true, maxlength: 40 }, condition: { type: String, trim: true, maxlength: 180 } }],
  emergencyContact: {
    name: { type: String, trim: true, maxlength: 100 },
    phone: { type: String, trim: true, maxlength: 20 },
    relation: { type: String, trim: true, maxlength: 40 },
  },
}, { timestamps: true });

export default mongoose.models.PatientProfile || mongoose.model("PatientProfile", patientProfileSchema);

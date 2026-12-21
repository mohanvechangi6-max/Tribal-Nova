import mongoose from "mongoose";

const { Schema } = mongoose;
const consultationMessageSchema = new Schema({
  appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, index: true },
  senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  body: { type: String, required: true, trim: true, maxlength: 4000 },
}, { timestamps: true });

consultationMessageSchema.index({ appointmentId: 1, createdAt: 1 });
export default mongoose.models.ConsultationMessage || mongoose.model("ConsultationMessage", consultationMessageSchema);

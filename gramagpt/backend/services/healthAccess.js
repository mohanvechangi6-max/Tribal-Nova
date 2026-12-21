import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import HospitalProfile from "../models/HospitalProfile.js";
import AppError from "../utils/appError.js";

export const consultationRoom = (appointmentId) => `health:consultation:${appointmentId}`;

export async function findParticipantAppointment(appointmentId, userId) {
  const appointment = await Appointment.findById(appointmentId)
    .populate("doctorId", "userId")
    .populate("hospitalId", "ownerId");
  if (!appointment) throw new AppError("Appointment was not found", 404);
  const isParticipant = [
    appointment.patientId?.toString(),
    appointment.doctorId?.userId?.toString(),
    appointment.hospitalId?.ownerId?.toString(),
  ].includes(userId.toString());
  if (!isParticipant) throw new AppError("Appointment was not found", 404);
  return appointment;
}

export async function requireApprovedDoctor(userId) {
  const profile = await DoctorProfile.findOne({ userId, status: "approved" });
  if (!profile) throw new AppError("An approved doctor profile is required", 403);
  return profile;
}

export async function requireApprovedHospital(userId) {
  const profile = await HospitalProfile.findOne({ ownerId: userId, status: "approved", isActive: true });
  if (!profile) throw new AppError("An approved hospital profile is required", 403);
  return profile;
}

export async function ensureAppointmentAccess(userId, appointmentId) {
  const appointment = await findParticipantAppointment(appointmentId, userId);
  if (!appointment.doctorId?.userId || !appointment.hospitalId?.ownerId) {
    throw new AppError("Appointment participants could not be verified", 404);
  }
  if (!["confirmed", "completed"].includes(appointment.status)) {
    throw new AppError("Consultation access is available after the appointment is confirmed", 409);
  }
  if (appointment.visitMode !== "online") {
    throw new AppError("This appointment is not an online consultation", 409);
  }
  return appointment;
}

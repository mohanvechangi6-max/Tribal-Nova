import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Appointment from "../models/Appointment.js";
import ConsultationMessage from "../models/ConsultationMessage.js";
import DoctorProfile from "../models/DoctorProfile.js";
import HealthReview from "../models/HealthReview.js";
import HospitalProfile from "../models/HospitalProfile.js";
import MedicalRecord from "../models/MedicalRecord.js";
import PatientProfile from "../models/PatientProfile.js";
import User from "../models/User.js";
import { createNotification } from "../services/realtimeService.js";
import { consultationRoom, ensureAppointmentAccess, findParticipantAppointment, requireApprovedDoctor, requireApprovedHospital } from "../services/healthAccess.js";
import { getSocketServer, userRoom } from "../socket/socketServer.js";
import AppError from "../utils/appError.js";
import { ROLES } from "../utils/roles.js";

const activeAppointmentStatuses = ["requested", "confirmed"];
const indiaTimezone = "Asia/Kolkata";
const healthRecordDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../private/health-records");
const cleanList = (value, maximum = 40, limit = 100) =>
  (Array.isArray(value) ? value : [])
    .map((entry) => String(entry || "").trim().slice(0, maximum))
    .filter(Boolean)
    .slice(0, limit);

function isRole(user, role) {
  return user.roles.includes(role);
}

function makePatientId() {
  return `GMH-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

async function getOrCreatePatientProfile(userId) {
  let profile = await PatientProfile.findOne({ userId });
  if (!profile) {
    try {
      profile = await PatientProfile.create({ userId, patientId: makePatientId() });
    } catch (error) {
      if (error.code !== 11000) throw error;
      profile = await PatientProfile.findOne({ userId });
    }
  }
  return profile;
}

function safePatientProfile(profile) {
  return {
    id: profile._id.toString(),
    patientId: profile.patientId,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    bloodGroup: profile.bloodGroup,
    allergies: profile.allergies,
    chronicConditions: profile.chronicConditions,
    familyHistory: profile.familyHistory,
    emergencyContact: profile.emergencyContact,
  };
}

function getDoctorUserId(appointment) {
  return appointment.doctorId?.userId?._id || appointment.doctorId?.userId || null;
}

function getHospitalOwnerId(appointment) {
  return appointment.hospitalId?.ownerId?._id || appointment.hospitalId?.ownerId || null;
}

async function appointmentRecipients(appointment) {
  const populated = await Appointment.findById(appointment._id)
    .populate("doctorId", "userId")
    .populate("hospitalId", "ownerId")
    .lean();
  return [...new Set([
    populated?.patientId?.toString(),
    populated?.doctorId?.userId?.toString(),
    populated?.hospitalId?.ownerId?.toString(),
  ].filter(Boolean))];
}

async function publishAppointmentUpdate(appointment, message) {
  const userIds = await appointmentRecipients(appointment);
  const update = {
    appointmentId: appointment._id.toString(),
    status: appointment.status,
    startsAt: appointment.startsAt,
    updatedAt: appointment.updatedAt,
  };
  for (const userId of userIds) {
    getSocketServer()?.to(userRoom(userId)).emit("health:appointmentUpdated", update);
    if (message && userId !== appointment.patientId.toString()) {
      await createNotification({
        recipientId: userId,
        type: "health",
        title: "Appointment updated",
        body: message,
        relatedModel: "Appointment",
        relatedId: appointment._id,
      });
    }
  }
  if (message) {
    await createNotification({
      recipientId: appointment.patientId,
      type: "health",
      title: "Appointment updated",
      body: message,
      relatedModel: "Appointment",
      relatedId: appointment._id,
    });
  }
}

function appointmentPopulation(query) {
  return query
    .populate("patientId", "name phone")
    .populate({ path: "doctorId", select: "specialization qualifications experienceYears userId", populate: { path: "userId", select: "name avatarUrl" } })
    .populate("hospitalId", "name contactPhone branches ownerId");
}

function publicDoctor(profile) {
  const user = profile.userId || {};
  return {
    id: profile._id.toString(),
    name: user.name || "",
    avatarUrl: user.avatarUrl || null,
    specialization: profile.specialization,
    qualifications: profile.qualifications,
    experienceYears: profile.experienceYears,
    bio: profile.bio,
    languages: profile.languages,
    consultationModes: profile.consultationModes,
    hospitalIds: profile.hospitalIds,
  };
}

function publicHospital(profile) {
  return {
    id: profile._id.toString(),
    name: profile.name,
    description: profile.description,
    contactPhone: profile.contactPhone,
    email: profile.email,
    branches: profile.branches,
    departments: profile.departments,
    facilities: profile.facilities,
    infrastructure: profile.infrastructure,
    openingHours: profile.openingHours,
    doctorIds: profile.doctorIds,
  };
}

async function ratingMaps() {
  const [doctors, hospitals] = await Promise.all([
    HealthReview.aggregate([{ $group: { _id: "$doctorId", rating: { $avg: "$doctorRating" }, count: { $sum: 1 } } }]),
    HealthReview.aggregate([{ $match: { hospitalRating: { $ne: null } } }, { $group: { _id: "$hospitalId", rating: { $avg: "$hospitalRating" }, count: { $sum: 1 } } }]),
  ]);
  return {
    doctors: new Map(doctors.map((item) => [item._id.toString(), { rating: Number(item.rating.toFixed(1)), count: item.count }])),
    hospitals: new Map(hospitals.map((item) => [item._id.toString(), { rating: Number(item.rating.toFixed(1)), count: item.count }])),
  };
}

export async function getPortalDashboard(request, response) {
  const user = request.user;
  const patientProfile = await getOrCreatePatientProfile(user._id);
  const [doctorProfile, hospitalProfile] = await Promise.all([
    DoctorProfile.findOne({ userId: user._id }).populate("hospitalIds", "name").lean(),
    HospitalProfile.findOne({ ownerId: user._id }).lean(),
  ]);
  const mode = isRole(user, ROLES.HEALTH_DOCTOR)
    ? "doctor"
    : isRole(user, ROLES.HOSPITAL_ADMIN)
      ? "hospital"
      : "patient";
  let appointmentFilter = { patientId: user._id };
  if (mode === "doctor" && doctorProfile) appointmentFilter = { doctorId: doctorProfile._id };
  if (mode === "hospital" && hospitalProfile) appointmentFilter = { hospitalId: hospitalProfile._id };
  const [appointments, records, doctors, hospitals, ratings] = await Promise.all([
    appointmentPopulation(Appointment.find(appointmentFilter)).sort({ startsAt: -1 }).limit(50).lean(),
    mode === "patient"
      ? MedicalRecord.find({ patientId: user._id }).populate("doctorId", "userId").populate({ path: "doctorId", populate: { path: "userId", select: "name" } }).populate("hospitalId", "name").sort({ recordedAt: -1 }).limit(50).lean()
      : Promise.resolve([]),
    DoctorProfile.find({ status: "approved", hospitalIds: { $ne: [] } }).populate("userId", "name avatarUrl").populate("hospitalIds", "name").sort({ specialization: 1 }).limit(100).lean(),
    HospitalProfile.find({ status: "approved", isActive: true }).sort({ name: 1 }).limit(100).lean(),
    ratingMaps(),
  ]);
  const safeDoctors = doctors.map((profile) => ({
    ...publicDoctor(profile),
    rating: ratings.doctors.get(profile._id.toString()) || null,
  }));
  const safeHospitals = hospitals.map((profile) => ({
    ...publicHospital(profile),
    rating: ratings.hospitals.get(profile._id.toString()) || null,
  }));
  const pendingApplications = isRole(user, ROLES.DISTRICT_ADMIN)
    ? await listPendingApplications()
    : null;
  // Hospital admins need every approved doctor (including ones not yet linked to any hospital) to link them.
  const linkableDoctors = mode === "hospital" && hospitalProfile?.status === "approved"
    ? (await DoctorProfile.find({ status: "approved" }).populate("userId", "name avatarUrl").sort({ specialization: 1 }).limit(200).lean())
      .map((profile) => ({ ...publicDoctor(profile), licenseNumber: profile.licenseNumber }))
    : [];

  return response.status(200).json({
    success: true,
    data: {
      mode,
      patientProfile: safePatientProfile(patientProfile),
      doctorProfile: doctorProfile ? { ...doctorProfile, id: doctorProfile._id.toString() } : null,
      hospitalProfile: hospitalProfile ? { ...hospitalProfile, id: hospitalProfile._id.toString() } : null,
      appointments,
      records,
      doctors: safeDoctors,
      hospitals: safeHospitals,
      pendingApplications,
      linkableDoctors,
    },
  });
}

export async function updatePatientProfile(request, response) {
  const profile = await getOrCreatePatientProfile(request.user._id);
  const allowedFields = ["dateOfBirth", "gender", "bloodGroup", "allergies", "chronicConditions", "familyHistory", "emergencyContact"];
  for (const field of allowedFields) {
    if (request.body[field] !== undefined) profile[field] = request.body[field];
  }
  await profile.save();
  return response.status(200).json({ success: true, data: { patientProfile: safePatientProfile(profile) } });
}

export async function applyDoctor(request, response) {
  const existing = await DoctorProfile.findOne({ userId: request.user._id });
  if (existing) throw new AppError("A doctor application already exists for this account", 409);
  const hospitalIds = cleanList(request.body.hospitalIds, 24, 10);
  if (hospitalIds.length && hospitalIds.some((id) => !mongoose.isValidObjectId(id))) {
    throw new AppError("A selected hospital was not found", 400);
  }
  const approvedHospitals = hospitalIds.length
    ? await HospitalProfile.find({ _id: { $in: hospitalIds }, status: "approved", isActive: true }).select("_id")
    : [];
  if (approvedHospitals.length !== hospitalIds.length) throw new AppError("Choose approved hospitals only", 400);
  const profile = await DoctorProfile.create({
    userId: request.user._id,
    licenseNumber: request.body.licenseNumber,
    specialization: request.body.specialization,
    qualifications: cleanList(request.body.qualifications, 120, 20),
    experienceYears: request.body.experienceYears || 0,
    bio: request.body.bio || "",
    languages: cleanList(request.body.languages, 40, 10),
    consultationModes: request.body.consultationModes || ["in_person"],
    hospitalIds: approvedHospitals.map((hospital) => hospital._id),
    status: "pending",
  });
  return response.status(201).json({ success: true, data: { doctorProfile: profile } });
}

export async function applyHospital(request, response) {
  const existing = await HospitalProfile.findOne({ ownerId: request.user._id });
  if (existing) throw new AppError("A hospital application already exists for this account", 409);
  const profile = await HospitalProfile.create({
    ownerId: request.user._id,
    registrationNumber: request.body.registrationNumber,
    name: request.body.name,
    description: request.body.description || "",
    contactPhone: request.body.contactPhone,
    email: request.body.email || request.user.email,
    branches: request.body.branches || [],
    departments: cleanList(request.body.departments, 100, 50),
    facilities: cleanList(request.body.facilities, 160, 100),
    infrastructure: cleanList(request.body.infrastructure, 160, 100),
    openingHours: request.body.openingHours || "",
    status: "pending",
  });
  return response.status(201).json({ success: true, data: { hospitalProfile: profile } });
}

export async function updateDoctorProfile(request, response) {
  const profile = await DoctorProfile.findOne({ userId: request.user._id });
  if (!profile) throw new AppError("Doctor application was not found", 404);
  for (const field of ["specialization", "bio", "experienceYears", "qualifications", "languages", "consultationModes", "availability"]) {
    if (request.body[field] !== undefined) profile[field] = request.body[field];
  }
  await profile.save();
  return response.status(200).json({ success: true, data: { doctorProfile: profile } });
}

export async function updateHospitalProfile(request, response) {
  const profile = await HospitalProfile.findOne({ ownerId: request.user._id });
  if (!profile) throw new AppError("Hospital application was not found", 404);
  for (const field of ["name", "description", "contactPhone", "email", "branches", "departments", "facilities", "infrastructure", "openingHours"]) {
    if (request.body[field] !== undefined) profile[field] = request.body[field];
  }
  if (profile.status === "approved") profile.status = "pending";
  await profile.save();
  return response.status(200).json({ success: true, data: { hospitalProfile: profile } });
}

export async function linkHospitalDoctor(request, response) {
  const hospital = await requireApprovedHospital(request.user._id);
  const doctor = await DoctorProfile.findOne({ _id: request.body.doctorId, status: "approved" });
  if (!doctor) throw new AppError("Approved doctor was not found", 404);
  if (request.body.action === "remove") {
    hospital.doctorIds = hospital.doctorIds.filter((id) => id.toString() !== doctor._id.toString());
    doctor.hospitalIds = doctor.hospitalIds.filter((id) => id.toString() !== hospital._id.toString());
  } else {
    hospital.doctorIds.addToSet(doctor._id);
    doctor.hospitalIds.addToSet(hospital._id);
  }
  await Promise.all([hospital.save(), doctor.save()]);
  return response.status(200).json({ success: true, data: { hospitalProfile: publicHospital(hospital) } });
}

async function listPendingApplications() {
  const [doctors, hospitals] = await Promise.all([
    DoctorProfile.find({ status: "pending" }).populate("userId", "name email phone").sort({ createdAt: 1 }).lean(),
    HospitalProfile.find({ status: "pending" }).populate("ownerId", "name email phone").sort({ createdAt: 1 }).lean(),
  ]);
  return {
    doctors: doctors.map((profile) => ({ ...profile, id: profile._id.toString() })),
    hospitals: hospitals.map((profile) => ({ ...profile, id: profile._id.toString() })),
  };
}

export async function reviewProviderApplication(request, response) {
  const { applicationType, applicationId } = request.params;
  if (!["doctor", "hospital"].includes(applicationType)) throw new AppError("Application type is invalid", 400);
  const Model = applicationType === "doctor" ? DoctorProfile : HospitalProfile;
  const profile = await Model.findOne({ _id: applicationId, status: "pending" });
  if (!profile) throw new AppError("Pending provider application was not found", 404);
  profile.status = request.body.decision === "approve" ? "approved" : "rejected";
  profile.reviewedBy = request.user._id;
  profile.reviewedAt = new Date();
  profile.reviewNote = request.body.note || "";
  await profile.save();
  const providerUserId = applicationType === "doctor" ? profile.userId : profile.ownerId;
  if (profile.status === "approved") {
    await User.updateOne({ _id: providerUserId }, { $addToSet: { roles: applicationType === "doctor" ? ROLES.HEALTH_DOCTOR : ROLES.HOSPITAL_ADMIN } });
  }
  await createNotification({
    recipientId: providerUserId,
    type: "health",
    title: `Health provider application ${profile.status}`,
    body: request.body.note || `Your ${applicationType} application was ${profile.status}.`,
    relatedModel: null,
    relatedId: null,
  });
  getSocketServer()?.to(userRoom(providerUserId.toString())).emit("health:applicationUpdated", {
    applicationType,
    status: profile.status,
    updatedAt: profile.updatedAt,
  });
  return response.status(200).json({ success: true, data: { status: profile.status } });
}

function formatIndiaTime(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: indiaTimezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const weekdays = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { weekday: weekdays[values.weekday], minutes: Number(values.hour) * 60 + Number(values.minute) };
}

function parseIndiaDateTime(date, minutes) {
  const [year, month, day] = date.split("-").map(Number);
  const localDate = new Date(Date.UTC(year, month - 1, day, Math.floor(minutes / 60), minutes % 60));
  return new Date(localDate.getTime() - 330 * 60 * 1000);
}

function scheduleForTime(profile, startsAt, duration) {
  const local = formatIndiaTime(startsAt);
  const matching = profile.availability.find((slot) => {
    const start = Number(slot.startTime.slice(0, 2)) * 60 + Number(slot.startTime.slice(3));
    const end = Number(slot.endTime.slice(0, 2)) * 60 + Number(slot.endTime.slice(3));
    return slot.weekday === local.weekday && local.minutes >= start && local.minutes + duration <= end && (local.minutes - start) % slot.slotMinutes === 0;
  });
  return matching || null;
}

export async function getDoctorAvailability(request, response) {
  const doctor = await DoctorProfile.findOne({ _id: request.params.doctorId, status: "approved" });
  if (!doctor) throw new AppError("Doctor was not found", 404);
  const date = request.query.date;
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const daySlots = doctor.availability.filter((slot) => slot.weekday === weekday);
  const appointments = await Appointment.find({
    doctorId: doctor._id,
    startsAt: { $gte: parseIndiaDateTime(date, 0), $lt: parseIndiaDateTime(date, 1440) },
    status: { $in: activeAppointmentStatuses },
  }).select("startsAt endsAt status").lean();
  const now = Date.now();
  const slots = [];
  for (const period of daySlots) {
    const start = Number(period.startTime.slice(0, 2)) * 60 + Number(period.startTime.slice(3));
    const end = Number(period.endTime.slice(0, 2)) * 60 + Number(period.endTime.slice(3));
    for (let minute = start; minute + period.slotMinutes <= end; minute += period.slotMinutes) {
      const startsAt = parseIndiaDateTime(date, minute);
      const endsAt = new Date(startsAt.getTime() + period.slotMinutes * 60000);
      if (startsAt.getTime() <= now) continue;
      const booked = appointments.some((appointment) => startsAt < appointment.endsAt && endsAt > appointment.startsAt);
      slots.push({ startsAt, endsAt, available: !booked });
    }
  }
  return response.status(200).json({ success: true, data: { date, timezone: indiaTimezone, slots } });
}

async function ensureAvailableSlot(doctor, hospital, startsAt, visitMode) {
  if (!hospital.doctorIds.some((id) => id.toString() === doctor._id.toString())) {
    throw new AppError("This doctor is not linked to the selected hospital", 400);
  }
  if (!doctor.consultationModes.includes(visitMode)) throw new AppError("This doctor does not offer that consultation type", 400);
  const local = formatIndiaTime(startsAt);
  const period = doctor.availability.find((slot) => {
    const start = Number(slot.startTime.slice(0, 2)) * 60 + Number(slot.startTime.slice(3));
    const end = Number(slot.endTime.slice(0, 2)) * 60 + Number(slot.endTime.slice(3));
    return slot.weekday === local.weekday && local.minutes >= start && local.minutes + slot.slotMinutes <= end && (local.minutes - start) % slot.slotMinutes === 0;
  });
  if (!period) throw new AppError("This time is outside the doctor's available schedule", 400);
  if (startsAt.getTime() <= Date.now()) throw new AppError("Choose a future appointment time", 400);
  const endsAt = new Date(startsAt.getTime() + period.slotMinutes * 60000);
  const conflict = await Appointment.exists({
    doctorId: doctor._id,
    startsAt: { $lt: endsAt },
    endsAt: { $gt: startsAt },
    status: { $in: activeAppointmentStatuses },
  });
  if (conflict) throw new AppError("That appointment time is no longer available", 409);
  return { endsAt, slotKey: `${doctor._id}:${startsAt.toISOString()}` };
}

export async function createAppointment(request, response) {
  const walkIn = request.body.appointmentType === "walk_in";
  let patientId = request.user._id;
  if (walkIn) {
    if (isRole(request.user, ROLES.HEALTH_DOCTOR)) {
      await requireApprovedDoctor(request.user._id);
    } else if (isRole(request.user, ROLES.HOSPITAL_ADMIN)) {
      const ownedHospital = await requireApprovedHospital(request.user._id);
      if (ownedHospital._id.toString() !== request.body.hospitalId) throw new AppError("You can only add walk-ins to your hospital", 403);
    } else {
      throw new AppError("Only approved providers can add walk-in appointments", 403);
    }
    const patientProfile = await PatientProfile.findOne({ patientId: request.body.patientId });
    if (!patientProfile) throw new AppError("Patient ID was not found", 404);
    patientId = patientProfile.userId;
  }
  const doctor = await DoctorProfile.findOne({ _id: request.body.doctorId, status: "approved" });
  const hospital = await HospitalProfile.findOne({ _id: request.body.hospitalId, status: "approved", isActive: true });
  if (!doctor || !hospital) throw new AppError("An approved doctor and hospital are required", 404);
  if (walkIn && isRole(request.user, ROLES.HEALTH_DOCTOR)) {
    const assignedDoctor = await requireApprovedDoctor(request.user._id);
    if (assignedDoctor._id.toString() !== doctor._id.toString()) throw new AppError("You can only add walk-ins to your own schedule", 403);
  }
  if (walkIn && isRole(request.user, ROLES.HOSPITAL_ADMIN) && !hospital.doctorIds.some((id) => id.toString() === doctor._id.toString())) {
    throw new AppError("Choose a doctor linked to your hospital", 403);
  }
  const startsAt = new Date(request.body.startsAt);
  if (Number.isNaN(startsAt.getTime())) throw new AppError("Appointment time is invalid", 400);
  const slot = await ensureAvailableSlot(doctor, hospital, startsAt, request.body.visitMode || "in_person");
  const appointment = await Appointment.create({
    patientId,
    doctorId: doctor._id,
    hospitalId: hospital._id,
    startsAt,
    endsAt: slot.endsAt,
    slotKey: slot.slotKey,
    visitMode: request.body.visitMode || "in_person",
    appointmentType: walkIn ? "walk_in" : "booked",
    status: walkIn ? "confirmed" : "requested",
    reason: request.body.reason || "",
  });
  await publishAppointmentUpdate(appointment, walkIn ? "A walk-in appointment was added." : "A new appointment request was received.");
  const populated = await appointmentPopulation(Appointment.findById(appointment._id)).lean();
  return response.status(201).json({ success: true, data: { appointment: populated } });
}

export async function updateAppointment(request, response) {
  const appointment = await findParticipantAppointment(request.params.appointmentId, request.user._id);
  const doctor = appointment.doctorId;
  const hospital = appointment.hospitalId;
  const isPatient = appointment.patientId.toString() === request.user._id.toString();
  const isDoctor = doctor?.userId?.toString() === request.user._id.toString();
  const isHospitalAdmin = hospital?.ownerId?.toString() === request.user._id.toString();
  const update = request.body;
  let notifyText = "Appointment details were updated.";

  if (update.startsAt) {
    if (!isPatient && !isDoctor && !isHospitalAdmin) throw new AppError("You cannot reschedule this appointment", 403);
    if (!["requested", "confirmed"].includes(appointment.status)) throw new AppError("Only active appointments can be rescheduled", 409);
    const startsAt = new Date(update.startsAt);
    if (Number.isNaN(startsAt.getTime())) throw new AppError("Appointment time is invalid", 400);
    const slot = await ensureAvailableSlot(doctor, hospital, startsAt, appointment.visitMode);
    appointment.startsAt = startsAt;
    appointment.endsAt = slot.endsAt;
    appointment.slotKey = slot.slotKey;
    appointment.status = "requested";
    notifyText = "The appointment was rescheduled and needs confirmation.";
  } else if (update.status === "cancelled") {
    if (!isPatient && !isDoctor && !isHospitalAdmin) throw new AppError("You cannot cancel this appointment", 403);
    if (!["requested", "confirmed"].includes(appointment.status)) throw new AppError("This appointment can no longer be cancelled", 409);
    appointment.status = "cancelled";
    appointment.slotKey = undefined;
    notifyText = "The appointment was cancelled.";
  } else if (update.status === "confirmed" || update.status === "rejected" || update.status === "completed") {
    if (!isDoctor && !isHospitalAdmin) throw new AppError("Only the assigned provider can update appointment status", 403);
    const transitions = { requested: ["confirmed", "rejected"], confirmed: ["completed"] };
    if (!transitions[appointment.status]?.includes(update.status)) throw new AppError("That appointment status change is not allowed", 409);
    appointment.status = update.status;
    if (["rejected", "completed"].includes(update.status)) appointment.slotKey = undefined;
    notifyText = update.status === "confirmed" ? "Your appointment was confirmed." : update.status === "rejected" ? "Your appointment request was declined." : "Your appointment was marked complete.";
  } else {
    throw new AppError("Choose a valid appointment update", 400);
  }

  appointment.statusNote = update.note || "";
  try {
    await appointment.save();
  } catch (error) {
    if (error.code === 11000) throw new AppError("That appointment time was just booked. Choose another time.", 409);
    throw error;
  }
  await publishAppointmentUpdate(appointment, notifyText);
  const populated = await appointmentPopulation(Appointment.findById(appointment._id)).lean();
  return response.status(200).json({ success: true, data: { appointment: populated } });
}

export async function createMedicalRecord(request, response) {
  const doctor = await requireApprovedDoctor(request.user._id);
  const appointment = await Appointment.findOne({
    _id: request.body.appointmentId,
    doctorId: doctor._id,
    patientId: request.body.patientId,
    status: { $in: ["confirmed", "completed"] },
  });
  if (!appointment) throw new AppError("A confirmed appointment with this patient is required", 403);
  let attachment;
  let storedFile;
  if (request.file) {
    const buffer = request.file.buffer;
    let extension;
    if (request.file.mimetype === "application/pdf" && buffer.subarray(0, 5).toString("ascii") === "%PDF-") extension = ".pdf";
    if (request.file.mimetype === "image/jpeg" && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) extension = ".jpg";
    if (request.file.mimetype === "image/png" && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) extension = ".png";
    if (!extension) throw new AppError("The uploaded report file is invalid", 400);
    await mkdir(healthRecordDirectory, { recursive: true });
    const storageKey = `${randomUUID()}${extension}`;
    storedFile = path.join(healthRecordDirectory, storageKey);
    await writeFile(storedFile, buffer, { flag: "wx" });
    attachment = {
      storageKey,
      originalName: path.basename(request.file.originalname).slice(0, 180),
      mimeType: request.file.mimetype,
      size: buffer.length,
    };
  }
  let record;
  try {
    record = await MedicalRecord.create({
    patientId: appointment.patientId,
    appointmentId: appointment._id,
    doctorId: doctor._id,
    hospitalId: appointment.hospitalId,
    recordType: request.body.recordType,
    title: request.body.title,
    notes: request.body.notes,
    recordedAt: request.body.recordedAt || new Date(),
    followUpAt: request.body.followUpAt || null,
    createdBy: request.user._id,
      attachment,
    });
  } catch (error) {
    if (storedFile) await unlink(storedFile).catch(() => {});
    throw error;
  }
  await createNotification({
    recipientId: appointment.patientId,
    type: "health",
    title: "A health record was added",
    body: "A provider added a new record to your patient dashboard.",
    relatedModel: "MedicalRecord",
    relatedId: record._id,
  });
  return response.status(201).json({ success: true, data: { record } });
}

export async function listMedicalRecords(request, response) {
  const patientId = request.query.patientId || request.user._id.toString();
  if (patientId !== request.user._id.toString()) {
    const doctor = await DoctorProfile.findOne({ userId: request.user._id, status: "approved" });
    if (!doctor) throw new AppError("You cannot view another patient's records", 403);
    const allowedAppointment = await Appointment.exists({
      patientId,
      doctorId: doctor._id,
      status: { $in: ["confirmed", "completed"] },
    });
    if (!allowedAppointment) throw new AppError("Patient records are available only for your confirmed patients", 403);
  }
  const records = await MedicalRecord.find({ patientId })
    .populate({ path: "doctorId", populate: { path: "userId", select: "name" } })
    .populate("hospitalId", "name")
    .sort({ recordedAt: -1 })
    .limit(100)
    .lean();
  return response.status(200).json({ success: true, data: { records } });
}

export async function downloadMedicalRecord(request, response) {
  const record = await MedicalRecord.findById(request.params.recordId).select("+attachment.storageKey").lean();
  if (!record) throw new AppError("Health report was not found", 404);
  const ownsRecord = record.patientId.toString() === request.user._id.toString();
  if (!ownsRecord) {
    const doctor = await DoctorProfile.findOne({ userId: request.user._id, status: "approved" }).select("_id");
    const hasAppointment = doctor && record.appointmentId && await Appointment.exists({
      _id: record.appointmentId,
      doctorId: doctor._id,
      patientId: record.patientId,
      status: { $in: ["confirmed", "completed"] },
    });
    if (!hasAppointment) throw new AppError("Health report was not found", 404);
  }
  if (!record.attachment?.storageKey) throw new AppError("This health record has no attached report", 404);
  const safeKey = path.basename(record.attachment.storageKey);
  const filePath = path.join(healthRecordDirectory, safeKey);
  const file = await readFile(filePath).catch((error) => {
    if (error.code === "ENOENT") throw new AppError("Health report file was not found", 404);
    throw error;
  });
  const fileName = path.basename(record.attachment.originalName || "health-report").replace(/[\r\n"\\]/g, "_");
  response.set({
    "Content-Type": record.attachment.mimeType,
    "Content-Length": String(file.length),
    "Content-Disposition": `attachment; filename="${fileName}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  return response.status(200).send(file);
}

export async function createReview(request, response) {
  const appointment = await Appointment.findOne({ _id: request.body.appointmentId, patientId: request.user._id, status: "completed" });
  if (!appointment) throw new AppError("Feedback is available after a completed appointment", 403);
  const review = await HealthReview.create({
    appointmentId: appointment._id,
    patientId: request.user._id,
    doctorId: appointment.doctorId,
    hospitalId: appointment.hospitalId,
    doctorRating: request.body.doctorRating,
    hospitalRating: request.body.hospitalRating || null,
    feedback: request.body.feedback || "",
  });
  return response.status(201).json({ success: true, data: { review } });
}

export async function listConsultationMessages(request, response) {
  await ensureAppointmentAccess(request.user._id, request.params.appointmentId);
  const messages = await ConsultationMessage.find({ appointmentId: request.params.appointmentId })
    .populate("senderId", "name")
    .sort({ createdAt: 1 })
    .limit(500)
    .lean();
  return response.status(200).json({ success: true, data: { messages } });
}

export async function createConsultationMessage(request, response) {
  await ensureAppointmentAccess(request.user._id, request.params.appointmentId);
  const message = await ConsultationMessage.create({
    appointmentId: request.params.appointmentId,
    senderId: request.user._id,
    body: request.body.body,
  });
  const view = await ConsultationMessage.findById(message._id).populate("senderId", "name").lean();
  getSocketServer()?.to(consultationRoom(message.appointmentId.toString())).emit("health:consultation:message", view);
  return response.status(201).json({ success: true, data: { message: view } });
}

export async function listPendingApplicationsController(request, response) {
  const applications = await listPendingApplications();
  return response.status(200).json({ success: true, data: { applications } });
}

export const hospitalOwnerForAppointment = getHospitalOwnerId;
export const doctorOwnerForAppointment = getDoctorUserId;

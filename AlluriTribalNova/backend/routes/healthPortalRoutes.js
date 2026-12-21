import express from "express";
import { body, param, query } from "express-validator";
import {
  applyDoctor,
  applyHospital,
  createAppointment,
  createConsultationMessage,
  createMedicalRecord,
  createReview,
  getDoctorAvailability,
  getPortalDashboard,
  linkHospitalDoctor,
  listConsultationMessages,
  listMedicalRecords,
  listPendingApplicationsController,
  reviewProviderApplication,
  updateAppointment,
  updateDoctorProfile,
  updateHospitalProfile,
  updatePatientProfile,
} from "../controllers/healthPortalController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ROLES } from "../utils/roles.js";

const router = express.Router();
const idParam = (name) => param(name).isMongoId();
const stringList = (name, max = 100) => body(name).optional().isArray({ max });

router.use(requireAuth);
router.get("/dashboard", asyncHandler(getPortalDashboard));
router.patch(
  "/patient-profile",
  body("dateOfBirth").optional({ values: "falsy" }).isISO8601().toDate(),
  body("gender").optional().isIn(["female", "male", "other", "prefer_not_to_say"]),
  body("bloodGroup").optional().isIn(["unknown", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  stringList("allergies", 40),
  stringList("chronicConditions", 40),
  body("familyHistory").optional().isArray({ max: 30 }),
  body("familyHistory.*.relation").optional().isString().trim().isLength({ max: 40 }),
  body("familyHistory.*.condition").optional().isString().trim().notEmpty().isLength({ max: 180 }),
  body("emergencyContact").optional().isObject(),
  body("emergencyContact.name").optional().isString().trim().isLength({ max: 100 }),
  body("emergencyContact.phone").optional().isString().trim().matches(/^\+?[1-9]\d{9,14}$/),
  body("emergencyContact.relation").optional().isString().trim().isLength({ max: 40 }),
  validateRequest,
  asyncHandler(updatePatientProfile),
);

router.post(
  "/applications/doctor",
  body("licenseNumber").isString().trim().notEmpty().isLength({ max: 100 }),
  body("specialization").isString().trim().notEmpty().isLength({ max: 100 }),
  body("qualifications").optional().isArray({ max: 20 }),
  body("qualifications.*").optional().isString().trim().notEmpty().isLength({ max: 120 }),
  body("experienceYears").optional().isInt({ min: 0, max: 70 }).toInt(),
  body("bio").optional().isString().trim().isLength({ max: 2000 }),
  body("languages").optional().isArray({ max: 10 }),
  body("consultationModes").optional().isArray({ min: 1, max: 2 }),
  body("consultationModes.*").optional().isIn(["in_person", "online"]),
  body("hospitalIds").optional().isArray({ max: 10 }),
  body("hospitalIds.*").optional().isMongoId(),
  validateRequest,
  asyncHandler(applyDoctor),
);
router.post(
  "/applications/hospital",
  body("registrationNumber").isString().trim().notEmpty().isLength({ max: 100 }),
  body("name").isString().trim().notEmpty().isLength({ max: 180 }),
  body("description").optional().isString().trim().isLength({ max: 3000 }),
  body("contactPhone").isString().trim().matches(/^\+?[1-9]\d{9,14}$/),
  body("email").optional({ values: "falsy" }).isEmail().normalizeEmail().isLength({ max: 254 }),
  body("branches").optional().isArray({ max: 20 }),
  body("branches.*.name").optional().isString().trim().notEmpty().isLength({ max: 150 }),
  body("branches.*.address").optional().isString().trim().notEmpty().isLength({ max: 500 }),
  body("branches.*.contactPhone").optional({ values: "falsy" }).isString().trim().matches(/^\+?[1-9]\d{9,14}$/),
  body("branches.*.openingHours").optional().isString().trim().isLength({ max: 200 }),
  body("branches.*.villageId").optional({ values: "falsy" }).isMongoId(),
  body("departments").optional().isArray({ max: 50 }),
  body("facilities").optional().isArray({ max: 100 }),
  body("infrastructure").optional().isArray({ max: 100 }),
  body("openingHours").optional().isString().trim().isLength({ max: 200 }),
  validateRequest,
  asyncHandler(applyHospital),
);
router.patch(
  "/doctor-profile",
  allowRoles(ROLES.HEALTH_DOCTOR),
  body("specialization").optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body("bio").optional().isString().trim().isLength({ max: 2000 }),
  body("experienceYears").optional().isInt({ min: 0, max: 70 }).toInt(),
  body("qualifications").optional().isArray({ max: 20 }),
  body("languages").optional().isArray({ max: 10 }),
  body("consultationModes").optional().isArray({ min: 1, max: 2 }),
  body("consultationModes.*").optional().isIn(["in_person", "online"]),
  body("availability").optional().isArray({ max: 28 }),
  body("availability.*.weekday").optional().isInt({ min: 0, max: 6 }).toInt(),
  body("availability.*.startTime").optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body("availability.*.endTime").optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body("availability.*.slotMinutes").optional().isIn([15, 20, 30, 45, 60]).toInt(),
  validateRequest,
  asyncHandler(updateDoctorProfile),
);
router.patch(
  "/hospital-profile",
  allowRoles(ROLES.HOSPITAL_ADMIN),
  body("name").optional().isString().trim().notEmpty().isLength({ max: 180 }),
  body("description").optional().isString().trim().isLength({ max: 3000 }),
  body("contactPhone").optional().isString().trim().matches(/^\+?[1-9]\d{9,14}$/),
  body("email").optional().isEmail().normalizeEmail().isLength({ max: 254 }),
  body("branches").optional().isArray({ max: 20 }),
  body("departments").optional().isArray({ max: 50 }),
  body("facilities").optional().isArray({ max: 100 }),
  body("infrastructure").optional().isArray({ max: 100 }),
  body("openingHours").optional().isString().trim().isLength({ max: 200 }),
  validateRequest,
  asyncHandler(updateHospitalProfile),
);
router.post(
  "/hospital-doctors",
  allowRoles(ROLES.HOSPITAL_ADMIN),
  body("doctorId").isMongoId(),
  body("action").optional().isIn(["add", "remove"]),
  validateRequest,
  asyncHandler(linkHospitalDoctor),
);

router.get(
  "/doctors/:doctorId/availability",
  idParam("doctorId"),
  query("date").isISO8601({ strict: true, strictSeparator: true }),
  validateRequest,
  asyncHandler(getDoctorAvailability),
);
router.post(
  "/appointments",
  body("doctorId").isMongoId(),
  body("hospitalId").isMongoId(),
  body("startsAt").isISO8601().toDate(),
  body("visitMode").optional().isIn(["in_person", "online"]),
  body("appointmentType").optional().isIn(["booked", "walk_in"]),
  body("patientId").if((value, { req }) => req.body.appointmentType === "walk_in").isString().trim().notEmpty().isLength({ max: 40 }),
  body("reason").optional().isString().trim().isLength({ max: 1000 }),
  validateRequest,
  asyncHandler(createAppointment),
);
router.patch(
  "/appointments/:appointmentId",
  idParam("appointmentId"),
  body("status").optional().isIn(["confirmed", "cancelled", "rejected", "completed"]),
  body("startsAt").optional().isISO8601().toDate(),
  body("note").optional().isString().trim().isLength({ max: 500 }),
  validateRequest,
  asyncHandler(updateAppointment),
);
router.get("/records", query("patientId").optional().isMongoId(), validateRequest, asyncHandler(listMedicalRecords));
router.post(
  "/records",
  allowRoles(ROLES.HEALTH_DOCTOR),
  body("patientId").isMongoId(),
  body("appointmentId").isMongoId(),
  body("recordType").isIn(["visit", "diagnosis", "prescription", "lab_report", "vaccination", "other"]),
  body("title").isString().trim().notEmpty().isLength({ max: 180 }),
  body("notes").isString().trim().notEmpty().isLength({ max: 10000 }),
  body("recordedAt").optional().isISO8601().toDate(),
  body("followUpAt").optional({ values: "falsy" }).isISO8601().toDate(),
  validateRequest,
  asyncHandler(createMedicalRecord),
);
router.post(
  "/reviews",
  body("appointmentId").isMongoId(),
  body("doctorRating").isInt({ min: 1, max: 5 }).toInt(),
  body("hospitalRating").optional({ values: "falsy" }).isInt({ min: 1, max: 5 }).toInt(),
  body("feedback").optional().isString().trim().isLength({ max: 2000 }),
  validateRequest,
  asyncHandler(createReview),
);
router.get(
  "/appointments/:appointmentId/consultation",
  idParam("appointmentId"),
  validateRequest,
  asyncHandler(listConsultationMessages),
);
router.post(
  "/appointments/:appointmentId/consultation",
  idParam("appointmentId"),
  body("body").isString().trim().notEmpty().isLength({ max: 4000 }),
  validateRequest,
  asyncHandler(createConsultationMessage),
);

router.get("/applications", allowRoles(ROLES.DISTRICT_ADMIN), asyncHandler(listPendingApplicationsController));
router.patch(
  "/applications/:applicationType/:applicationId",
  allowRoles(ROLES.DISTRICT_ADMIN),
  param("applicationType").isIn(["doctor", "hospital"]),
  idParam("applicationId"),
  body("decision").isIn(["approve", "reject"]),
  body("note").optional().isString().trim().isLength({ max: 1000 }),
  validateRequest,
  asyncHandler(reviewProviderApplication),
);

export default router;

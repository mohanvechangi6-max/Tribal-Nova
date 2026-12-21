import express from "express";
import { body, param, query } from "express-validator";
import {
  complaintQueryStatuses,
  assignComplaint,
  createComplaint,
  getComplaint,
  listComplaints,
  updateComplaintStatus,
} from "../controllers/complaintController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import complaintImageUpload from "../middleware/complaintImageUpload.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ROLES } from "../utils/roles.js";

const router = express.Router();
const complaintCategories = [
  "roads",
  "water",
  "sanitation",
  "electricity",
  "education",
  "health",
  "other",
];
const complaintStatuses = ["under_review", "in_progress", "resolved", "rejected"];
const validateComplaintId = param("complaintId").isMongoId();

router.use(requireAuth);
router.get(
  "/",
  query("status").optional().isIn(complaintQueryStatuses),
  query("category").optional().isIn(complaintCategories),
  query("villageId").optional().isMongoId(),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1, max: 10000 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  validateRequest,
  (request, response, next) => {
    request.query.page ||= 1;
    request.query.limit ||= 12;
    return next();
  },
  asyncHandler(listComplaints),
);
router.post(
  "/",
  complaintImageUpload.single("image"),
  body("title").isString().trim().notEmpty().isLength({ max: 160 }),
  body("description").isString().trim().notEmpty().isLength({ max: 5000 }),
  body("category").isIn(complaintCategories),
  body("locationDescription").optional().isString().trim().isLength({ max: 500 }),
  body("villageId").optional({ values: "falsy" }).isMongoId(),
  validateRequest,
  asyncHandler(createComplaint),
);
router.patch(
  "/:complaintId/assignment",
  allowRoles(ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN),
  validateComplaintId,
  body("assignedTo").optional({ values: "falsy" }).isMongoId(),
  validateRequest,
  asyncHandler(assignComplaint),
);
router.patch(
  "/:complaintId/status",
  allowRoles(ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN),
  validateComplaintId,
  body("status").isIn(complaintStatuses),
  body("statusNote").isString().trim().notEmpty().isLength({ max: 1000 }),
  validateRequest,
  asyncHandler(updateComplaintStatus),
);
router.get(
  "/:complaintId",
  validateComplaintId,
  validateRequest,
  asyncHandler(getComplaint),
);

export default router;

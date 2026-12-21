import express from "express";
import { body, param, query } from "express-validator";
import {
  getAdminStatistics,
  listAdminVillages,
  listAdminUsers,
  listCitizens,
  listComplaintAssignees,
  updateAdminVillage,
  updateAdminUser,
  updateCitizenStatus,
} from "../controllers/adminController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ROLE_VALUES, ROLES } from "../utils/roles.js";

const router = express.Router();
const staffRoles = [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN];
const districtOnly = [ROLES.DISTRICT_ADMIN];
const pagination = [
  query("page").optional().isInt({ min: 1, max: 10000 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
];
const search = query("search").optional().isString().trim().isLength({ max: 100 });
const status = query("status").optional().isIn(["active", "inactive"]);
const villageId = query("villageId").optional().isMongoId();
const setPaginationDefaults = (request, response, next) => {
  request.query.page ||= 1;
  request.query.limit ||= 20;
  return next();
};

router.use(requireAuth);
router.get(
  "/statistics",
  allowRoles(...staffRoles),
  villageId,
  validateRequest,
  asyncHandler(getAdminStatistics),
);
router.get(
  "/citizens",
  allowRoles(...staffRoles),
  villageId,
  search,
  status,
  ...pagination,
  validateRequest,
  setPaginationDefaults,
  asyncHandler(listCitizens),
);
router.patch(
  "/citizens/:userId/status",
  allowRoles(ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN),
  param("userId").isMongoId(),
  body("isActive").isBoolean().toBoolean(),
  validateRequest,
  asyncHandler(updateCitizenStatus),
);
router.get(
  "/assignees",
  allowRoles(...staffRoles),
  villageId,
  validateRequest,
  asyncHandler(listComplaintAssignees),
);
router.get(
  "/villages",
  allowRoles(...staffRoles),
  villageId,
  search,
  status,
  ...pagination,
  validateRequest,
  setPaginationDefaults,
  asyncHandler(listAdminVillages),
);
router.patch(
  "/villages/:villageId",
  allowRoles(ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN),
  param("villageId").isMongoId(),
  body("name").optional().isString().trim().notEmpty().isLength({ max: 120 }),
  body("district").optional().isString().trim().notEmpty().isLength({ max: 120 }),
  body("mandal").optional().isString().trim().notEmpty().isLength({ max: 120 }),
  body("state").optional().isString().trim().notEmpty().isLength({ max: 120 }),
  body("pincode").optional({ values: ["null", "falsy"] }).isPostalCode("IN"),
  body("description").optional().isString().trim().isLength({ max: 2000 }),
  body("contactPhone").optional({ values: ["null", "falsy"] }).isMobilePhone("any"),
  body("population").optional({ values: "null" }).isInt({ min: 0 }).toInt(),
  body("households").optional({ values: "null" }).isInt({ min: 0 }).toInt(),
  body("latitude").optional({ values: "null" }).isFloat({ min: -90, max: 90 }).toFloat(),
  body("longitude").optional({ values: "null" }).isFloat({ min: -180, max: 180 }).toFloat(),
  validateRequest,
  asyncHandler(updateAdminVillage),
);
router.get(
  "/users",
  allowRoles(...districtOnly),
  villageId,
  search,
  query("role").optional().isIn(ROLE_VALUES),
  status,
  ...pagination,
  validateRequest,
  setPaginationDefaults,
  asyncHandler(listAdminUsers),
);
router.patch(
  "/users/:userId",
  allowRoles(...districtOnly),
  param("userId").isMongoId(),
  body("roles").optional().isArray({ min: 1, max: ROLE_VALUES.length }),
  body("roles.*").optional().isIn(ROLE_VALUES),
  body("isActive").optional().isBoolean().toBoolean(),
  body("villageId").optional({ values: "null" }).isMongoId(),
  validateRequest,
  asyncHandler(updateAdminUser),
);

export default router;

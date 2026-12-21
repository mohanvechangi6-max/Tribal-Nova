import express from "express";
import { body, param, query } from "express-validator";
import {
  addFavorite,
  archiveScheme,
  createScheme,
  getScheme,
  listSchemes,
  removeFavorite,
  updateScheme,
} from "../controllers/schemeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ROLES } from "../utils/roles.js";

const router = express.Router();
const categories = [
  "agriculture",
  "education",
  "energy",
  "finance",
  "health",
  "livelihood",
  "rural-development",
  "social-security",
  "water-sanitation",
  "other",
];
const schemeStatuses = ["published", "draft", "archived"];
const validateSchemeId = param("schemeId").isMongoId();
const setPaginationDefaults = (request, response, next) => {
  request.query.page ||= 1;
  request.query.limit ||= 12;
  return next();
};
const createSchemeValidator = [
  body("name").isString().trim().notEmpty().isLength({ max: 180 }),
  body("summary").isString().trim().notEmpty().isLength({ max: 1000 }),
  body("eligibility").optional().isString().isLength({ max: 4000 }),
  body("benefits").optional().isString().isLength({ max: 4000 }),
  body("requiredDocuments").optional().isArray({ max: 20 }),
  body("requiredDocuments.*").optional().isString().trim().isLength({ max: 200 }),
  body("applicationProcedure").optional().isArray({ max: 20 }),
  body("applicationProcedure.*").optional().isString().trim().isLength({ max: 500 }),
  body("category").isIn(categories),
  body("scope").isIn(["central", "andhra-pradesh"]),
  body("officialSourceUrl").isURL({ protocols: ["https"], require_protocol: true }),
  body("lastVerifiedAt").isISO8601().toDate(),
  body("status").optional().isIn(schemeStatuses),
];
const updateSchemeValidator = [
  body("name").optional().isString().trim().notEmpty().isLength({ max: 180 }),
  body("summary").optional().isString().trim().notEmpty().isLength({ max: 1000 }),
  body("eligibility").optional().isString().isLength({ max: 4000 }),
  body("benefits").optional().isString().isLength({ max: 4000 }),
  body("requiredDocuments").optional().isArray({ max: 20 }),
  body("requiredDocuments.*").optional().isString().trim().isLength({ max: 200 }),
  body("applicationProcedure").optional().isArray({ max: 20 }),
  body("applicationProcedure.*").optional().isString().trim().isLength({ max: 500 }),
  body("category").optional().isIn(categories),
  body("scope").optional().isIn(["central", "andhra-pradesh"]),
  body("officialSourceUrl")
    .optional()
    .isURL({ protocols: ["https"], require_protocol: true }),
  body("lastVerifiedAt").optional().isISO8601().toDate(),
  body("status").optional().isIn(schemeStatuses),
  body("villageId").optional({ values: "falsy" }).isMongoId(),
];

router.use(requireAuth);
router.get(
  "/favorites",
  query("page").optional().isInt({ min: 1, max: 10000 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  validateRequest,
  setPaginationDefaults,
  (request, response, next) => {
    request.query.favoritesOnly = true;
    return next();
  },
  asyncHandler(listSchemes),
);
router.get(
  "/",
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("category").optional().isIn(categories),
  query("status").optional().isIn(schemeStatuses),
  query("page").optional().isInt({ min: 1, max: 10000 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("favoritesOnly").optional().isBoolean().toBoolean(),
  validateRequest,
  setPaginationDefaults,
  asyncHandler(listSchemes),
);
router.post(
  "/",
  allowRoles(ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN),
  createSchemeValidator,
  body("villageId").optional({ values: "falsy" }).isMongoId(),
  validateRequest,
  asyncHandler(createScheme),
);
router.get(
  "/:schemeId",
  validateSchemeId,
  validateRequest,
  asyncHandler(getScheme),
);
router.post(
  "/:schemeId/favorite",
  validateSchemeId,
  validateRequest,
  asyncHandler(addFavorite),
);
router.delete(
  "/:schemeId/favorite",
  validateSchemeId,
  validateRequest,
  asyncHandler(removeFavorite),
);
router.patch(
  "/:schemeId",
  allowRoles(ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN),
  validateSchemeId,
  updateSchemeValidator,
  validateRequest,
  asyncHandler(updateScheme),
);
router.delete(
  "/:schemeId",
  allowRoles(ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN),
  validateSchemeId,
  validateRequest,
  asyncHandler(archiveScheme),
);

export default router;

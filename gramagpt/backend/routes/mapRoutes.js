import express from "express";
import rateLimit from "express-rate-limit";
import { body, param, query } from "express-validator";
import {
  createMapPlace,
  deleteMapPlace,
  getMandalPlaceGroup,
  getVillageProfile,
  listMapMandals,
  MAP_EDITOR_ROLES,
  saveVillageProfile,
  searchMap,
} from "../controllers/mapController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { MAP_PLACE_LAYERS } from "../models/MapPlace.js";
import { VILLAGE_PROFILE_OPTIONS } from "../models/VillageProfile.js";
import { MANDALS, PLACE_GROUPS } from "../services/mapService.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();
const mandalKeys = MANDALS.map((mandal) => mandal.key);
const phonePattern = /^\+?[0-9 -]{6,16}$/;

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many map searches. Please wait a minute." },
});

const placeIdParams = [
  param("osmType").isIn(["node", "way", "relation"]),
  param("osmId").isInt({ min: 1 }),
];

router.use(requireAuth);

router.get("/mandals", asyncHandler(listMapMandals));

router.get(
  "/mandals/:mandalKey/places",
  param("mandalKey").isIn(mandalKeys),
  query("group").optional().isIn(PLACE_GROUPS),
  validateRequest,
  asyncHandler(getMandalPlaceGroup),
);

router.get(
  "/search",
  searchLimiter,
  query("q").isString().trim().isLength({ min: 2, max: 80 }),
  validateRequest,
  asyncHandler(searchMap),
);

router.get("/village-profiles/:osmType/:osmId", ...placeIdParams, validateRequest, asyncHandler(getVillageProfile));

const optionalEnum = (field) => body(field).optional().isIn([...VILLAGE_PROFILE_OPTIONS[field], ""]);

router.put(
  "/village-profiles/:osmType/:osmId",
  allowRoles(...MAP_EDITOR_ROLES),
  ...placeIdParams,
  body("name").isString().trim().notEmpty().isLength({ max: 120 }),
  body("mandalKey").isIn(mandalKeys),
  body("population").optional({ values: "null" }).isInt({ min: 0, max: 1000000 }).toInt(),
  body("households").optional({ values: "null" }).isInt({ min: 0, max: 200000 }).toInt(),
  body("populationSource").optional().isString().trim().isLength({ max: 160 }),
  optionalEnum("drinkingWater"),
  optionalEnum("electricity"),
  optionalEnum("roadConnectivity"),
  optionalEnum("mobileNetwork"),
  body("notes").optional().isString().trim().isLength({ max: 1000 }),
  validateRequest,
  asyncHandler(saveVillageProfile),
);

router.post(
  "/places",
  allowRoles(...MAP_EDITOR_ROLES),
  body("name").isString().trim().notEmpty().isLength({ max: 160 }),
  body("layer").isIn(MAP_PLACE_LAYERS),
  body("mandalKey").isIn(mandalKeys),
  body("latitude").isFloat({ min: 6, max: 38 }).toFloat(),
  body("longitude").isFloat({ min: 68, max: 98 }).toFloat(),
  body("kind").optional().isString().trim().isLength({ max: 80 }),
  body("village").optional().isString().trim().isLength({ max: 120 }),
  body("phone").optional({ values: "falsy" }).matches(phonePattern),
  body("hours").optional().isString().trim().isLength({ max: 120 }),
  body("notes").optional().isString().trim().isLength({ max: 500 }),
  validateRequest,
  asyncHandler(createMapPlace),
);

router.delete(
  "/places/:placeId",
  allowRoles(...MAP_EDITOR_ROLES),
  param("placeId").isMongoId(),
  validateRequest,
  asyncHandler(deleteMapPlace),
);

export default router;

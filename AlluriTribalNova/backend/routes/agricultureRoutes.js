import express from "express";
import rateLimit from "express-rate-limit";
import { body, param, query } from "express-validator";
import {
  closeAgriListing,
  createAgriListing,
  deleteAgriListing,
  diagnoseCropPhoto,
  FARM_PLACES,
  getAgricultureWeather,
  getFarmerProfile,
  getFarmWeatherForecast,
  getMarketPrices,
  listAgriListings,
  updateFarmerProfile,
} from "../controllers/agricultureController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import cropPhotoUpload from "../middleware/complaintImageUpload.js";
import validateRequest from "../middleware/validateRequest.js";
import { LISTING_TYPES, LISTING_UNITS } from "../models/AgriListing.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();
const phonePattern = /^\+?[1-9]\d{9,14}$/;

function limiter(windowMs, limit, message) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message },
  });
}

const cropDoctorLimiter = limiter(15 * 60 * 1000, 8, "Too many photo checks. Please wait a few minutes and try again.");
const listingLimiter = limiter(60 * 60 * 1000, 10, "Too many new posts. Please try again later.");

router.use(requireAuth);
router.get(
  "/weather",
  query("villageId").optional().isMongoId(),
  validateRequest,
  asyncHandler(getAgricultureWeather),
);
router.get(
  "/forecast",
  query("place").optional().isIn(Object.keys(FARM_PLACES)),
  query("villageId").optional().isMongoId(),
  query("latitude").optional().isFloat({ min: 6, max: 38 }).toFloat(),
  query("longitude").optional().isFloat({ min: 68, max: 98 }).toFloat(),
  validateRequest,
  asyncHandler(getFarmWeatherForecast),
);
router.get(
  "/market-prices",
  query("state").optional().isString().trim().isLength({ max: 80 }),
  query("district").optional().isString().trim().isLength({ max: 80 }),
  query("commodity").optional().isString().trim().isLength({ max: 100 }),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  validateRequest,
  (request, response, next) => {
    request.query.limit ||= 20;
    return next();
  },
  asyncHandler(getMarketPrices),
);

router.post(
  "/crop-doctor",
  cropDoctorLimiter,
  cropPhotoUpload.single("image"),
  body("language").optional().isIn(["te", "en", "hi"]),
  body("cropName").optional().isString().trim().isLength({ max: 80 }),
  body("symptoms").optional().isString().trim().isLength({ max: 1000 }),
  validateRequest,
  asyncHandler(diagnoseCropPhoto),
);

router.get(
  "/listings",
  query("type").optional().isString().custom((value) => value.split(",").every((type) => LISTING_TYPES.includes(type))),
  query("mandal").optional().isString().trim().isLength({ max: 80 }),
  query("q").optional().isString().trim().isLength({ max: 80 }),
  query("mine").optional().isIn(["true", "false"]),
  validateRequest,
  asyncHandler(listAgriListings),
);
router.post(
  "/listings",
  listingLimiter,
  body("type").isIn(LISTING_TYPES),
  body("title").isString().trim().notEmpty().isLength({ max: 120 }),
  body("item").isString().trim().notEmpty().isLength({ max: 80 }),
  body("quantity").optional({ values: "falsy" }).isFloat({ min: 0, max: 1_000_000 }).toFloat(),
  body("unit").optional({ values: "falsy" }).isIn(LISTING_UNITS),
  body("price").optional({ values: "falsy" }).isFloat({ min: 0, max: 10_000_000 }).toFloat(),
  body("priceUnit").optional({ values: "falsy" }).isIn(LISTING_UNITS),
  body("mandal").isString().trim().notEmpty().isLength({ max: 80 }),
  body("village").optional().isString().trim().isLength({ max: 80 }),
  body("contactName").isString().trim().notEmpty().isLength({ max: 100 }),
  body("contactPhone").isString().trim().matches(phonePattern).withMessage("Enter a valid phone number"),
  body("description").optional().isString().trim().isLength({ max: 1000 }),
  validateRequest,
  asyncHandler(createAgriListing),
);
router.patch(
  "/listings/:listingId/close",
  param("listingId").isMongoId(),
  validateRequest,
  asyncHandler(closeAgriListing),
);
router.delete(
  "/listings/:listingId",
  param("listingId").isMongoId(),
  validateRequest,
  asyncHandler(deleteAgriListing),
);

router.get("/farmer-profile", asyncHandler(getFarmerProfile));
router.put(
  "/farmer-profile",
  body("mandal").optional().isString().trim().isLength({ max: 80 }),
  body("village").optional().isString().trim().isLength({ max: 80 }),
  body("landAcres").optional({ values: "null" }).isFloat({ min: 0, max: 1000 }).toFloat(),
  body("landType").optional().isIn(["own", "tenant", "podu", "other", ""]),
  body("irrigation").optional().isIn(["rainfed", "borewell", "canal", "stream", "drip", "other", ""]),
  body("crops").optional().isArray({ max: 15 }),
  body("crops.*").isString().trim().notEmpty().isLength({ max: 40 }),
  body("farmerGroup").optional().isString().trim().isLength({ max: 120 }),
  body("interests").optional().isArray({ max: 15 }),
  body("interests.*").isString().trim().notEmpty().isLength({ max: 40 }),
  validateRequest,
  asyncHandler(updateFarmerProfile),
);

export default router;

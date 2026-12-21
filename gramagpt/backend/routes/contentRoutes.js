import express from "express";
import { body, param, query } from "express-validator";
import {
  createContent,
  deleteContent,
  getContent,
  listContent,
  updateContent,
} from "../controllers/contentController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();
const resources = ["services", "announcements", "events", "projects", "facilities", "crops"];
const validateResource = param("resource").isIn(resources);
const validateItemId = param("itemId").isMongoId();
const pagination = [
  query("page").optional().isInt({ min: 1, max: 10000 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
];
const setPaginationDefaults = (request, response, next) => {
  request.query.page ||= 1;
  request.query.limit ||= 12;
  return next();
};

router.use(requireAuth);
router.get(
  "/:resource",
  validateResource,
  query("villageId").optional().isMongoId(),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("category").optional().isString().trim().isLength({ max: 80 }),
  query("type").optional().isIn(["health", "education", "government", "water", "community", "other"]),
  query("season").optional().isIn(["kharif", "rabi", "zaid", "perennial", "year-round"]),
  query("status").optional().isString().trim().isLength({ max: 30 }),
  query("audience").optional().isIn(["everyone", "citizens", "farmers", "staff"]),
  ...pagination,
  validateRequest,
  setPaginationDefaults,
  asyncHandler(listContent),
);
router.post(
  "/:resource",
  validateResource,
  body("updateNote").optional().isString().trim().isLength({ max: 1000 }),
  body("progressPercent").optional().isFloat({ min: 0, max: 100 }).toFloat(),
  validateRequest,
  asyncHandler(createContent),
);
router.get(
  "/:resource/:itemId",
  validateResource,
  validateItemId,
  body("updateNote").optional().isString().trim().isLength({ max: 1000 }),
  body("progressPercent").optional().isFloat({ min: 0, max: 100 }).toFloat(),
  validateRequest,
  asyncHandler(getContent),
);
router.patch(
  "/:resource/:itemId",
  validateResource,
  validateItemId,
  validateRequest,
  asyncHandler(updateContent),
);
router.delete(
  "/:resource/:itemId",
  validateResource,
  validateItemId,
  validateRequest,
  asyncHandler(deleteContent),
);

export default router;

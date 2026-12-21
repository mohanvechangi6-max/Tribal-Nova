import express from "express";
import { query } from "express-validator";
import { listEmergencyContacts } from "../controllers/emergencyController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.get(
  "/",
  requireAuth,
  query("villageId").optional().isMongoId(),
  validateRequest,
  asyncHandler(listEmergencyContacts),
);

export default router;

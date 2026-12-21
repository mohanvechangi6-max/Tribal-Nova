import express from "express";
import { listUsers } from "../controllers/userController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.get(
  "/",
  requireAuth,
  allowRoles("Village Secretary", "Village Admin", "District Admin"),
  asyncHandler(listUsers),
);

export default router;


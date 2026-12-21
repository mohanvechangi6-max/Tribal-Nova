import express from "express";
import { param, query } from "express-validator";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../controllers/notificationController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.use(requireAuth);
router.get(
  "/",
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  validateRequest,
  asyncHandler(listNotifications),
);
router.patch("/read-all", asyncHandler(markAllNotificationsRead));
router.patch(
  "/:notificationId/read",
  param("notificationId").isMongoId(),
  validateRequest,
  asyncHandler(markNotificationRead),
);

export default router;

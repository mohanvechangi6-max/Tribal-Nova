import express from "express";
import { body } from "express-validator";
import {
  forgotPassword,
  changePassword,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
  updateAvatar,
  updateProfile,
  updateSettings,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import profileAvatarUpload from "../middleware/profileAvatarUpload.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();
const passwordRules = () =>
  body("password")
    .isString()
    .isLength({ min: 12, max: 128 })
    .withMessage("Password must be between 12 and 128 characters");

router.post(
  "/register",
  body("name").isString().trim().notEmpty().isLength({ max: 100 }),
  body("email").isEmail().normalizeEmail().isLength({ max: 254 }),
  body("phone").isString().trim().matches(/^\+?[1-9]\d{9,14}$/),
  passwordRules(),
  body("villageId").optional({ values: "falsy" }).isMongoId(),
  body("preferredLanguage").optional().isIn(["te", "en", "hi"]),
  validateRequest,
  asyncHandler(register),
);

router.post(
  "/login",
  body("email").isEmail().normalizeEmail(),
  body("password").isString().notEmpty(),
  validateRequest,
  asyncHandler(login),
);

router.post("/logout", requireAuth, asyncHandler(logout));
router.get("/me", requireAuth, asyncHandler(getCurrentUser));
router.patch(
  "/me/avatar",
  requireAuth,
  profileAvatarUpload.single("avatar"),
  asyncHandler(updateAvatar),
);
router.patch(
  "/me",
  requireAuth,
  body("name").optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body("email").optional().isEmail().normalizeEmail().isLength({ max: 254 }),
  body("phone").optional().isString().trim().matches(/^\+?[1-9]\d{9,14}$/),
  body("preferredLanguage").optional().isIn(["te", "en", "hi"]),
  validateRequest,
  asyncHandler(updateProfile),
);
router.patch(
  "/me/password",
  requireAuth,
  body("currentPassword").isString().notEmpty(),
  body("newPassword")
    .isString()
    .isLength({ min: 12, max: 128 })
    .withMessage("New password must be between 12 and 128 characters"),
  validateRequest,
  asyncHandler(changePassword),
);
router.patch(
  "/me/settings",
  requireAuth,
  body("preferredLanguage").optional().isIn(["te", "en", "hi"]),
  body("settings").optional().isObject(),
  body("settings.theme").optional().isIn(["light", "dark", "system"]),
  body("settings.textSize").optional().isIn(["normal", "large", "extra-large"]),
  body("settings.notificationPreferences").optional().isObject(),
  body("settings.notificationPreferences.inApp").optional().isBoolean().toBoolean(),
  body("settings.notificationPreferences.email").optional().isBoolean().toBoolean(),
  validateRequest,
  asyncHandler(updateSettings),
);

router.post(
  "/forgot-password",
  body("email").isEmail().normalizeEmail(),
  validateRequest,
  asyncHandler(forgotPassword),
);

router.post(
  "/reset-password",
  body("token").isHexadecimal().isLength({ min: 64, max: 64 }),
  passwordRules(),
  validateRequest,
  asyncHandler(resetPassword),
);

export default router;


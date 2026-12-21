import express from "express";
import rateLimit from "express-rate-limit";
import { body, param } from "express-validator";
import {
  chat,
  clearChatSession,
  getChatSession,
  listChatSessions,
} from "../controllers/aiController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();
const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many assistant messages. Please wait a few minutes and try again.",
  },
});

router.use(requireAuth);
router.get("/sessions", asyncHandler(listChatSessions));
router.get(
  "/sessions/:sessionId",
  param("sessionId").isMongoId(),
  validateRequest,
  asyncHandler(getChatSession),
);
router.delete(
  "/sessions/:sessionId",
  param("sessionId").isMongoId(),
  validateRequest,
  asyncHandler(clearChatSession),
);
router.post(
  "/chat",
  chatLimiter,
  body("message").isString().trim().notEmpty().isLength({ max: 4000 }),
  body("language").optional().isIn(["te", "en", "hi"]),
  body("sessionId").optional({ values: "falsy" }).isMongoId(),
  body("topic").optional().isIn(["general", "agriculture"]),
  validateRequest,
  asyncHandler(chat),
);

export default router;

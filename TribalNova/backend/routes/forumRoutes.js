import express from "express";
import { body, param, query } from "express-validator";
import {
  addForumComment,
  createForumPost,
  deleteForumComment,
  deleteForumPost,
  getForumPost,
  listForumPosts,
  moderateForumPost,
  setForumLike,
  updateForumPost,
  updateForumComment,
} from "../controllers/forumController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();
const validatePostId = param("postId").isMongoId();

router.use(requireAuth);
router.get(
  "/",
  query("villageId").optional().isMongoId(),
  query("category").optional().isString().trim().isLength({ max: 80 }),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1, max: 10000 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  validateRequest,
  (request, response, next) => {
    request.query.page ||= 1;
    request.query.limit ||= 12;
    return next();
  },
  asyncHandler(listForumPosts),
);
router.post(
  "/",
  body("title").isString().trim().notEmpty().isLength({ max: 180 }),
  body("body").isString().trim().notEmpty().isLength({ max: 10000 }),
  body("category").isString().trim().notEmpty().isLength({ max: 80 }),
  body("villageId").optional().isMongoId(),
  validateRequest,
  asyncHandler(createForumPost),
);
router.get(
  "/:postId",
  validatePostId,
  validateRequest,
  asyncHandler(getForumPost),
);
router.patch(
  "/:postId",
  validatePostId,
  body("title").optional().isString().trim().notEmpty().isLength({ max: 180 }),
  body("body").optional().isString().trim().notEmpty().isLength({ max: 10000 }),
  body("category").optional().isString().trim().notEmpty().isLength({ max: 80 }),
  validateRequest,
  asyncHandler(updateForumPost),
);
router.delete(
  "/:postId",
  validatePostId,
  validateRequest,
  asyncHandler(deleteForumPost),
);
router.post(
  "/:postId/comments",
  validatePostId,
  body("body").isString().trim().notEmpty().isLength({ max: 2000 }),
  validateRequest,
  asyncHandler(addForumComment),
);
router.patch(
  "/:postId/comments/:commentId",
  validatePostId,
  param("commentId").isMongoId(),
  body("body").isString().trim().notEmpty().isLength({ max: 2000 }),
  validateRequest,
  asyncHandler(updateForumComment),
);
router.delete(
  "/:postId/comments/:commentId",
  validatePostId,
  param("commentId").isMongoId(),
  validateRequest,
  asyncHandler(deleteForumComment),
);
router.post(
  "/:postId/like",
  validatePostId,
  validateRequest,
  asyncHandler(setForumLike),
);
router.delete(
  "/:postId/like",
  validatePostId,
  validateRequest,
  asyncHandler(setForumLike),
);
router.patch(
  "/:postId/moderation",
  validatePostId,
  body("moderationStatus").isIn(["published", "hidden", "removed"]),
  validateRequest,
  asyncHandler(moderateForumPost),
);

export default router;

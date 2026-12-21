import express from "express";
import { listActiveVillages } from "../controllers/villageController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.get("/", requireAuth, asyncHandler(listActiveVillages));

export default router;

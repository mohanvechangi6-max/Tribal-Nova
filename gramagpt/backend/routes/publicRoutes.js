import express from "express";
import {
  getPublicHome,
  getPublicVillageFacilities,
  getPublicVillageWeather,
} from "../controllers/publicController.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.get("/home", asyncHandler(getPublicHome));
router.get("/villages/:villageId/weather", asyncHandler(getPublicVillageWeather));
router.get("/villages/:villageId/facilities", asyncHandler(getPublicVillageFacilities));

export default router;

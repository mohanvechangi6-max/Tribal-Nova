import { jest } from "@jest/globals";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-jwt-validation";

const farmerId = "64b000000000000000000011";
const otherId = "64b000000000000000000012";
const farmer = { _id: farmerId, id: farmerId, name: "Test Farmer", roles: ["Citizen"], isActive: true, tokenVersion: 0, preferredLanguage: "te" };
const other = { ...farmer, _id: otherId, id: otherId, name: "Other Farmer" };
const users = { [farmerId]: farmer, [otherId]: other };

const userModel = { findById: jest.fn((id) => ({ select: async () => users[id] || null })) };
const listingDoc = {
  _id: "64b0000000000000000000aa",
  userId: { toString: () => farmerId },
  status: "active",
  save: jest.fn(async () => {}),
  deleteOne: jest.fn(async () => {}),
};
const listingModel = {
  findById: jest.fn(async () => listingDoc),
  countDocuments: jest.fn(async () => 0),
  create: jest.fn(async (values) => ({ ...values, _id: "64b0000000000000000000bb", createdAt: new Date() })),
  find: jest.fn(() => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) })),
};
const getFarmForecast = jest.fn(async () => ({ current: { relativeHumidity: 60 }, daily: [] }));
const generateCropDiagnosis = jest.fn(async () => ({ crop: "Ginger", problem: "Leaf spot" }));

jest.unstable_mockModule("../models/User.js", () => ({ default: userModel }));
jest.unstable_mockModule("../models/AgriListing.js", () => ({
  default: listingModel,
  LISTING_TYPES: ["produce", "buyer", "equipment"],
  LISTING_UNITS: ["kg", "quintal", "day"],
}));
jest.unstable_mockModule("../services/weatherService.js", () => ({ getCurrentWeather: jest.fn(), getFarmForecast }));
jest.unstable_mockModule("../services/aiService.js", () => ({ generateCropDiagnosis }));

const { default: agricultureRoutes } = await import("../routes/agricultureRoutes.js");
const { errorHandler } = await import("../middleware/errorHandler.js");
const { computeFarmAlerts } = await import("../utils/farmAlerts.js");

const app = express();
app.use(express.json());
app.use("/api/agriculture", agricultureRoutes);
app.use(errorHandler);

const tokenFor = (userId) => jwt.sign({ tokenVersion: 0 }, process.env.JWT_SECRET, { subject: userId, expiresIn: "5m" });
const day = (overrides = {}) => ({ date: "2026-07-01", rainMillimeters: 0, rainChancePercent: 0, maxCelsius: 30, minCelsius: 20, maxWindKmh: 10, ...overrides });

describe("farm weather alerts", () => {
  test("flags heavy rain and asks farmers to delay spraying before rain", () => {
    const alerts = computeFarmAlerts({ current: {}, daily: [day({ rainMillimeters: 62 }), day(), day()] }, 7);
    expect(alerts.map((alert) => alert.code)).toEqual(expect.arrayContaining(["heavyRain", "sprayDelay"]));
    expect(alerts.find((alert) => alert.code === "heavyRain").value).toBe(62);
  });

  test("reports a good spraying window when the next two days are dry and calm", () => {
    const alerts = computeFarmAlerts({ current: {}, daily: [day(), day(), day({ rainMillimeters: 3 })] }, 12);
    expect(alerts.map((alert) => alert.code)).toContain("goodSprayWindow");
  });

  test("warns about a dry spell only during the kharif months", () => {
    const dryWeek = { current: {}, daily: Array.from({ length: 7 }, () => day()) };
    expect(computeFarmAlerts(dryWeek, 7).map((alert) => alert.code)).toContain("drySpell");
    expect(computeFarmAlerts(dryWeek, 1).map((alert) => alert.code)).not.toContain("drySpell");
  });

  test("warns about cold nights in the hills", () => {
    const alerts = computeFarmAlerts({ current: {}, daily: [day({ minCelsius: 6 })] }, 1);
    expect(alerts.find((alert) => alert.code === "cold")?.value).toBe(6);
  });
});

describe("crop doctor answer parsing", () => {
  test("reads fenced JSON and limits unknown confidence values", async () => {
    const { parseCropDiagnosis } = await jest.requireActual("../services/aiService.js");
    const parsed = parseCropDiagnosis('```json\n{"crop":"Paddy","problem":"Blast","confidence":"certain","prevention":["Use resistant seed", 5]}\n```');
    expect(parsed).toMatchObject({ crop: "Paddy", problem: "Blast", confidence: "low", prevention: ["Use resistant seed"] });
    expect(parseCropDiagnosis("not json at all")).toBeNull();
  });
});

describe("agriculture hub routes", () => {
  test("requires sign-in", async () => {
    const response = await request(app).get("/api/agriculture/forecast");
    expect(response.status).toBe(401);
  });

  test("uses Paderu by default and rejects unknown places", async () => {
    const ok = await request(app).get("/api/agriculture/forecast").set("Authorization", `Bearer ${tokenFor(farmerId)}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.place.key).toBe("paderu");
    expect(getFarmForecast).toHaveBeenCalledWith(18.0833, 82.6667);

    const bad = await request(app).get("/api/agriculture/forecast?place=london").set("Authorization", `Bearer ${tokenFor(farmerId)}`);
    expect(bad.status).toBe(400);
  });

  test("crop doctor needs a photo", async () => {
    const response = await request(app)
      .post("/api/agriculture/crop-doctor")
      .set("Authorization", `Bearer ${tokenFor(farmerId)}`)
      .field("cropName", "Ginger");
    expect(response.status).toBe(400);
    expect(generateCropDiagnosis).not.toHaveBeenCalled();
  });

  test("rejects a marketplace post with an invalid phone number", async () => {
    const response = await request(app)
      .post("/api/agriculture/listings")
      .set("Authorization", `Bearer ${tokenFor(farmerId)}`)
      .send({ type: "produce", title: "Turmeric for sale", item: "Turmeric", mandal: "Paderu", contactName: "Test", contactPhone: "12" });
    expect(response.status).toBe(400);
    expect(listingModel.create).not.toHaveBeenCalled();
  });

  test("only the owner can close a post", async () => {
    const denied = await request(app)
      .patch(`/api/agriculture/listings/${listingDoc._id}/close`)
      .set("Authorization", `Bearer ${tokenFor(otherId)}`);
    expect(denied.status).toBe(403);
    expect(listingDoc.save).not.toHaveBeenCalled();
  });
});

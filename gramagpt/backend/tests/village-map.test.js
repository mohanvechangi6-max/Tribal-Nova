import { jest } from "@jest/globals";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-jwt-validation";

const citizenId = "64b000000000000000000021";
const secretaryId = "64b000000000000000000022";
const citizen = { _id: citizenId, id: citizenId, name: "Citizen", roles: ["Citizen"], isActive: true, tokenVersion: 0 };
const secretary = { ...citizen, _id: secretaryId, id: secretaryId, name: "Secretary", roles: ["Village Secretary"] };
const users = { [citizenId]: citizen, [secretaryId]: secretary };

const userModel = { findById: jest.fn((id) => ({ select: async () => users[id] || null })) };
const mapPlaceModel = {
  create: jest.fn(async (values) => ({ ...values, _id: { toString: () => "64b0000000000000000000cc" }, createdBy: { toString: () => values.createdBy.toString() } })),
  find: jest.fn(() => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }), limit: () => ({ lean: async () => [] }) })),
  findById: jest.fn(),
};
const mapCacheModel = { findOne: jest.fn(() => ({ lean: async () => null })), updateOne: jest.fn(async () => ({})) };

jest.unstable_mockModule("../models/User.js", () => ({ default: userModel }));
jest.unstable_mockModule("../models/MapPlace.js", () => ({ default: mapPlaceModel, MAP_PLACE_LAYERS: ["hospitals", "schools", "agriculture", "government"] }));
jest.unstable_mockModule("../models/MapCache.js", () => ({ default: mapCacheModel }));

const map = await import("../services/mapService.js");
const { default: mapRoutes } = await import("../routes/mapRoutes.js");
const { errorHandler } = await import("../middleware/errorHandler.js");

const app = express();
app.use(express.json());
app.use("/api/map", mapRoutes);
app.use(errorHandler);

const tokenFor = (userId) => jwt.sign({ tokenVersion: 0 }, process.env.JWT_SECRET, { subject: userId, expiresIn: "5m" });

describe("village map geometry", () => {
  test("has all 22 mandals with boundaries and headquarters inside them", () => {
    expect(map.MANDALS).toHaveLength(22);
    for (const mandal of map.MANDALS) {
      const { latitude, longitude } = mandal.headquarters;
      expect(map.pointInMandal(latitude, longitude, mandal)).toBe(true);
    }
  });

  test("finds the mandal of a point and rejects points outside the district", () => {
    expect(map.findMandalForPoint(17.81818, 82.49272).key).toBe("chintapalli"); // Lambasingi
    expect(map.findMandalForPoint(18.0792, 82.6632).key).toBe("paderu");
    expect(map.findMandalForPoint(17.6868, 83.2185)).toBeNull(); // Visakhapatnam city
  });

  test("point in polygon respects holes", () => {
    const square = (size) => [[0, 0], [size, 0], [size, size], [0, size], [0, 0]];
    const withHole = { type: "Polygon", coordinates: [square(10), square(2).map(([x, y]) => [x + 4, y + 4])] };
    expect(map.pointInGeometry(1, 1, withHole)).toBe(true);
    expect(map.pointInGeometry(5, 5, withHole)).toBe(false);
  });

  test("measures straight-line distance", () => {
    expect(map.distanceKm(18.0792, 82.6632, 18.3234, 82.8806)).toBeCloseTo(35.5, 0);
  });
});

describe("village map classification", () => {
  test("uses the name when OpenStreetMap tags a hospital as a college", () => {
    expect(map.classifyFacility("amenity", "college", "Government Hospital Paderu")).toBe("hospitals");
    expect(map.classifyFacility("amenity", "college", "Government Medical College, Paderu")).toBe("schools");
    expect(map.classifyFacility("office", "government", "Mandal Agriculture Office")).toBe("agriculture");
    expect(map.classifyFacility("office", "government", "ITDA Paderu")).toBe("government");
    expect(map.classifyFacility("healthcare", "centre", "Primary Health Centre")).toBe("hospitals");
    expect(map.classifyFacility("highway", "bus_stop", "Paderu bus stop")).toBeNull();
  });

  test("parses Nominatim villages and skips boundaries", () => {
    const village = map.parseNominatimResult({ osm_type: "node", osm_id: 1, lat: "18.1", lon: "82.6", category: "place", type: "hamlet", namedetails: { name: "Cheruvidi", "name:te": "చెరువీడి" } });
    expect(village).toMatchObject({ id: "node/1", layer: "villages", kind: "hamlet", nameTe: "చెరువీడి" });
    expect(map.parseNominatimResult({ osm_type: "relation", osm_id: 2, lat: "18", lon: "82", category: "boundary", type: "administrative", name: "Paderu Mandal" })).toBeNull();
  });

  test("parses Overpass elements with centres", () => {
    const school = map.parseOverpassElement({ type: "way", id: 5, center: { lat: 18.07, lon: 82.66 }, tags: { amenity: "school", name: "ZPHS" } });
    expect(school).toMatchObject({ id: "way/5", layer: "schools", latitude: 18.07 });
  });
});

describe("village map routes", () => {
  test("require sign-in", async () => {
    const response = await request(app).get("/api/map/mandals");
    expect(response.status).toBe(401);
  });

  test("list mandals and say whether the user can edit", async () => {
    const response = await request(app).get("/api/map/mandals").set("Authorization", `Bearer ${tokenFor(citizenId)}`);
    expect(response.status).toBe(200);
    expect(response.body.data.mandals).toHaveLength(22);
    expect(response.body.data.canEdit).toBe(false);
  });

  test("reject an unknown mandal", async () => {
    const response = await request(app).get("/api/map/mandals/nowhere/places").set("Authorization", `Bearer ${tokenFor(citizenId)}`);
    expect(response.status).toBe(400);
  });

  test("only officials can pin places", async () => {
    const body = { name: "PHC", layer: "hospitals", mandalKey: "paderu", latitude: 18.0792, longitude: 82.6632 };
    const asCitizen = await request(app).post("/api/map/places").set("Authorization", `Bearer ${tokenFor(citizenId)}`).send(body);
    expect(asCitizen.status).toBe(403);
    const asSecretary = await request(app).post("/api/map/places").set("Authorization", `Bearer ${tokenFor(secretaryId)}`).send(body);
    expect(asSecretary.status).toBe(201);
    expect(asSecretary.body.data.place).toMatchObject({ source: "official", layer: "hospitals", canManage: true });
  });

  test("refuse a pin outside the chosen mandal", async () => {
    const response = await request(app)
      .post("/api/map/places")
      .set("Authorization", `Bearer ${tokenFor(secretaryId)}`)
      .send({ name: "PHC", layer: "hospitals", mandalKey: "paderu", latitude: 17.6868, longitude: 83.2185 });
    expect(response.status).toBe(400);
  });
});

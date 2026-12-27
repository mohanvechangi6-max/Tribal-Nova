import { jest } from "@jest/globals";
import express from "express";
import jwt from "jsonwebtoken";
import mongoSanitize from "express-mongo-sanitize";
import request from "supertest";
import { getAllowedOrigins, isAllowedOrigin } from "../config/cors.js";

process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-jwt-validation";

const citizenId = "64b000000000000000000001";
const secretaryId = "64b000000000000000000002";
const districtAdminId = "64b000000000000000000003";
const citizen = { _id: citizenId, id: citizenId, name: "Test Citizen", email: "citizen@example.test", phone: "+919876543210", avatarUrl: null, roles: ["Citizen"], isActive: true, tokenVersion: 0, settings: {}, comparePassword: jest.fn(async () => true) };
const secretary = { ...citizen, _id: secretaryId, id: secretaryId, roles: ["Village Secretary"] };
const districtAdmin = { ...citizen, _id: districtAdminId, id: districtAdminId, roles: ["District Admin"] };
const users = { [citizenId]: citizen, [secretaryId]: secretary, [districtAdminId]: districtAdmin };
const userModel = {
  findById: jest.fn((id) => ({ select: async () => users[id] || null })),
  findOne: jest.fn(() => ({ select: async () => citizen })),
};
const complaintHandlers = Object.fromEntries(["assignComplaint", "createComplaint", "getComplaint", "listComplaints", "updateComplaintStatus"].map((name) => [name, jest.fn((req, res) => res.status(200).json({ success: true, handler: name }))]));
const adminHandlers = Object.fromEntries(["getAdminStatistics", "listAdminUsers", "listAdminVillages", "listCitizens", "listComplaintAssignees", "updateAdminVillage", "updateAdminUser", "updateCitizenStatus"].map((name) => [name, jest.fn((req, res) => res.status(200).json({ success: true, handler: name }))]));

jest.unstable_mockModule("../models/User.js", () => ({ default: userModel }));
jest.unstable_mockModule("../services/emailService.js", () => ({ assertMailConfigured: jest.fn(), sendPasswordResetEmail: jest.fn() }));
jest.unstable_mockModule("../socket/socketServer.js", () => ({ disconnectUserSockets: jest.fn() }));
jest.unstable_mockModule("../controllers/complaintController.js", () => ({ ...complaintHandlers, complaintQueryStatuses: ["submitted", "under_review", "in_progress", "resolved", "rejected"] }));
jest.unstable_mockModule("../controllers/adminController.js", () => adminHandlers);

const { default: authRoutes } = await import("../routes/authRoutes.js");
const { default: complaintRoutes } = await import("../routes/complaintRoutes.js");
const { default: adminRoutes } = await import("../routes/adminRoutes.js");
const { errorHandler } = await import("../middleware/errorHandler.js");

const app = express();
app.use(express.json());
app.use(mongoSanitize({ replaceWith: "_" }));
app.post("/inspect", (req, res) => res.json(req.body));
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);
app.use(errorHandler);

function tokenFor(userId, expiresIn = "5m") {
  return jwt.sign({ tokenVersion: 0 }, process.env.JWT_SECRET, { subject: userId, expiresIn });
}

describe("authentication, complaint authorization and RBAC", () => {
  test("rejects registration passwords below the 6-character minimum", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Test User", email: "citizen@example.test", phone: "+919876543210", password: "12345",
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("logs in a user and returns a JWT with an expiry", async () => {
    const response = await request(app).post("/api/auth/login").send({ email: "citizen@example.test", password: "correct-test-password" });
    expect(response.status).toBe(200);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.avatarUrl).toBeNull();
    const payload = jwt.verify(response.body.data.token, process.env.JWT_SECRET);
    expect(payload.sub).toBe(citizenId);
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  test("rejects expired bearer tokens", async () => {
    const expired = tokenFor(citizenId, -1);
    const response = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${expired}`);
    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/expired|invalid/i);
  });

  test("requires authentication before accepting a profile photo", async () => {
    const response = await request(app).patch("/api/auth/me/avatar");
    expect(response.status).toBe(401);
  });

  test("permits village staff to update complaints and denies citizens", async () => {
    const complaintId = "64b000000000000000000010";
    const payload = { status: "in_progress", statusNote: "Work has started." };
    const denied = await request(app).patch(`/api/complaints/${complaintId}/status`).set("Authorization", `Bearer ${tokenFor(citizenId)}`).send(payload);
    expect(denied.status).toBe(403);
    const allowed = await request(app).patch(`/api/complaints/${complaintId}/status`).set("Authorization", `Bearer ${tokenFor(secretaryId)}`).send(payload);
    expect(allowed.status).toBe(200);
    expect(allowed.body.handler).toBe("updateComplaintStatus");
  });

  test("restricts account and permission administration to District Admins", async () => {
    const denied = await request(app).get("/api/admin/users").set("Authorization", `Bearer ${tokenFor(secretaryId)}`);
    expect(denied.status).toBe(403);
    const allowed = await request(app).get("/api/admin/users").set("Authorization", `Bearer ${tokenFor(districtAdminId)}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.handler).toBe("listAdminUsers");
  });

  test("removes Mongo operator keys from request bodies", async () => {
    const response = await request(app).post("/inspect").send({ email: "citizen@example.test", "$where": "return true", profile: { "$ne": null, displayName: "citizen" } });
    expect(response.status).toBe(200);
    expect(response.body.$where).toBeUndefined();
    expect(response.body.profile.$ne).toBeUndefined();
    expect(response.body.profile.displayName).toBe("citizen");
  });

  test("normalizes and restricts configured browser origins", () => {
    const origins = getAllowedOrigins({ CLIENT_URL: "https://portal.example, https://preview.example/path", FRONTEND_URL: "https://portal.example" });
    expect(origins).toEqual([
      "https://portal.example",
      "https://preview.example",
      "https://tribal-nova-frontend.onrender.com",
    ]);
    expect(isAllowedOrigin("https://portal.example", origins)).toBe(true);
    expect(isAllowedOrigin("https://unexpected.example", origins)).toBe(false);
  });
});

import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { connectDatabase } from "./config/db.js";
import { validateEnvironment } from "./config/env.js";
import { getAllowedOrigins, isAllowedOrigin } from "./config/cors.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import "./models/index.js";
import aiRoutes from "./routes/aiRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import agricultureRoutes from "./routes/agricultureRoutes.js";
import contentRoutes from "./routes/contentRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import healthPortalRoutes from "./routes/healthPortalRoutes.js";
import forumRoutes from "./routes/forumRoutes.js";
import schemeRoutes from "./routes/schemeRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import villageRoutes from "./routes/villageRoutes.js";
import mapRoutes from "./routes/mapRoutes.js";
import { initializeSocketServer } from "./socket/socketServer.js";

const app = express();
const server = http.createServer(app);
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));

const allowedOrigins = getAllowedOrigins();
initializeSocketServer(server, allowedOrigins);

app.disable("x-powered-by");
// Render (and similar hosts) put one proxy in front of the app. Without trusting it, every
// visitor appears to share the proxy's IP address, so a few sign-in attempts by anyone use up
// the sign-in rate limit for everyone. Render sets RENDER=true in its services.
const trustProxy = process.env.TRUST_PROXY || (process.env.RENDER ? "1" : "");
if (trustProxy) {
  app.set("trust proxy", Number(trustProxy) || 1);
}
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin, allowedOrigins)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },
  }),
);
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});
app.use(
  [
    "/api/auth/register",
    "/api/auth/login",
    "/api/auth/forgot-password",
    "/api/auth/reset-password",
  ],
  authLimiter,
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize({ replaceWith: "_" }));
app.use(
  "/uploads",
  express.static(path.resolve(process.env.UPLOADS_DIR || path.join(backendDirectory, "uploads")), {
    dotfiles: "deny",
    index: false,
    maxAge: "1d",
  }),
);

app.use("/api/health", healthRoutes);
app.use("/api/health-portal", healthPortalRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/agriculture", agricultureRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/forum", forumRoutes);
app.use("/api/villages", villageRoutes);
app.use("/api/map", mapRoutes);
app.use("/api/schemes", schemeRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/users", userRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    validateEnvironment();
    await connectDatabase();
    server.listen(port, () => {
      console.log(`TribalNova backend running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error(`Unable to start server: ${error.message}`);
    process.exit(1);
  }
}

startServer();


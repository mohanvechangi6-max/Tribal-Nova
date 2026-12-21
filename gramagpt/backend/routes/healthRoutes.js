import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  response.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    service: "TribalNova API",
    status: databaseConnected ? "online" : "database_unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

export default router;


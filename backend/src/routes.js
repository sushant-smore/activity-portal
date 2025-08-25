// backend/src/routes.js
import express from "express";

const router = express.Router();

// Example root API
router.get("/", (_req, res) => {
  res.json({ message: "Activity Portal API root" });
});

// Health check (you already also have /api/health in server.js, but here’s another)
router.get("/ping", (_req, res) => {
  res.json({ pong: true, ts: Date.now() });
});

export default router;

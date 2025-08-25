// backend/src/server.js
import express from "express";
import cors from "cors";

// ---- Routes / middleware ----
import authRoutes from "./authRoutes.js";                     // /api/auth/login
import { requireAuth } from "./auth.js";                      // JWT guard (optional, see below)

import dashboardRoutes from "./dashboardRoutes.js";           // /api/stats/*
import activitiesRoutes from "./activitiesRoutes.js";         // /api/activities (GET, POST)
import projectsRoutes from "./projectsRoutes.js";             // /api/projects (GET)
import certificatesRoutes from "./certificatesRoutes.js";     // /api/certificates (GET)
import certificatesUploadRoutes from "./certificatesUploadRoutes.js"; // /api/certificates (POST multipart)
import metaRoutes from "./metaRoutes.js";                     // /api/meta
import accountRoutes from "./accountRoutes.js";               // /api/account/me (GET, PUT)
import accountOperationRoutes from "./accountOperationRoutes.js"; // /api/account/change-password (POST)

import { ensureDevPassword } from "./devSetPassword.js";      // seeds default password if missing

// ----------------------------------------------------------------------------

const app = express();
const port = process.env.PORT || 8080;
const uploadDir = process.env.UPLOAD_DIR || "/app/uploads";

// Basic middleware
app.use(cors());
app.use(express.json());

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Serve uploaded files (for certificate downloads)
app.use("/files", express.static(uploadDir));

// --- Auth (login) must come before protected routes ---
app.use("/api", authRoutes);

// If you want to protect everything after login, flip this flag to true.
// When true, requests will need Authorization: Bearer <token>.
const PROTECT_API = false;

if (PROTECT_API) {
  // Protect all subsequent API routes
  app.use("/api", requireAuth);
}

// Public (or protected, depending on PROTECT_API)
app.use("/api", metaRoutes);
app.use("/api", dashboardRoutes);
app.use("/api", activitiesRoutes);
app.use("/api", projectsRoutes);
app.use("/api", certificatesRoutes);
app.use("/api", certificatesUploadRoutes);
app.use("/api", accountRoutes);
app.use("/api", accountOperationRoutes);

// Best-effort: ensure the first user has a default password (e.g., "admin123")
(async () => {
  try {
    await ensureDevPassword();
  } catch (e) {
    console.log("[dev] ensureDevPassword skipped:", e.message);
  }
})();

// Start server
app.listen(port, () => {
  console.log(`API listening on ${port}`);
});

// backend/src/certificatesUploadRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { query } from "./db.js";

const router = express.Router();

// Ensure upload dir exists
const uploadDir = process.env.UPLOAD_DIR || "/app/uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// --- Multer setup (limits + filename sanitization) ---
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const base = path
      .basename(file.originalname || "file", ext)
      .replace(/[^a-z0-9-_]+/gi, "_")
      .slice(0, 80);
    const stamp = Date.now();
    cb(null, `${base || "certificate"}_${stamp}${ext}`);
  },
});

const allowedMimes = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!file || !file.mimetype) return cb(null, true); // allow empty
    if (allowedMimes.has(file.mimetype)) return cb(null, true);
    return cb(new Error("unsupported_file_type"));
  },
});

// -----------------------------------------------------------------------------
// POST /api/certificates (multipart/form-data)
// Fields:
//  - engineer_id (optional UUID), engineer_email (optional)
//  - certificate_name* (required), oem, certificate_type, payment_type
//  - issue_date (YYYY-MM-DD), expiration_date (YYYY-MM-DD)
//  - file (single) optional
// -----------------------------------------------------------------------------
router.post("/certificates", upload.single("file"), async (req, res) => {
  try {
    const {
      engineer_id,
      engineer_email,
      certificate_name,
      oem,
      certificate_type,
      payment_type,
      issue_date,
      expiration_date,
    } = req.body || {};

    if (!certificate_name || String(certificate_name).trim() === "") {
      // if file was uploaded, clean it up
      if (req.file?.path) safeUnlink(req.file.path);
      return res.status(400).json({ error: "certificate_name is required" });
    }

    const file_path = req.file ? req.file.filename // store relative filename
                               : null;

    const sql = `
      INSERT INTO certificates(
        engineer_id, engineer_email, certificate_name, oem, certificate_type, payment_type,
        issue_date, expiration_date, file_path
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id, engineer_id, engineer_email, certificate_name, oem, certificate_type, payment_type,
                issue_date, expiration_date, file_path, created_at;
    `;

    const params = [
      engineer_id || null,
      engineer_email || null,
      certificate_name,
      oem || null,
      certificate_type || null,
      payment_type || null,
      issue_date || null,
      expiration_date || null,
      file_path, // just the filename; frontend will fetch via /files/<filename>
    ];

    const r = await query(sql, params);
    return res.status(201).json(r.rows[0]);
  } catch (err) {
    // remove uploaded file on error
    if (req.file?.path) safeUnlink(req.file.path);
    if (err?.message === "unsupported_file_type") {
      return res.status(400).json({ error: "unsupported_file_type" });
    }
    console.error(err);
    return res.status(500).json({ error: "failed_to_create_certificate" });
  }
});

// Utility to safely delete files if we need to roll back
function safeUnlink(p) {
  try {
    fs.unlinkSync(p);
  } catch (_) {}
}

export default router;

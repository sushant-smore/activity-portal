// backend/src/authRoutes.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "./db.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const TOKEN_TTL = "8h";

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Returns: { token, user: { id, name, email } }
 */
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    // Find user by email
    const r = await query(
      `SELECT id, name, email, password_hash
         FROM users
        WHERE LOWER(email)=LOWER($1)
        LIMIT 1`,
      [email]
    );
    if (!r.rows.length) return res.status(401).json({ error: "invalid_credentials" });

    const u = r.rows[0];
    const ok = u.password_hash ? await bcrypt.compare(password, u.password_hash) : false;
    if (!ok) return res.status(401).json({ error: "invalid_credentials" });

    // Generate JWT
    const token = jwt.sign(
      { sub: u.id, email: u.email },
      JWT_SECRET,
      { expiresIn: TOKEN_TTL }
    );

    res.json({ token, user: { id: u.id, name: u.name, email: u.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_login" });
  }
});

export default router;

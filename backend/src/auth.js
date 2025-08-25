// backend/src/auth.js
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

/**
 * Middleware: requireAuth
 * Usage:
 *   import { requireAuth } from "./auth.js";
 *   app.use("/api/secure", requireAuth, secureRouter);
 *
 * Expects header: Authorization: Bearer <token>
 */
export function requireAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const m = h.match(/^Bearer (.+)$/i);
  if (!m) return res.status(401).json({ error: "missing_token" });

  try {
    const decoded = jwt.verify(m[1], JWT_SECRET);
    req.user = { id: decoded.sub, email: decoded.email };
    next();
  } catch (err) {
    return res.status(401).json({ error: "invalid_token" });
  }
}

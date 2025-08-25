// backend/src/accountOperationRoutes.js
import express from "express";
import bcrypt from "bcryptjs";
import { query } from "./db.js";

const router = express.Router();

/**
 * POST /api/account/change-password
 * Body: { user_id, old_password, new_password }
 */
router.post("/account/change-password", async (req, res) => {
  try {
    const { user_id, old_password, new_password } = req.body || {};

    if (!user_id || !old_password || !new_password) {
      return res.status(400).json({ error: "user_id, old_password, new_password are required" });
    }
    if (new_password.length < 8) {
      return res.status(400).json({ error: "new_password must be at least 8 characters" });
    }

    // fetch current hash
    const r = await query(`SELECT password_hash FROM users WHERE id=$1`, [user_id]);
    if (!r.rows.length) return res.status(404).json({ error: "user_not_found" });

    const currentHash = r.rows[0].password_hash || "";

    // if no password set yet, require "setme" as old password
    if (!currentHash) {
      if (old_password !== "setme") {
        return res.status(400).json({ error: "old_password_incorrect" });
      }
    } else {
      const ok = await bcrypt.compare(old_password, currentHash);
      if (!ok) return res.status(400).json({ error: "old_password_incorrect" });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await query(`UPDATE users SET password_hash=$1 WHERE id=$2`, [newHash, user_id]);

    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "failed_to_change_password" });
  }
});

export default router;

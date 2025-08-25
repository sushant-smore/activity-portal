// backend/src/devSetPassword.js
import bcrypt from "bcryptjs";
import { query } from "./db.js";

/**
 * Ensure the first user in the DB has a password set.
 * If no password_hash is present, set it to "admin123" (hashed).
 * Logs the action to console but won’t crash if it fails.
 */
export async function ensureDevPassword() {
  try {
    const u = await query(
      `SELECT id, email, password_hash
         FROM users
        ORDER BY created_at NULLS LAST, id
        LIMIT 1`
    );

    if (!u.rows.length) {
      console.log("[dev] No users found, skipping default password seeding");
      return;
    }

    const { id, email, password_hash } = u.rows[0];

    if (!password_hash) {
      const hash = await bcrypt.hash("admin123", 10);
      await query(`UPDATE users SET password_hash=$1 WHERE id=$2`, [hash, id]);
      console.log(`[dev] Set default password for user ${email || id} to "admin123"`);
    } else {
      console.log("[dev] First user already has a password, skipping");
    }
  } catch (e) {
    console.log("[dev] ensureDevPassword skipped:", e.message);
  }
}

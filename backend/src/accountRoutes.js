// backend/src/accountRoutes.js
import express from "express";
import { query } from "./db.js";

const router = express.Router();

/**
 * GET /api/account/me?user_id=<uuid>
 * Returns basic profile info
 */
router.get("/account/me", async (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ error: "user_id required" });

  try {
    const r = await query(
      `SELECT id, name, email, role, designation, region, job_location, team
       FROM users
       WHERE id = $1`,
      [user_id]
    );
    if (!r.rows.length) return res.status(404).json({ error: "user_not_found" });
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_account" });
  }
});

/**
 * PUT /api/account/me?user_id=<uuid>
 * Body: { name, email, designation, region, job_location, team }
 * Updates profile fields
 */
router.put("/account/me", async (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ error: "user_id required" });

  const {
    name,
    email,
    designation,
    region,
    job_location,
    team,
  } = req.body || {};

  try {
    const r = await query(
      `UPDATE users
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             designation = COALESCE($3, designation),
             region = COALESCE($4, region),
             job_location = COALESCE($5, job_location),
             team = COALESCE($6, team)
       WHERE id = $7
       RETURNING id, name, email, role, designation, region, job_location, team`,
      [name ?? null, email ?? null, designation ?? null, region ?? null, job_location ?? null, team ?? null, user_id]
    );

    if (!r.rows.length) return res.status(404).json({ error: "user_not_found" });
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_update_account" });
  }
});

export default router;

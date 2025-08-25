// backend/src/projectsRoutes.js
import express from "express";
import { query } from "./db.js";

const router = express.Router();

/**
 * GET /api/projects?page=1&limit=25&q=searchterm
 * - q matches project name or customer
 */
router.get("/projects", async (req, res) => {
  const page  = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit || "25", 10), 1), 200);
  const offset = (page - 1) * limit;
  const q = (req.query.q || "").trim().toLowerCase();

  const where = [];
  const params = [];

  if (q) {
    params.push(`%${q}%`);
    where.push(`(LOWER(p.name) LIKE $${params.length} OR LOWER(p.customer) LIKE $${params.length})`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  try {
    // total count
    const countSql = `SELECT COUNT(*)::int AS count FROM projects p ${whereSql};`;
    const total = (await query(countSql, params)).rows[0].count;

    // rows
    params.push(limit, offset);
    const dataSql = `
      SELECT p.id, p.name, p.customer, p.start_date, p.end_date,
             u.name AS owner
      FROM projects p
      LEFT JOIN users u ON u.id = p.owner_id
      ${whereSql}
      ORDER BY p.created_at DESC
      LIMIT $${params.length-1} OFFSET $${params.length};
    `;
    const rows = await query(dataSql, params);

    res.json({ page, limit, total, rows: rows.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_projects" });
  }
});

export default router;

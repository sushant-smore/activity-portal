// backend/src/certificatesRoutes.js
import express from "express";
import { query } from "./db.js";

const router = express.Router();

/**
 * GET /api/certificates?page=1&limit=25&q=confluent
 * - q matches engineer name/email, certificate name, OEM, certificate_type, payment_type
 * - results ordered by newest first
 * Response: { page, limit, total, rows: [...] }
 */
router.get("/certificates", async (req, res) => {
  const page  = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit || "25", 10), 1), 200);
  const offset = (page - 1) * limit;
  const q = (req.query.q || "").trim().toLowerCase();

  const params = [];
  const where = [];

  if (q) {
    params.push(`%${q}%`);
    const p = `$${params.length}`;
    where.push(
      `(LOWER(coalesce(u.name,'')) LIKE ${p}
        OR LOWER(coalesce(c.engineer_email,'')) LIKE ${p}
        OR LOWER(coalesce(c.certificate_name,'')) LIKE ${p}
        OR LOWER(coalesce(c.oem,'')) LIKE ${p}
        OR LOWER(coalesce(c.certificate_type,'')) LIKE ${p}
        OR LOWER(coalesce(c.payment_type,'')) LIKE ${p})`
    );
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  try {
    // total count
    const countSql = `
      SELECT COUNT(*)::int AS count
      FROM certificates c
      LEFT JOIN users u ON u.id = c.engineer_id
      ${whereSql};
    `;
    const total = (await query(countSql, params)).rows[0].count;

    // rows
    params.push(limit, offset);
    const dataSql = `
      SELECT
        c.id,
        COALESCE(u.name, '-')       AS engineer_name,
        c.engineer_email,
        c.certificate_name,
        c.oem,
        c.certificate_type,
        c.payment_type,
        c.issue_date,
        c.expiration_date,
        c.file_path
      FROM certificates c
      LEFT JOIN users u ON u.id = c.engineer_id
      ${whereSql}
      ORDER BY c.created_at DESC
      LIMIT $${params.length-1} OFFSET $${params.length};
    `;
    const rows = await query(dataSql, params);

    res.json({ page, limit, total, rows: rows.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_certificates" });
  }
});

export default router;

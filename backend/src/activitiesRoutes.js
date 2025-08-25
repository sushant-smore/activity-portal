// backend/src/activitiesRoutes.js
import express from "express";
import dayjs from "dayjs";
import { query } from "./db.js";

const router = express.Router();

// ---------- Helpers ----------
function parseRange(req) {
  const { from, to } = req.query;
  const start = from
    ? dayjs(from).format("YYYY-MM-DD")
    : dayjs().startOf("month").format("YYYY-MM-DD");
  const end = to
    ? dayjs(to).format("YYYY-MM-DD")
    : dayjs().format("YYYY-MM-DD");
  return [start, end];
}

// ---------- GET /api/activities ----------
/**
 * Query params:
 *   from, to (YYYY-MM-DD)
 *   page (default 1)
 *   limit (default 25)
 *   q (search in type, OEM, BM, region, partner, product)
 */
router.get("/activities", async (req, res) => {
  const [start, end] = parseRange(req);
  const page  = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit || "25", 10), 1), 200);
  const offset = (page - 1) * limit;
  const q = (req.query.q || "").trim();

  const params = [start, end];
  const where = ["a.activity_date BETWEEN $1 AND $2"];

  if (q) {
    params.push(`%${q.toLowerCase()}%`);
    where.push(
      `(LOWER(a.type::text) LIKE $${params.length}
        OR LOWER(o.name) LIKE $${params.length}
        OR LOWER(bm.name) LIKE $${params.length}
        OR LOWER(rg.name) LIKE $${params.length}
        OR LOWER(pr.name) LIKE $${params.length}
        OR LOWER(pt.name) LIKE $${params.length})`
    );
  }

  const whereSql = where.join(" AND ");

  try {
    // total count
    const countSql = `
      SELECT COUNT(*)::int AS count
      FROM activities a
      LEFT JOIN oems o ON o.id=a.oem_id
      LEFT JOIN business_managers bm ON bm.id=a.business_manager_id
      LEFT JOIN regions rg ON rg.id=a.region_id
      LEFT JOIN partners pr ON pr.id=a.partner_id
      LEFT JOIN products pt ON pt.id=a.product_id
      WHERE ${whereSql};
    `;
    const totalRes = await query(countSql, params);
    const total = totalRes.rows[0].count;

    // pagination params
    params.push(limit, offset);

    // rows
    const dataSql = `
      SELECT a.id, a.activity_date, a.type, a.converted,
             COALESCE(o.name,'-')  AS oem,
             COALESCE(bm.name,'-') AS business_manager,
             COALESCE(rg.name,'-') AS region,
             COALESCE(pr.name,'-') AS partner,
             COALESCE(pt.name,'-') AS product
      FROM activities a
      LEFT JOIN oems o ON o.id=a.oem_id
      LEFT JOIN business_managers bm ON bm.id=a.business_manager_id
      LEFT JOIN regions rg ON rg.id=a.region_id
      LEFT JOIN partners pr ON pr.id=a.partner_id
      LEFT JOIN products pt ON pt.id=a.product_id
      WHERE ${whereSql}
      ORDER BY a.activity_date DESC
      LIMIT $${params.length-1} OFFSET $${params.length};
    `;
    const rows = await query(dataSql, params);

    res.json({ page, limit, total, rows: rows.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_activities" });
  }
});

// ---------- POST /api/activities ----------
/**
 * Body:
 * {
 *   activity_date: "YYYY-MM-DD",
 *   type: "DEMO" | "POC",
 *   converted: boolean,
 *   oem_id, business_manager_id, region_id, tier_id, vertical_id,
 *   lead_id, partner_id, product_id, created_by
 * }
 */
router.post("/activities", async (req, res) => {
  try {
    const {
      activity_date, type, converted = false,
      oem_id, business_manager_id, region_id, tier_id, vertical_id,
      lead_id, partner_id, product_id, created_by
    } = req.body;

    if (!activity_date || !type) {
      return res.status(400).json({ error: "activity_date and type are required" });
    }

    const sql = `
      INSERT INTO activities (
        activity_date, type, converted,
        oem_id, business_manager_id, region_id, tier_id, vertical_id,
        lead_id, partner_id, product_id, created_by
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12
      )
      RETURNING *;
    `;
    const params = [
      activity_date, type, converted,
      oem_id || null, business_manager_id || null, region_id || null, tier_id || null, vertical_id || null,
      lead_id || null, partner_id || null, product_id || null, created_by || null
    ];
    const r = await query(sql, params);

    res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_create_activity" });
  }
});

export default router;

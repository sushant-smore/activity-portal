// backend/src/dashboardRoutes.js
import express from "express";
import dayjs from "dayjs";
import { query } from "./db.js";

const router = express.Router();

// helper to normalize date range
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

// ---- KPI summary cards ----
router.get("/stats/summary", async (req, res) => {
  const [start, end] = parseRange(req);
  const params = [start, end];

  try {
    const total     = await query("SELECT COUNT(*) FROM activities WHERE activity_date BETWEEN $1 AND $2", params);
    const demos     = await query("SELECT COUNT(*) FROM activities WHERE type='DEMO' AND activity_date BETWEEN $1 AND $2", params);
    const pocs      = await query("SELECT COUNT(*) FROM activities WHERE type='POC'  AND activity_date BETWEEN $1 AND $2", params);
    const converted = await query("SELECT COUNT(*) FROM activities WHERE converted=true AND activity_date BETWEEN $1 AND $2", params);

    res.json({
      range: { from: start, to: end },
      total: Number(total.rows[0].count),
      allDemo: Number(demos.rows[0].count),
      allPoC: Number(pocs.rows[0].count),
      converted: Number(converted.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_summary" });
  }
});

// ---- OEM-wise Activity ----
router.get("/stats/oem", async (req, res) => {
  const [start, end] = parseRange(req);
  try {
    const r = await query(
      `SELECT o.name AS label, COUNT(*)::int AS count
       FROM activities a
       JOIN oems o ON o.id=a.oem_id
       WHERE a.activity_date BETWEEN $1 AND $2
       GROUP BY o.name
       ORDER BY count DESC`,
      [start, end]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_oem_stats" });
  }
});

// ---- Business Manager-wise ----
router.get("/stats/business-manager", async (req, res) => {
  const [start, end] = parseRange(req);
  try {
    const r = await query(
      `SELECT bm.name AS label, COUNT(*)::int AS count
       FROM activities a
       JOIN business_managers bm ON bm.id=a.business_manager_id
       WHERE a.activity_date BETWEEN $1 AND $2
       GROUP BY bm.name
       ORDER BY count DESC`,
      [start, end]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_bm_stats" });
  }
});

// ---- Month-wise ----
router.get("/stats/month", async (req, res) => {
  const [start, end] = parseRange(req);
  try {
    const r = await query(
      `SELECT to_char(activity_date,'YYYY-MM') AS label, COUNT(*)::int AS count
       FROM activities
       WHERE activity_date BETWEEN $1 AND $2
       GROUP BY 1
       ORDER BY 1`,
      [start, end]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_month_stats" });
  }
});

export default router;

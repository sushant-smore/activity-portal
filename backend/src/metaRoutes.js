// backend/src/metaRoutes.js
import express from "express";
import { query } from "./db.js";

const router = express.Router();

/**
 * GET /api/meta
 * Returns lists of lookup tables for dropdowns:
 *  - oems, businessManagers, regions, tiers, verticals,
 *    leads, partners, products, users
 */
router.get("/meta", async (_req, res) => {
  try {
    const [oems, bms, regions, tiers, verticals, leads, partners, products, users] =
      await Promise.all([
        query("SELECT id, name FROM oems ORDER BY name"),
        query("SELECT id, name FROM business_managers ORDER BY name"),
        query("SELECT id, name FROM regions ORDER BY name"),
        query("SELECT id, name FROM tiers ORDER BY name"),
        query("SELECT id, name FROM verticals ORDER BY name"),
        query("SELECT id, name FROM leads ORDER BY name"),
        query("SELECT id, name FROM partners ORDER BY name"),
        query("SELECT id, name FROM products ORDER BY name"),
        query("SELECT id, name FROM users ORDER BY name")
      ]);

    res.json({
      oems: oems.rows,
      businessManagers: bms.rows,
      regions: regions.rows,
      tiers: tiers.rows,
      verticals: verticals.rows,
      leads: leads.rows,
      partners: partners.rows,
      products: products.rows,
      users: users.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed_to_fetch_meta" });
  }
});

export default router;

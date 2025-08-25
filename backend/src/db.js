// backend/src/db.js
import pkg from "pg";

const { Pool } = pkg;

// Read connection URL from env (docker-compose sets DATABASE_URL)
const connectionString =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@db:5432/activities"; // fallback for local dev

// Create a pool
export const pool = new Pool({
  connectionString,
  max: 20,              // max connections
  idleTimeoutMillis: 0, // keep connections
});

// Small helper so we can just `await query(...)`
export async function query(text, params) {
  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } finally {
    client.release();
  }
}

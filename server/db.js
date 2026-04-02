const { Pool } = require("pg");
require("dotenv").config({ path: "../.env" });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Only use SSL if explicitly requested or if it's a supabase/external URL.
  // Internal Easypanel databases often don't want SSL.
  ssl: (process.env.DATABASE_URL && (
    process.env.DATABASE_URL.includes("supabase") || 
    process.env.DATABASE_URL.includes("neon") ||
    process.env.DATABASE_URL.includes("render") ||
    process.env.DB_SSL === "true"
  )) ? { rejectUnauthorized: false } : false,
  min: 0,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Connectivity test
pool.on('error', (err) => {
  console.error('Inesperado erro no cliente do banco de dados:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};

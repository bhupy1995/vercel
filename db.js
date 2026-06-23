import mysql from 'mysql2/promise';

// A single pool is reused across warm serverless invocations so we don't
// open a fresh connection on every request (which exhausts the DB quickly).
let pool;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      // No `database` is set on purpose: the query references two schemas
      // (analytics_reporting and pgsql_collegedekho) in the same connection.
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_POOL_LIMIT || 5),
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    });
  }
  return pool;
}

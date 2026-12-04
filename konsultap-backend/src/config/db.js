const mysql = require('mysql2/promise');
const { db } = require('./env');

const pool = mysql.createPool({
  ...db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  connectTimeout: 15000,
  enableKeepAlive: true,
  dateStrings: true
});

const q = async (sql, params = []) => (await pool.query(sql, params))[0];

async function tx(fn) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const result = await fn(c);
    await c.commit();
    return result;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}

async function testConnection() {
  const c = await pool.getConnection();
  try { await c.ping(); } finally { c.release(); }
}

module.exports = { pool, q, tx, testConnection };

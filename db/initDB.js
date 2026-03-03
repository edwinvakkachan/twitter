import pool from "./pool.js";

export async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tweets (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        original_text TEXT,
        translated_text TEXT,
        lang TEXT,
        created_at TIMESTAMP
      )
    `);

    console.log("Twitter DB initialized");
  } catch (err) {
    console.error("DB init error:", err);
    process.exit(1);
  }
}
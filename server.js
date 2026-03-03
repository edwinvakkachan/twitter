import dotenv from "dotenv";
dotenv.config();

import express from "express";
import pool from "./db/pool.js";
import { initDB } from "./db/initDB.js";
import { startCron } from "./cron.js";

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.get("/api/tweets", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tweets ORDER BY created_at DESC LIMIT 100"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

await initDB();
startCron();

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on ${process.env.PORT || 3000}`);
});
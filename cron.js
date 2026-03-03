import cron from "node-cron";
import pool from "./db/pool.js";
import { getTweets } from "./rssService.js";
import { translateToEnglish } from "./translateService.js";
import dotenv from "dotenv";
dotenv.config();

export function startCron() {
  const users = process.env.TRACKED_USERS
    ? process.env.TRACKED_USERS.split(",")
    : [];

  async function fetchFeeds() {
    console.log("Fetching RSS feeds...");

    for (const user of users) {
      const tweets = await getTweets(user.trim());
      console.log(`User: ${user} | Fetched: ${tweets.length}`);

      for (const tweet of tweets) {
        try {
          let translated = tweet.text;

try {
  translated = await translateToEnglish(tweet.text);
} catch (e) {
  translated = tweet.text;
}

if (!translated) {
  translated = tweet.text;
}

          const result = await pool.query(
            `INSERT INTO tweets
             (id, username, original_text, translated_text, created_at)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (id) DO NOTHING`,
            [
              tweet.id,
              user,
              tweet.text,
              translated,
              new Date(tweet.created_at)
            ]
          );

          console.log("Inserted rowCount:", result.rowCount);

        } catch (err) {
          console.error("Insert error:", err.message);
        }
      }
    }
  }

  // Run immediately
  fetchFeeds();

  // Then schedule
  cron.schedule(process.env.FETCH_INTERVAL || "*/5 * * * *", fetchFeeds);
}
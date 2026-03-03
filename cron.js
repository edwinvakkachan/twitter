import cron from "node-cron";
import pool from "./db/pool.js";
import { getTweets } from "./rssService.js";
import { translateToEnglish } from "./translateService.js";
import { extractVideoUrl } from "./videoService.js";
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


let videoUrl = null;

if (tweet.text.includes("Video")) {
  videoUrl = await extractVideoUrl(tweet.link);
}


const result = await pool.query(
  `INSERT INTO tweets
(id, username, original_text, translated_text, created_at, images, video_url, link)
VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
   ON CONFLICT (id) DO NOTHING`,
  [
    tweet.id,
    user,
    tweet.text,
    translated,
    new Date(tweet.created_at),
    JSON.stringify(tweet.images || []),
    videoUrl,   // ✅ ADD THIS
    tweet.link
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
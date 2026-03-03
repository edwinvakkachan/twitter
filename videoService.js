import axios from "axios";
import * as cheerio from "cheerio";

export async function extractVideoUrl(tweetUrl) {
  try {
    const { data } = await axios.get(tweetUrl);

    const $ = cheerio.load(data);

    let videoUrl = null;

    $("video source").each((_, el) => {
      const src = $(el).attr("src");
      if (src && src.includes("video.twimg.com")) {
        videoUrl = src;
      }
    });

    console.log("Video URL:", videoUrl);

    return videoUrl;

  } catch (err) {
    console.error("Video extract error:", err.message);
    return null;
  }
}
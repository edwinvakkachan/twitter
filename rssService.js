import Parser from "rss-parser";
import * as cheerio from "cheerio";

const parser = new Parser();

export async function getTweets(username) {
  try {
    const feed = await parser.parseURL(
      `https://nitter.net/${username}/rss`
    );

    return feed.items.map(item => {
      const $ = cheerio.load(item.content || "");

      // Extract image URLs
      const images = [];
      $("img").each((_, el) => {
        let src = $(el).attr("src");
        if (src) {
          if (src.startsWith("/")) {
            src = `https://nitter.net${src}`;
          }
          images.push(src);
        }
      });
console.log("Extracted images:", images);
      return {
        id: item.guid || item.link,
        text: item.contentSnippet || item.content,
        link: item.link,
        images,
        created_at: item.pubDate
      };
    });

  } catch (err) {
    console.error("RSS fetch error:", err.message);
    return [];
  }
}
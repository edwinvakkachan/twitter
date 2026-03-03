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
  if (!src) return;

  if (src.startsWith("/")) {
    src = `https://nitter.net${src}`;
  }

  // Decode %2F etc
  const decoded = decodeURIComponent(src);

  // Convert Nitter proxy → real Twitter CDN
  if (decoded.includes("/pic/")) {
    const finalUrl = decoded.replace(
      "https://nitter.net/pic/",
      "https://pbs.twimg.com/"
    );
    images.push(finalUrl);
  } else {
    images.push(decoded);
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
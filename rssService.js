import Parser from "rss-parser";

const parser = new Parser();

export async function getTweets(username) {
  try {
    const feed = await parser.parseURL(
      `https://nitter.net/${username}/rss`
    );

    return feed.items.map(item => ({
      id: item.guid || item.link,
      text: item.contentSnippet || item.content,
      created_at: item.pubDate
    }));
  } catch (err) {
    console.error("RSS fetch error:", err.message);
    return [];
  }
}
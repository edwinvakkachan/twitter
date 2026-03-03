import axios from "axios";

const BEARER = process.env.X_BEARER_TOKEN;

export async function getTweets(username) {
  try {
    const userRes = await axios.get(
      `https://api.x.com/2/users/by/username/${username}`,
      {
        headers: { Authorization: `Bearer ${BEARER}` }
      }
    );

    const userId = userRes.data.data.id;

    const tweetsRes = await axios.get(
      `https://api.x.com/2/users/${userId}/tweets?tweet.fields=lang,created_at&max_results=5`,
      {
        headers: { Authorization: `Bearer ${BEARER}` }
      }
    );

    return tweetsRes.data.data || [];
  } catch (err) {
    console.error("Twitter API error:", err.response?.data || err.message);
    return [];
  }
}
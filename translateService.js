import axios from "axios";

export async function translateToEnglish(text) {
  if (!text) return "";

  try {
    const res = await axios.post(
      "https://libretranslate.de/translate",
      {
        q: text,
        source: "auto",
        target: "en",
        format: "text"
      },
      { headers: { "Content-Type": "application/json" } }
    );

    if (!res.data || !res.data.translatedText) {
      return text;   // fallback
    }

    return res.data.translatedText;

  } catch (err) {
    console.error("Translation error:", err.message);
    return text;     // fallback
  }
}
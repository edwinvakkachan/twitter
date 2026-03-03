async function loadTweets() {
  const res = await fetch("/api/tweets");
  const tweets = await res.json();

  const container = document.getElementById("tweets");
  container.innerHTML = "";

tweets.forEach(t => {
  const div = document.createElement("div");
  div.className = "tweet";

  let imagesHTML = "";
  let images = [];

  if (t.images) {
    try {
      images = typeof t.images === "string"
        ? JSON.parse(t.images)
        : t.images;
    } catch (e) {
      images = [];
    }
  }

  if (Array.isArray(images) && images.length > 0) {
    images.forEach(img => {
     imagesHTML += `
  <div class="image-wrapper">
    <img src="${img}" />
  </div>
`;
    });
  }

  div.innerHTML = `
    <strong>@${t.username}</strong><br><br>
    ${t.translated_text || t.original_text}<br>
    ${imagesHTML}
  `;

  container.appendChild(div);
});
}

loadTweets();
setInterval(loadTweets, 30000);
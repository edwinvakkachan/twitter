async function loadTweets() {
  const res = await fetch("/api/tweets");
  const tweets = await res.json();

  const container = document.getElementById("tweets");
  container.innerHTML = "";

  tweets.forEach(t => {
    const div = document.createElement("div");
    div.className = "tweet";
    div.innerHTML = `
      <strong>@${t.username}</strong><br><br>
      ${t.translated_text}
    `;
    container.appendChild(div);
  });
}

loadTweets();
setInterval(loadTweets, 30000);
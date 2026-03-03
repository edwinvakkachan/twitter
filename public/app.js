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
      } catch {
        images = [];
      }
    }

    // Convert Nitter → X
    const tweetLink = t.link
      ? t.link.replace("nitter.net", "x.com").replace("#m", "")
      : null;

    const favicon = tweetLink
      ? `https://www.google.com/s2/favicons?domain=${tweetLink}&sz=32`
      : null;

    // Media rendering
    if (Array.isArray(images) && images.length > 0) {
      const isVideoThumb =
        images[0].includes("amplify_video_thumb");

      if (isVideoThumb && tweetLink) {
        imagesHTML += `
          <div class="video-thumb" onclick="openModal('${tweetLink}')">
            <img src="${images[0]}" />
            <div class="play-overlay">▶</div>
          </div>
        `;
      } else {
        images.forEach(img => {
          imagesHTML += `
            <div class="image-wrapper">
              <img src="${img}" />
            </div>
          `;
        });
      }
    }

    div.innerHTML = `
      <div class="tweet-header">
        <strong>@${t.username}</strong>
        ${favicon ? `<img src="${favicon}" class="favicon">` : ""}
      </div>

      <div class="tweet-text">
        ${t.translated_text || t.original_text}
      </div>

      ${imagesHTML}

      <div class="tweet-actions">
        ${
          tweetLink
            ? `<button onclick="openModal('${tweetLink}')">Open</button>
               <button onclick="copyLink('${tweetLink}')">Copy</button>
               <button onclick="shareLink('${tweetLink}')">Share</button>`
            : ""
        }
      </div>
    `;

    container.appendChild(div);
  });
}

function openModal(url) {
  const modal = document.getElementById("modal");
  const iframe = document.getElementById("modalFrame");
  iframe.src = url;
  modal.style.display = "flex";
}

function closeModal() {
  const modal = document.getElementById("modal");
  const iframe = document.getElementById("modalFrame");
  iframe.src = "";
  modal.style.display = "none";
}

function copyLink(url) {
  navigator.clipboard.writeText(url);
  alert("Link copied!");
}

function shareLink(url) {
  if (navigator.share) {
    navigator.share({
      title: "Tweet",
      url: url
    });
  } else {
    copyLink(url);
  }
}

loadTweets();
setInterval(loadTweets, 30000);
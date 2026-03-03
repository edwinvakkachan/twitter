let currentPage = 0;
const pageSize = 20;
let allTweets = [];
let pinnedUsers = JSON.parse(localStorage.getItem("pinnedUsers") || "[]");
let currentTheme = localStorage.getItem("theme") || "dark";

document.body.classList.toggle("light", currentTheme === "light");

async function loadTweets(reset = false) {
  if (reset) {
    currentPage = 0;
    allTweets = [];
    document.getElementById("tweets").innerHTML = "";
  }

  const res = await fetch("/api/tweets");
  const tweets = await res.json();

  allTweets = tweets;

  renderTweets();
}

function renderTweets() {
  const container = document.getElementById("tweets");

  let visibleTweets = [...allTweets];

  // Pinned users first
  visibleTweets.sort((a, b) => {
    const aPinned = pinnedUsers.includes(a.username);
    const bPinned = pinnedUsers.includes(b.username);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const slice = visibleTweets.slice(0, (currentPage + 1) * pageSize);

  container.innerHTML = "";

  slice.forEach((t, index) => {
    const div = document.createElement("div");
    div.className = "tweet fade-in";
    div.style.animationDelay = `${index * 0.03}s`;

    const tweetLink = t.link
      ? t.link.replace("nitter.net", "x.com").replace("#m", "")
      : null;

    const favicon = tweetLink
      ? `https://www.google.com/s2/favicons?domain=${tweetLink}&sz=32`
      : null;

    const relativeTime = timeAgo(t.created_at);

    let images = [];
    if (t.images) {
      try {
        images = typeof t.images === "string"
          ? JSON.parse(t.images)
          : t.images;
      } catch {}
    }

    let mediaHTML = "";

    if (images.length > 0) {
      const isVideo = images[0].includes("amplify_video_thumb");

      if (isVideo && tweetLink) {
        mediaHTML = `
          <div class="video-thumb" onclick="openModal('${tweetLink}')">
            <img src="${images[0]}" />
            <div class="play-overlay">▶</div>
          </div>
        `;
      } else {
        images.forEach(img => {
          mediaHTML += `<img src="${img}" class="media-img" />`;
        });
      }
    }

    div.innerHTML = `
      <div class="tweet-header">
        <div>
          <strong>@${t.username}</strong>
          <span class="time">${relativeTime}</span>
        </div>
        ${favicon ? `<img src="${favicon}" class="favicon">` : ""}
      </div>

      <div class="tweet-text">
        ${t.translated_text || t.original_text}
      </div>

      ${mediaHTML}

      <div class="tweet-actions">
        ${tweetLink ? `
          <button onclick="openModal('${tweetLink}')">Open</button>
          <button onclick="copyLink('${tweetLink}')">Copy</button>
          <button onclick="shareLink('${tweetLink}')">Share</button>
        ` : ""}

        <button onclick="togglePin('${t.username}')">
          ${pinnedUsers.includes(t.username) ? "Unpin" : "Pin"}
        </button>
      </div>
    `;

    container.appendChild(div);
  });
}

function timeAgo(dateString) {
  const now = new Date();
  const past = new Date(dateString);
  const diff = Math.floor((now - past) / 1000);

  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function togglePin(user) {
  if (pinnedUsers.includes(user)) {
    pinnedUsers = pinnedUsers.filter(u => u !== user);
  } else {
    pinnedUsers.push(user);
  }
  localStorage.setItem("pinnedUsers", JSON.stringify(pinnedUsers));
  renderTweets();
}

function toggleTheme() {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  localStorage.setItem("theme", isLight ? "light" : "dark");
}

function openModal(url) {
  document.getElementById("modal").style.display = "flex";
  document.getElementById("modalFrame").src = url;
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
  document.getElementById("modalFrame").src = "";
}

function copyLink(url) {
  navigator.clipboard.writeText(url);
}

function shareLink(url) {
  if (navigator.share) {
    navigator.share({ url });
  } else {
    copyLink(url);
  }
}

// Infinite scroll
window.addEventListener("scroll", () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    currentPage++;
    renderTweets();
  }
});

loadTweets(true);
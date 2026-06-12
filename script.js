const searchEngines = {
  google: {
    name: "Google",
    url: "https://www.google.com/search?q=",
  },

  github: {
    name: "GitHub",
    url: "https://github.com/search?q=",
  },

  reddit: {
    name: "Reddit",
    url: "https://www.reddit.com/search/?q=",
  },

  youtube: {
    name: "YouTube",
    url: "https://www.youtube.com/results?search_query=",
  },

  stackoverflow: {
    name: "StackOverflow",
    url: "https://stackoverflow.com/search?q=",
  },

  npm: {
    name: "NPM",
    url: "https://www.npmjs.com/search?q=",
  },

  brave: {
    name: "Brave",
    url: "https://search.brave.com/search?q=",
  },

  chatgpt: {
    name: "ChatGPT",
    url: "https://chat.openai.com/",
  },

  gemini: {
    name: "Gemini",
    url: "https://gemini.google.com/app?hl=en-IN",
  },
};

const packs = {
  developer: ["google", "github", "stackoverflow", "reddit", "npm"],

  research: ["google", "brave", "reddit", "youtube"],

  ai: ["google", "chatgpt", "gemini", "youtube", "reddit"],
};

let currentPack = "developer";

const enginesDiv = document.getElementById("engines");
const searchInput = document.getElementById("searchInput");
const searchAllBtn = document.getElementById("searchAll");
const HISTORY_KEY = "searchmesh_history";
const FAVORITE_KEY = "searchmesh_favorites";
const STATS_KEY = "searchmesh_stats";

const historyList = document.getElementById("historyList");

const favoriteList = document.getElementById("favoriteList");

const statsList = document.getElementById("statsList");

const saveFavoriteBtn = document.getElementById("saveFavorite");

const themeToggle = document.getElementById("themeToggle");

const modal = document.getElementById("modal");

const confirmModal = document.getElementById("confirmModal");

const cancelModal = document.getElementById("cancelModal");

function renderEngines() {
  enginesDiv.innerHTML = "";

  packs[currentPack].forEach((key) => {
    const engine = searchEngines[key];

    const btn = document.createElement("button");

    btn.className = "engine-btn";

    btn.textContent = engine.name;

    btn.addEventListener("click", () => {
      const query = searchInput.value.trim();

      if (!query) return;

      saveSearch(query);

      incrementStat(key);

      window.open(engine.url + encodeURIComponent(query), "_blank");
    });

    enginesDiv.appendChild(btn);
  });

  updateState();
}

function updateState() {
  const hasQuery = searchInput.value.trim().length > 0;

  document.querySelectorAll(".engine-btn").forEach((btn) => {
    if (hasQuery) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  if (hasQuery) {
    searchAllBtn.classList.add("active");
  } else {
    searchAllBtn.classList.remove("active");
  }
}

searchInput.addEventListener("input", updateState);

document.querySelectorAll(".pack-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".pack-btn")
      .forEach((b) => b.classList.remove("active"));

    btn.classList.add("active");

    currentPack = btn.dataset.pack;

    renderEngines();
  });
});

searchAllBtn.onclick = () => {
  if (!searchInput.value.trim()) return;

  modal.classList.remove("hidden");
};

cancelModal.onclick = () => {
  modal.classList.add("hidden");
};

confirmModal.onclick = () => {
  const query = searchInput.value.trim();

  saveSearch(query);

  packs[currentPack].forEach((key) => {
    incrementStat(key);

    const engine = searchEngines[key];

    window.open(engine.url + encodeURIComponent(query), "_blank");
  });

  modal.classList.add("hidden");
};

function saveSearch(query) {
  let history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

  history = history.filter((item) => item !== query);

  history.unshift(query);

  history = history.slice(0, 10);

  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";

  const history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

  history.forEach((item) => {
    const wrapper = document.createElement("div");

    wrapper.style.display = "inline-flex";
    wrapper.style.alignItems = "center";
    wrapper.style.margin = "5px";

    const btn = document.createElement("button");

    btn.textContent = item;

    btn.onclick = () => {
      searchInput.value = item;
      updateState();
    };

    const deleteBtn = document.createElement("button");

    deleteBtn.className = "delete-btn";

    deleteBtn.textContent = "✕";

    deleteBtn.style.marginLeft = "4px";

    deleteBtn.onclick = () => {
      let history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

      history = history.filter((search) => search !== item);

      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

      renderHistory();
    };

    wrapper.appendChild(btn);
    wrapper.appendChild(deleteBtn);

    historyList.appendChild(wrapper);
  });
}

function saveFavorite() {
  const query = searchInput.value.trim();

  if (!query) return;

  let favorites = JSON.parse(localStorage.getItem(FAVORITE_KEY)) || [];

  if (!favorites.includes(query)) {
    favorites.push(query);
  }

  localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites));

  renderFavorites();
}

function renderFavorites() {
  favoriteList.innerHTML = "";

  const favorites = JSON.parse(localStorage.getItem(FAVORITE_KEY)) || [];

  favorites.forEach((item) => {
    const wrapper = document.createElement("div");

    wrapper.style.display = "inline-flex";
    wrapper.style.alignItems = "center";
    wrapper.style.margin = "5px";

    const btn = document.createElement("button");

    btn.textContent = "⭐ " + item;

    btn.onclick = () => {
      searchInput.value = item;

      updateState();
    };

    const deleteBtn = document.createElement("button");

    deleteBtn.className = "delete-btn";

    deleteBtn.textContent = "✕";

    deleteBtn.style.marginLeft = "4px";

    deleteBtn.onclick = () => {
      let favorites = JSON.parse(localStorage.getItem(FAVORITE_KEY)) || [];

      favorites = favorites.filter((fav) => fav !== item);

      localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites));

      renderFavorites();
    };

    wrapper.appendChild(btn);
    wrapper.appendChild(deleteBtn);

    favoriteList.appendChild(wrapper);
  });
}

function incrementStat(engine) {
  const stats = JSON.parse(localStorage.getItem(STATS_KEY)) || {};

  stats[engine] = (stats[engine] || 0) + 1;

  localStorage.setItem(STATS_KEY, JSON.stringify(stats));

  renderStats();
}

function renderStats() {
  statsList.innerHTML = "";

  const stats = JSON.parse(localStorage.getItem(STATS_KEY)) || {};

  Object.entries(stats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([name, count]) => {
      const div = document.createElement("div");

      div.textContent = `${name}: ${count}`;

      statsList.appendChild(div);
    });
}

saveFavoriteBtn.onclick = saveFavorite;
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "k") {
    e.preventDefault();

    searchInput.focus();
  }
});

themeToggle.onclick = () => {
  document.body.classList.toggle("light-theme");
};

document.getElementById("clearHistory").onclick = () => {
  localStorage.removeItem(HISTORY_KEY);

  renderHistory();
};

document.getElementById("clearFavorites").onclick = () => {
  localStorage.removeItem(FAVORITE_KEY);

  renderFavorites();
};

renderEngines();
renderHistory();
renderFavorites();
renderStats();

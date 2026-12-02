
const API = "https://api.tvmaze.com";

const DEMO_USERNAME = "cine";
const DEMO_PASSWORD = "mora2026";

const loginScreen = document.getElementById("loginScreen");
const app = document.getElementById("app");
const grid = document.getElementById("showsGrid");
const statusMessage = document.getElementById("statusMessage");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const favoriteCount = document.getElementById("favoriteCount");
const resultCount = document.getElementById("resultCount");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const modal = document.getElementById("detailsModal");

let allShows = [];
let visibleShows = [];

let favorites = JSON.parse(
  localStorage.getItem("cinemora_favorites") || "[]"
);

let currentView = "discover";
let currentPage = 0;
let loading = false;
let searchTimer;


/* LOGIN */


document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();

  sessionStorage.setItem("cinemora_logged_in", "yes");

  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  loadShows(true);
});


function enterAppIfLoggedIn() {

  if (sessionStorage.getItem("cinemora_logged_in") === "yes") {

    loginScreen.classList.add("hidden");
    app.classList.remove("hidden");

    loadShows(true);

  }

}


/* LOGOUT */

document.getElementById("logoutBtn").addEventListener("click", () => {

  sessionStorage.removeItem("cinemora_logged_in");

  app.classList.add("hidden");
  loginScreen.classList.remove("hidden");

});


/* NAVIGATION */

document.getElementById("homeBrand").addEventListener("click", (e) => {

  e.preventDefault();

  setView("discover");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

});


document.querySelectorAll(".nav-link").forEach(btn => {

  btn.addEventListener("click", () => {

    setView(btn.dataset.view);

  });

});


/* HERO BUTTONS */

document.getElementById("exploreBtn").addEventListener("click", () => {

  document.getElementById("collection").scrollIntoView({
    behavior: "smooth"
  });

});


document.getElementById("surpriseBtn").addEventListener("click", () => {

  const pool = allShows.filter(
    s => s.image && s.image.medium
  );

  if (pool.length) {

    openDetails(
      pool[Math.floor(Math.random() * pool.length)]
    );

  }

});


/* LOAD MORE */

loadMoreBtn.addEventListener("click", () => {

  loadShows(false);

});


/* SEARCH */

searchInput.addEventListener("input", () => {

  clearTimeout(searchTimer);

  const query = searchInput.value.trim();

  searchTimer = setTimeout(() => {

    if (query) {

      searchShows(query);

    } else {

      renderCurrentView();

    }

  }, 350);

});


/* FILTER */

genreFilter.addEventListener("change", renderCurrentView);


/* MODAL */

document.getElementById("closeModal").addEventListener("click", closeDetails);

modal.addEventListener("click", e => {

  if (e.target.dataset.close) {

    closeDetails();

  }

});


document.addEventListener("keydown", e => {

  if (e.key === "Escape") {

    closeDetails();

  }

});


/* FETCH SHOWS FROM TVMAZE */

async function loadShows(reset) {

  if (loading) return;

  loading = true;

  if (reset) {

    currentPage = 0;
    allShows = [];

  }

  statusMessage.classList.remove("hidden");
  statusMessage.textContent = "Gathering stories for you...";

  loadMoreBtn.classList.add("hidden");

  try {

    const response = await fetch(
      `${API}/shows?page=${currentPage}`
    );

    if (!response.ok) {

      throw new Error("TVmaze is temporarily unavailable.");

    }

    const shows = await response.json();

    if (!Array.isArray(shows) || !shows.length) {

      statusMessage.textContent =
        "You've reached the end of the collection.";

      loading = false;
      return;

    }

    const existing = new Set(
      allShows.map(s => s.id)
    );

    allShows.push(
      ...shows.filter(s => s && !existing.has(s.id))
    );

    currentPage += 1;

    updateGenreOptions();

    renderCurrentView();

    loadMoreBtn.classList.remove("hidden");

  } catch (error) {

    statusMessage.textContent =
      `${error.message} Please refresh and try again.`;

  } finally {

    loading = false;

  }

}


/* SEARCH API */

async function searchShows(query) {

  currentView = "discover";

  document.querySelectorAll(".nav-link").forEach(b => {

    b.classList.toggle(
      "active",
      b.dataset.view === "discover"
    );

  });

  statusMessage.classList.remove("hidden");
  statusMessage.textContent = "Searching TVmaze...";

  grid.innerHTML = "";

  try {

    const response = await fetch(
      `${API}/search/shows?q=${encodeURIComponent(query)}`
    );

    if (!response.ok) {

      throw new Error("Search is unavailable.");

    }

    const results = await response.json();

    visibleShows = results
      .map(item => item.show)
      .filter(Boolean);

    renderCards(visibleShows);

    document.getElementById("sectionTitle").innerHTML =
      `Search results<span>.</span>`;

    document.getElementById("sectionEyebrow").textContent =
      "FIND YOUR NEXT FAVORITE";

    resultCount.textContent =
      `${visibleShows.length} results`;

    statusMessage.classList.toggle(
      "hidden",
      visibleShows.length > 0
    );

    if (!visibleShows.length) {

      statusMessage.textContent =
        "No shows found. Try another title.";

    }

    loadMoreBtn.classList.add("hidden");

  } catch (error) {

    statusMessage.textContent = error.message;

  }

}


/* CHANGE PAGE */

function setView(view) {

  currentView = view;

  searchInput.value = "";
  genreFilter.value = "";

  document.querySelectorAll(".nav-link").forEach(b => {

    b.classList.toggle(
      "active",
      b.dataset.view === view
    );

  });

  renderCurrentView();

}


/* RENDER CURRENT VIEW */

function renderCurrentView() {

  const isFavorites = currentView === "favorites";

  document.getElementById("sectionTitle").innerHTML =
    isFavorites
      ? `Your favorites<span>.</span>`
      : `Popular right now<span>.</span>`;

  document.getElementById("sectionEyebrow").textContent =
    isFavorites
      ? "SAVED FOR LATER"
      : "THE CINEMORA EDIT";

  let list = isFavorites
    ? allShows.filter(s => favorites.includes(s.id))
    : allShows;

  const genre = genreFilter.value;

  if (genre) {

    list = list.filter(
      s => (s.genres || []).includes(genre)
    );

  }

  visibleShows = list;

  renderCards(list);

  resultCount.textContent =
    `${list.length} ${list.length === 1 ? "title" : "titles"}`;

  statusMessage.classList.toggle(
    "hidden",
    list.length > 0
  );

  if (!list.length) {

    statusMessage.textContent = isFavorites
      ? "No favorites yet. Tap the heart on a title to save it here."
      : "No titles match this filter.";

  }

  loadMoreBtn.classList.toggle(
    "hidden",
    isFavorites || allShows.length === 0
  );

}


/* GENRE OPTIONS */

function updateGenreOptions() {

  const selected = genreFilter.value;

  const genres = [
    ...new Set(
      allShows.flatMap(s => s.genres || [])
    )
  ].sort();

  genreFilter.innerHTML =
    '<option value="">All genres</option>' +
    genres.map(g =>
      `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`
    ).join("");

  genreFilter.value = selected;

}


/* SHOW CARDS */

function renderCards(shows) {

  grid.innerHTML = "";

  statusMessage.classList.toggle(
    "hidden",
    shows.length > 0
  );

  shows.forEach((show, index) => {

    const card = document.createElement("article");

    card.className = "show-card";

    card.style.animationDelay =
      `${Math.min(index % 15, 10) * 25}ms`;

    const image =
      show.image?.medium ||
      show.image?.original ||
      "";

    const rating = show.rating?.average
      ? `★ ${show.rating.average.toFixed(1)}`
      : "NEW";

    const year = show.premiered
      ? show.premiered.slice(0, 4)
      : (show.status || "Series");

    const genre = (show.genres || [])
      .slice(0, 2)
      .join(" · ") || "TV Series";

    card.innerHTML = `

      <div class="poster-wrap">

        ${
          image
            ? `<img src="${escapeAttr(image)}"
                 alt="${escapeAttr(show.name)} poster"
                 loading="lazy">`
            : `<div class="poster-placeholder">
                 ${escapeHtml(show.name?.slice(0,1) || "C")}
               </div>`
        }

        <button
          class="favorite-btn ${
            favorites.includes(show.id) ? "is-favorite" : ""
          }"
          aria-label="Toggle favorite"
          title="Toggle favorite">

          ${favorites.includes(show.id) ? "♥" : "♡"}

        </button>

        <span class="card-rating">
          ${rating}
        </span>

      </div>

      <div class="card-info">

        <h3 class="card-title">
          ${escapeHtml(show.name || "Untitled")}
        </h3>

        <div class="card-meta">

          <span>${escapeHtml(year)}</span>

          <span class="card-genre">
            ${escapeHtml(genre)}
          </span>

        </div>

      </div>

    `;

    card.querySelector(".favorite-btn").addEventListener(
      "click",
      e => {

        e.stopPropagation();

        toggleFavorite(show.id, show);

      }
    );

    card.addEventListener("click", () => {

      openDetails(show);

    });

    grid.appendChild(card);

  });

}


/* FAVORITES */

function toggleFavorite(id, showData) {

  if (
    showData &&
    !allShows.some(item => item.id === id)
  ) {

    allShows.push(showData);

  }

  favorites = favorites.includes(id)
    ? favorites.filter(item => item !== id)
    : [...favorites, id];

  localStorage.setItem(
    "cinemora_favorites",
    JSON.stringify(favorites)
  );

  updateFavoriteCount();

  if (currentView === "favorites") {

    renderCurrentView();

  } else {

    renderCards(visibleShows);

  }

  showToast(
    favorites.includes(id)
      ? "Added to your favorites"
      : "Removed from your favorites"
  );

}


/* FAVORITE COUNTER */

function updateFavoriteCount() {

  favoriteCount.textContent = favorites.length;

}


/* SHOW DETAILS */

function openDetails(show) {

  const image =
    show.image?.original ||
    show.image?.medium ||
    "";

  const summary = show.summary
    ? show.summary
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "No description is available for this title yet.";

  const rating = show.rating?.average
    ? `★ ${show.rating.average}/10`
    : "Not rated";

  document.getElementById("modalContent").innerHTML = `

    <div class="detail-layout">

      ${
        image
          ? `<img class="detail-poster"
               src="${escapeAttr(image)}"
               alt="${escapeAttr(show.name)} poster">`
          : `<div class="detail-poster poster-placeholder">C</div>`
      }

      <div class="detail-copy">

        <p class="eyebrow">
          CINEMORA DISCOVERY
        </p>

        <h2 id="modalTitle">
          ${escapeHtml(show.name || "Untitled")}
        </h2>

        <div class="detail-meta">

          ${rating}
          &nbsp;·&nbsp;
          ${escapeHtml(show.premiered || "Release date unknown")}
          &nbsp;·&nbsp;
          ${escapeHtml(show.type || "Series")}

        </div>

        <p class="detail-summary">
          ${escapeHtml(summary)}
        </p>

        <div class="detail-tags">

          ${(show.genres || []).map(g =>
            `<span>${escapeHtml(g)}</span>`
          ).join("")}

        </div>

        <button class="primary-btn" id="modalFavorite">

          ${
            favorites.includes(show.id)
              ? "♥ Saved to favorites"
              : "♡ Add to favorites"
          }

          <span>+</span>

        </button>

        ${
          show.url
            ? `<br>
               <a class="detail-link"
                  href="${escapeAttr(show.url)}"
                  target="_blank"
                  rel="noreferrer">
                  View on TVmaze ↗
               </a>`
            : ""
        }

      </div>

    </div>

  `;

  document.getElementById("modalFavorite").addEventListener(
    "click",
    () => {

      toggleFavorite(show.id, show);

      document.getElementById("modalFavorite").innerHTML =
        `${
          favorites.includes(show.id)
            ? "♥ Saved to favorites"
            : "♡ Add to favorites"
        } <span>+</span>`;

    }
  );

  modal.classList.remove("hidden");

  document.body.style.overflow = "hidden";

}


/* CLOSE MODAL */

function closeDetails() {

  modal.classList.add("hidden");

  document.body.style.overflow = "";

}


/* TOAST MESSAGE */

let toastTimer;

function showToast(message) {

  const toast = document.getElementById("toast");

  toast.textContent = message;

  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {

    toast.classList.remove("show");

  }, 1900);

}


/* SECURITY HELPERS */

function escapeHtml(value) {

  return String(value ?? "").replace(
    /[&<>"']/g,

    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char])

  );

}

function escapeAttr(value) {

  return escapeHtml(value);

}


/* INITIALIZE */

updateFavoriteCount();

enterAppIfLoggedIn();

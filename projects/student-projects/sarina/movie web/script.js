const apiKey = "9eb04fb6bdb02ab573f0400f4c5a6ab6";

const movieGrid = document.querySelector("#movie-grid");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resultsTitle = document.querySelector("#results-title");
const message = document.querySelector("#message");
const loadMoreButton = document.querySelector("#load-more");
const surpriseButton = document.querySelector("#surprise");
const modal = document.querySelector("#movie-modal");
const modalBackdrop = document.querySelector("#modal-backdrop");
const modalClose = document.querySelector("#modal-close");
const modalPoster = document.querySelector("#modal-poster");
const modalTitle = document.querySelector("#modal-title");
const modalMeta = document.querySelector("#modal-meta");
const modalOverview = document.querySelector("#modal-overview");
const modalTrailer = document.querySelector("#modal-trailer");

let page = 1;
let currentSearch = "";
let category = "popular"; // popular, top_rated, upcoming or favorites
let movies = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let timer;

const titles = {
  popular: "Popular movies",
  top_rated: "Top rated movies",
  upcoming: "Coming soon",
  favorites: "My list"
};

//  check if its in my list?
function isFavorite(movie) {
  return favorites.some(function (f) {
    return f.id === movie.id;
  });
}

// Add or remove a movie from my list
function toggleFavorite(movie) {
  if (isFavorite(movie)) {
    favorites = favorites.filter(function (f) {
      return f.id !== movie.id;
    });
  } else {
    favorites.push(movie);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

// Show movie cards
function showMovies(list) {
  movieGrid.innerHTML = "";

  if (list.length === 0) {
    message.textContent = category === "favorites"
      ? "Nothing here yet. Tap ♥ on any movie to save it."
      : "No movies found. Try another title.";
    return;
  }

  message.textContent = "";

  list.forEach(function (movie) {
    if (!movie.poster_path) {
      return;
    }

    const card = document.createElement("article");
    card.className = "movie-card";

    card.innerHTML = `
      <div class="poster-wrap">
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title} poster">
        <span class="rating">★ ${movie.vote_average.toFixed(1)}</span>
        <button class="heart ${isFavorite(movie) ? "on" : ""}" aria-label="Add to my list">♥</button>
      </div>
      <h3 class="movie-title">${movie.title}</h3>
      <p class="movie-year">${movie.release_date ? movie.release_date.slice(0, 4) : "Year unknown"}</p>
    `;

    card.addEventListener("click", function () {
      showDetails(movie);
    });

    const heart = card.querySelector(".heart");
    heart.addEventListener("click", function (event) {
      event.stopPropagation(); // don't open the details window

      toggleFavorite(movie);
      if (category === "favorites") {
        getMovies();
      } else {
        heart.classList.toggle("on");
      }
    });

    movieGrid.appendChild(card);
  });
}

// Get movies from API (or from my list)
async function getMovies() {
  if (category === "favorites") {
    movies = favorites.filter(function (f) {
      return f.title.toLowerCase().includes(currentSearch.toLowerCase());
    });
    showMovies(movies);
    resultsTitle.textContent = titles.favorites;
    loadMoreButton.hidden = true;
    return;
  }

  message.textContent = "Loading movies...";

  let url = "https://api.themoviedb.org/3/movie/" + category + "?api_key=" + apiKey + "&page=" + page;

  if (currentSearch !== "") {
    url = "https://api.themoviedb.org/3/search/movie?api_key=" + apiKey +
      "&query=" + encodeURIComponent(currentSearch) + "&page=" + page;
  }

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (page === 1) {
      movies = data.results;
    } else {
      movies = movies.concat(data.results);
    }

    showMovies(movies);

    resultsTitle.textContent = currentSearch ? "Search results" : titles[category];
    loadMoreButton.hidden = data.results.length === 0;
  } catch (error) {
    message.textContent = "Could not load movies. Check your internet and API key.";
  }
}

// Show movie details
async function showDetails(movie) {
  modal.classList.add("open");

  modalPoster.src = "https://image.tmdb.org/t/p/w500" + movie.poster_path;
  modalTitle.textContent = movie.title;
  modalMeta.textContent = movie.release_date + " · ★ " + movie.vote_average.toFixed(1) + "/10";
  modalOverview.textContent = movie.overview || "No description available.";
  modalTrailer.hidden = true;

  try {
    const response = await fetch(
      "https://api.themoviedb.org/3/movie/" + movie.id + "/videos?api_key=" + apiKey
    );
    const data = await response.json();

    const trailer = data.results.find(function (video) {
      return video.site === "YouTube" && video.type === "Trailer";
    });

    if (trailer) {
      modalTrailer.href = "https://www.youtube.com/watch?v=" + trailer.key;
      modalTrailer.hidden = false;
    }
  } catch (error) {
    modalTrailer.hidden = true;
  }
}

// Close movie details
function closeModal() {
  modal.classList.remove("open");
}

// Search
function search() {
  currentSearch = searchInput.value.trim();
  page = 1;
  getMovies();
}

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearTimeout(timer);
  search();
});

// Search while typing (waits half a second after you stop)
searchInput.addEventListener("input", function () {
  clearTimeout(timer);
  timer = setTimeout(search, 500);
});

// Tabs: Popular, Top rated, Coming soon, My list
document.querySelectorAll(".tab[data-type]").forEach(function (tab) {
  tab.addEventListener("click", function () {
    document.querySelector(".tab.active").classList.remove("active");
    tab.classList.add("active");

    category = tab.dataset.type;
    currentSearch = "";
    searchInput.value = "";
    page = 1;
    getMovies();
  });
});

// Surprise me: open a random movie from the list on screen
surpriseButton.addEventListener("click", function () {
  const list = movies.filter(function (m) {
    return m.poster_path;
  });

  if (list.length > 0) {
    showDetails(list[Math.floor(Math.random() * list.length)]);
  }
});

// Load more
loadMoreButton.addEventListener("click", function () {
  page = page + 1;
  getMovies();
});

// Close modal (button, background or Escape key)
modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", closeModal);
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeModal();
  }
});

// Start
getMovies();

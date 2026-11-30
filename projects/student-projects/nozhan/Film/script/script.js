let apiKey = "13eabd10904a8f65b567be1c93b1a7a7";

let imageBase = "https://image.tmdb.org/t/p/";
let posterSize = "w500";
let backdropSize = "w1280";
let movieGenres = [];
let heroMovies = [];
let selectedHero = 0;
let currentMovie = null;
let activeMovieId = null;
let activeMovieType = "movie";
let allMovies = [];

async function getData(url) {
    let response = await fetch(url);

    if (!response.ok) {
        throw new Error("TMDB request failed");
    }

    let data = await response.json();
    return data;
}

function prepareMovie(item) {
    let title = item.title || item.name || "Untitled";
    let date = item.release_date || item.first_air_date || "";
    let year = date ? date.substring(0, 4) : "Unknown";

    let poster = item.poster_path
        ? imageBase + posterSize + item.poster_path
        : "https://placehold.co/500x750/180d18/ffffff?text=No+Poster";

    let backdrop = item.backdrop_path
        ? imageBase + backdropSize + item.backdrop_path
        : poster;

    return {
        id: item.id,
        title: title,
        year: year,
        rating: item.vote_average ? item.vote_average.toFixed(1) : "N/A",
        description: item.overview || "No description is available for this title.",
        poster: poster,
        backdrop: backdrop,
        genreIds: item.genre_ids || [],
        type: item.media_type || "movie"
    };
}

function createMovieCard(movie, tall) {
    let image = movie.poster || movie.backdrop;
    let cardClass = tall ? "movie-card tall-card" : "movie-card";

    return `
        <article class="${cardClass}" onclick="openMovieDetails(${movie.id}, '${movie.type}')">
            <img src="${image}" alt="${movie.title}" loading="lazy">
            <button class="card-play" aria-label="Open details">▶</button>

            <div class="movie-info">
                <div class="movie-name">${movie.title}</div>
                <div class="movie-details">
                    ${movie.year}
                    &nbsp; · &nbsp;
                    <span class="card-rating">★ ${movie.rating}</span>
                </div>
            </div>
        </article>
    `;
}


function showMovies(rowId, movieList, tall) {
    let row = document.getElementById(rowId);

    if (!movieList || movieList.length === 0) {
        row.innerHTML = '<div class="message">No titles found.</div>';
        return;
    }

    row.innerHTML = movieList.map(function(movie) {
        return createMovieCard(movie, tall);
    }).join("");
}
async function loadHomePage() {
    if (apiKey === "PASTE_YOUR_TMDB_API_KEY_HERE") {
        showApiMessage();
        return;
    }

    try {
        let trendingData = await getData(
            "https://api.themoviedb.org/3/trending/movie/week?api_key=" + apiKey
        );

        let popularData = await getData(
            "https://api.themoviedb.org/3/movie/popular?api_key=" + apiKey
        );

        let topData = await getData(
            "https://api.themoviedb.org/3/movie/top_rated?api_key=" + apiKey
        );

        let upcomingData = await getData(
            "https://api.themoviedb.org/3/movie/upcoming?api_key=" + apiKey
        );

        let showsData = await getData(
            "https://api.themoviedb.org/3/tv/popular?api_key=" + apiKey
        );

        let genreData = await getData(
            "https://api.themoviedb.org/3/genre/movie/list?api_key=" + apiKey
        );

        let trendingMovies = trendingData.results.map(prepareMovie);
        let popularMovies = popularData.results.map(prepareMovie);
        let topMovies = topData.results.map(prepareMovie);
        let upcomingMovies = upcomingData.results.map(prepareMovie);
        let popularShows = showsData.results.map(function(item) {
            item.media_type = "tv";
            return prepareMovie(item);
        });

        allMovies = trendingMovies.concat(popularMovies, topMovies, upcomingMovies);
        movieGenres = genreData.genres;

        showMovies("continueRow", popularMovies.slice(0, 6), false);
        showMovies("showsRow", popularShows, false);
        showMovies("originalRow", popularMovies, true);
        showMovies("trendingRow", trendingMovies, false);
        showMovies("topRow", topMovies, true);
        showMovies("upcomingRow", upcomingMovies, true);

        loadGenres();
        loadHero(trendingMovies);
        loadFeature(popularMovies[0]);

    } catch (error) {
        console.log(error);
        showConnectionError();
    }
}

function loadHero(movieList) {
    heroMovies = movieList.slice(0, 5);

    if (heroMovies.length === 0) {
        return;
    }

    selectedHero = 0;
    showHero();
    createHeroDots();

    setInterval(function() {
        selectedHero++;

        if (selectedHero >= heroMovies.length) {
            selectedHero = 0;
        }

        showHero();
        createHeroDots();
    }, 6500);
}

function showHero() {
    let movie = heroMovies[selectedHero];

    document.getElementById("heroBackground").style.backgroundImage =
        "url('" + movie.backdrop + "')";

    document.getElementById("heroTitle").textContent = movie.title;
    document.getElementById("heroRating").textContent = "★ " + movie.rating;
    document.getElementById("heroYear").textContent = movie.year;
    document.getElementById("heroDescription").textContent = movie.description;

    document.getElementById("heroGenre").textContent =
        movie.type === "tv" ? "TV Show" : "Movie";

    currentMovie = movie;
}

function createHeroDots() {
    let dots = "";

    heroMovies.forEach(function(movie, index) {
        let activeClass = index === selectedHero ? "active" : "";

        dots += `<span class="dot ${activeClass}" onclick="changeHero(${index})"></span>`;
    });

    document.getElementById("heroDots").innerHTML = dots;
}


function changeHero(index) {
    selectedHero = index;
    showHero();
    createHeroDots();
}


function openHeroDetails() {
    if (currentMovie) {
        openMovieDetails(currentMovie.id, currentMovie.type);
    }
}

async function loadGenres() {
    let row = document.getElementById("genreRow");

    let genreImages = [
        "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600",
        "https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=600",
        "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600",
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600",
        "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600",
        "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600"
    ];

    row.innerHTML = movieGenres.map(function(genre, index) {
        let image = genreImages[index % genreImages.length];

        return `
            <div class="genre-card"
                 style="background-image:url('${image}')"
                 onclick="filterGenre(${genre.id})">
                <span>${genre.name}</span>
            </div>
        `;
    }).join("");
}


async function filterGenre(genreId) {
    try {
        let data = await getData(
            "https://api.themoviedb.org/3/discover/movie?api_key=" +
            apiKey + "&with_genres=" + genreId
        );

        let results = data.results.map(prepareMovie);

        document.getElementById("originalRow").innerHTML =
            results.map(function(movie) {
                return createMovieCard(movie, true);
            }).join("");
        const selectedGenre = movieGenres.find(function(genre) { return genre.id === genreId; });
        document.querySelector("#movies .section-title").textContent = selectedGenre ? selectedGenre.name + " Movies" : "Filtered Movies";

        document.getElementById("movies").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.log(error);
    }
}
function loadFeature(movie) {
    if (!movie) {
        return;
    }

    document.getElementById("featureBanner").style.backgroundImage =
        "url('" + movie.backdrop + "')";

    document.getElementById("featureTitle").textContent = movie.title;
    document.getElementById("featureDescription").textContent = movie.description;
    currentFeature = movie;
}

let currentFeature = null;

function openFeatureDetails() {
    if (currentFeature) {
        openMovieDetails(currentFeature.id, currentFeature.type);
    }
}

async function openMovieDetails(movieId, type) {
    try {
        let category = type === "tv" ? "tv" : "movie";

        let movie = await getData(
            "https://api.themoviedb.org/3/" + category + "/" +
            movieId + "?api_key=" + apiKey
        );

        let details = prepareMovie(movie);
        activeMovieId = movieId;
        activeMovieType = category;
        document.getElementById("trailerWrap").hidden = true;
        document.getElementById("trailerFrame").src = "";
        document.getElementById("trailerMessage").textContent = "";
        let genres = movie.genres.map(function(genre) {
            return genre.name;
        }).join(" · ");

        document.getElementById("modalBackdrop").style.backgroundImage =
            "url('" + details.backdrop + "')";

        document.getElementById("modalTitle").textContent = details.title;
        document.getElementById("modalRating").textContent = "★ " + details.rating;
        document.getElementById("modalYear").textContent = details.year;
        document.getElementById("modalGenre").textContent = genres || "Movie";
        document.getElementById("modalDescription").textContent = details.description;

        document.getElementById("movieModal").classList.add("open");

    } catch (error) {
        console.log(error);
        alert("Could not load movie details.");
    }
}


function closeModal() {
    document.getElementById("movieModal").classList.remove("open");
}


function closeModalOutside(event) {
    if (event.target.id === "movieModal") {
        closeModal();
    }
}

async function searchMovies(value) {
    if (value.trim() === "") {
        return;
    }

    try {
        let data = await getData(
            "https://api.themoviedb.org/3/search/multi?api_key=" +
            apiKey + "&query=" + encodeURIComponent(value)
        );

        let results = data.results.filter(function(item) {
            return item.media_type === "movie" || item.media_type === "tv";
        });

        let movies = results.map(prepareMovie);

        document.getElementById("originalRow").innerHTML =
            movies.map(function(movie) {
                return createMovieCard(movie, true);
            }).join("");

        document.getElementById("movies").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.log(error);
    }
}


let searchTimer;

document.getElementById("searchInput").addEventListener("input", function(event) {
    clearTimeout(searchTimer);

    let value = event.target.value;

    searchTimer = setTimeout(function() {
        if (value.trim() !== "") {
            searchMovies(value);
        }
    }, 500);
});


document.getElementById("clearSearch").addEventListener("click", function() {
    document.getElementById("searchInput").value = "";
    showMovies("originalRow", allMovies.slice(0, 20), true);
});

async function playTrailer() {
const title = document.getElementById("modalTitle").textContent;

const youtubeSearch =
    "https://www.youtube.com/results?search_query=+" +
    encodeURIComponent(title + " official trailer");

window.open(youtubeSearch, "_blank");

}

document.querySelectorAll(".nav a").forEach(function(link) {
    link.addEventListener("click", function() {
        document.getElementById("nav").classList.remove("show");
    });
});
let loginScreen = document.getElementById("loginScreen");
let loginForm = document.getElementById("loginForm");
let loginButton = document.getElementById("headerLoginButton");

function updateLogin() {
    let loggedIn = sessionStorage.getItem("flickstreamLoggedIn") === "yes";

    loginButton.textContent = loggedIn ? "LOG OUT" : "LOGIN";

    loginScreen.classList.toggle("hidden", loggedIn);
}

function openLogin() {
    let loggedIn = sessionStorage.getItem("flickstreamLoggedIn") === "yes";

    if (loggedIn) {
        sessionStorage.removeItem("flickstreamLoggedIn");
        updateLogin();
    } else {
        loginScreen.classList.remove("hidden");
    }
}

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    sessionStorage.setItem("flickstreamLoggedIn", "yes");

    updateLogin();
});

updateLogin();
loadHomePage();
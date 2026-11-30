const API_KEY = "4c4506ebae6ebca7c50f670a75643ecc";

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

const movieList = document.getElementById("movieList");
const searchInput = document.getElementById("searchInput");

// دریافت فیلم‌ها
async function getMovies(url) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API Error");
        }

        const data = await response.json();

        showMovies(data.results);

    } catch (error) {
        movieList.innerHTML = "<p>Could not load movies!</p>";
        console.log(error);
    }
}

// نمایش فیلم‌ها
 function showMovies(movies) {
    movieList.innerHTML = "";

    movies.forEach(movie => {

        const card = document.createElement("div");
        card.className = "movie-card";

       card.innerHTML =` <img src="${movie.poster_path ? IMAGE_URL + movie.poster_path : ""}" alt="${movie.title}">

    <h3>${movie.title}</h3>

    <p>⭐ ${movie.vote_average.toFixed(1)}</p>

    <button class="favorite-btn" data-id="${movie.id}">
        ❤️ Favorite
    </button>
;`

        movieList.appendChild(card);
    });
}
   

// دریافت فیلم‌های محبوب
getMovies(`${BASE_URL}/movie/popular?api_key=${API_KEY}`);


// جست‌وجوی فیلم
searchInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        const query = searchInput.value.trim();

        getMovies(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
    }
});

async function getFeaturedMovie() {

    const response = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}`);

    const data = await response.json();

    const movie = data.results[0];

    document.getElementById("hero").style.backgroundImage =
        `url(${IMAGE_URL.replace("w500", "original") + movie.backdrop_path})`;

    document.getElementById("heroTitle").textContent = movie.title;

    document.getElementById("heroGenre").textContent =
        `⭐ ${movie.vote_average.toFixed(1)} | FEATURED MOVIE`;

    document.getElementById("heroDescription").textContent =
        movie.overview;

    document.getElementById("heroInfo").textContent =
        movie.release_date;
}

getFeaturedMovie();

document.getElementById("exploreBtn").addEventListener("click", function() {
    document.getElementById("movieList").scrollIntoView({
        behavior: "smooth"
    });
});
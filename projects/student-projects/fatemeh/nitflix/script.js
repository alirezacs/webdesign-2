
const API = "https://api.tvmaze.com";
const noImage = "https://placehold.co/210x295/222/fff?text=No+Image";

// ---------- Go To Login ----------

function goToLogin(inputId) {
    const email = document.getElementById(inputId).value.trim();

    if (email === "") {
        alert("Please enter your email.");
        return;
    }

    window.location.href = "login.html?email=" + encodeURIComponent(email);
}

// ---------- FAQ ----------


const faqBox = document.getElementById("faq");

faqBox.addEventListener("click", function (e) {

    const button = e.target.closest(".faq-q");

    if (!button) return;

    const div = button.parentElement;

    div.classList.toggle("open");

    const span = button.querySelector("span");

    span.textContent = div.classList.contains("open") ? "×" : "+";

});


// ---------- Cards ----------

function getImage(show) {
    return show.image ? show.image.medium : noImage;
}

function showModal(show) {
    const summary = show.summary ? show.summary : "No description.";
    const rating = show.rating && show.rating.average ? show.rating.average : "N/A";

    document.getElementById("modalBox").innerHTML =
        '<img src="' + getImage(show) + '">' +
        '<div><h2>' + show.name + '</h2>' +
        '<p>⭐ ' + rating + ' | ' + (show.premiered || "") + '</p>' +
        '<p>' + (show.genres || []).join(", ") + '</p>' + summary +
        '<br><button class="btn" id="closeBtn">Close</button></div>';

    document.getElementById("modal").classList.add("show");

    document.getElementById("closeBtn").addEventListener("click", closeModal);
}

function closeModal() {
    document.getElementById("modal").classList.remove("show");
}

document.getElementById("modal").addEventListener("click", function (e) {
    if (e.target.id === "modal") closeModal();
});

// ---------- Trending (Swiper) ----------

async function loadTrending() {
    try {
        const res = await fetch(API + "/shows?page=1");
        const shows = await res.json();

        const top = shows
            .filter(function (s) {
                return s.rating && s.rating.average && s.image;
            })
            .sort(function (a, b) {
                return b.rating.average - a.rating.average;
            })
            .slice(0, 10);

        const wrapper = document.getElementById("trending");

        top.forEach(function (show, i) {
            const slide = document.createElement("div");
            slide.className = "swiper-slide";

            slide.innerHTML =
                '<div class="card"><img src="' + getImage(show) +
                '" alt="' + show.name + '">' +
                '<span class="rank">' + (i + 1) +
                '</span><div class="name">' + show.name +
                '</div></div>';

            slide.addEventListener("click", function () {
                showModal(show);
            });

            wrapper.appendChild(slide);
        });

        new Swiper(".swiper", {
            slidesPerView: 5,
            spaceBetween: 16,
            slidesPerGroup: 1,
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev"
            }
        });

    } catch (error) {
        console.log("Could not load trending shows:", error);
    }
}

// ---------- Search ----------

async function searchShows() {
    const text = document.getElementById("searchInput").value.trim();

    if (text === "") return;

    try {
        const res = await fetch(API + "/search/shows?q=" + encodeURIComponent(text));
        const data = await res.json();

        const grid = document.getElementById("resultsGrid");
        grid.innerHTML = "";

        document.getElementById("results").style.display = "block";

        document.getElementById("resultsTitle").textContent =
            'Results for "' + text + '"';

        if (data.length === 0) {
            grid.textContent = "No shows found.";
            return;
        }

        data.forEach(function (item) {
            const show = item.show;
            const card = document.createElement("div");

            card.className = "card";

            card.innerHTML =
                '<img src="' + getImage(show) +
                '" alt="' + show.name + '">' +
                '<div class="name">' + show.name + '</div>';

            card.addEventListener("click", function () {
                showModal(show);
            });

            grid.appendChild(card);
        });

        document.getElementById("results").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.log("Search error:", error);
        document.getElementById("resultsGrid").textContent =
            "Could not load shows. Please try again.";
        document.getElementById("results").style.display = "block";
    }
}

document.getElementById("searchBtn").addEventListener("click", searchShows);

document.getElementById("searchInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") searchShows();
});

loadTrending();


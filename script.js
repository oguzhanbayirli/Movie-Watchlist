const apiKey = "792d580f";
const searchBtn = document.getElementById("searchButton");
const movieList = document.getElementById("movieList");
const searchInput = document.getElementById("searchInput");
const watchlistDiv = document.getElementById("watchlist");

function loadWatchlist() {
  if (!watchlistDiv) return;
  const watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
  if (watchlist.length === 0) {
    watchlistDiv.innerHTML = `
      <h3 id="emptyWatchlist">Your watchlist is looking a little empty...</h3>
      <h4 id="addMovies">Let's add some movies!</h4>
    `;
    return;
  }

  watchlistDiv.innerHTML = watchlist
    .map(
      (movie, index) => `
    <div class="movie-card">
      <img src="${movie.poster}" alt="${movie.title}" onerror="this.src='poster-placeholder.jpg'" />
      <div class="movie-details">
        <div class="movie-info">
          <h2>${movie.title}</h2>
          <p>⭐ ${movie.rating}</p>
        </div>
        <div class="movie-info" id="movie-info">
          <p>${movie.runtime}</p>
          <p>${movie.genre}</p>
          <p class="remove" onclick="removeFromWatchlist(${index})">Remove</p>
        </div>
        <p id="movie-plot">${movie.plot}</p>
      </div>
    </div>
  `,
    )
    .join("");
}

function removeFromWatchlist(index) {
  let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
  watchlist.splice(index, 1);
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  loadWatchlist();
}

document.addEventListener("DOMContentLoaded", loadWatchlist);

function addToWatchlist(element) {
  const movieCard = element.closest(".movie-card");
  if (!movieCard) return;

  const title = movieCard.querySelector("h2").textContent;
  const rating = movieCard
    .querySelector("h2")
    .nextElementSibling.textContent.replace("⭐ ", "");
  const poster = movieCard.querySelector("img").src;
  const runtime = movieCard.querySelector("#movie-info p").textContent;
  const genre = movieCard.querySelectorAll("#movie-info p")[1].textContent;
  const plot = movieCard.querySelector("#movie-plot").textContent;

  const movie = { title, rating, poster, runtime, genre, plot };
  let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];

  if (watchlist.some((m) => m.title === movie.title)) {
    element.textContent = "Already added ✓";
    return;
  }

  watchlist.push(movie);
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  element.textContent = "Added ✓";
}

if (searchBtn) {
  searchBtn.addEventListener("click", async () => {
    const response = await fetch(
      `https://www.omdbapi.com/?s=${searchInput.value}&apikey=792d580f`,
    );
    const movieData = await response.json();
    if (movieData.Response === "False") {
      movieList.innerHTML = `<p>Unable to find what you’re looking for. Please try another search.</p>`;
      return;
    }
    const movieDetails = await Promise.all(
      movieData.Search.map((movie) =>
        fetch(
          `https://www.omdbapi.com/?i=${movie.imdbID}&apikey=792d580f`,
        ).then((r) => r.json()),
      ),
    );
    movieList.innerHTML = movieDetails
      .map(
        (movie) => `
    <div class="movie-card">
        <img src="${movie.Poster && movie.Poster !== "N/A" ? movie.Poster : "poster-placeholder.jpg"}" alt="${movie.Title}" onerror="this.src='poster-placeholder.jpg'" />
        <div class="movie-details">
            <div class="movie-info">
                <h2>${movie.Title}</h2>
                <p>⭐ ${movie.imdbRating}</p>
            </div>
            <div class="movie-info" id="movie-info">
                <p>${movie.Runtime}</p>
                <p>${movie.Genre}</p>
                <p class="add" onclick="addToWatchlist(this)">Watchlist</p>
            </div>
            <p id="movie-plot">${movie.Plot}</p>
        </div>
    </div>
  `,
      )
      .join("");
  });
}

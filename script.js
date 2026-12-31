const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const songList = document.getElementById("songList");
const message = document.getElementById("message");

const audioPlayer = document.getElementById("audioPlayer");
const playerImage = document.getElementById("playerImage");
const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const playerStatus = document.getElementById("playerStatus");

// Search songs
async function searchSongs() {
  const searchText = searchInput.value.trim();

  if (searchText === "") {
    message.textContent = "Please enter a song or singer name.";
    return;
  }

  message.textContent = "Searching songs...";
  songList.innerHTML = "";
  searchButton.disabled = true;

  try {
    const apiURL =
      "https://itunes.apple.com/search?term=" +
      encodeURIComponent(searchText) +
      "&media=music&entity=song&limit=30&country=IN";

    const response = await fetch(apiURL);

    if (!response.ok) {
      throw new Error("Search failed");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      message.textContent = "No songs found. Try another name.";
      return;
    }

    message.textContent = data.results.length + " songs found!";

    data.results.forEach(song => {
      createSongCard(song);
    });

  } catch (error) {
    message.textContent =
      "Unable to search. Please check your internet connection.";
  } finally {
    searchButton.disabled = false;
  }
}

// Create song cards
function createSongCard(song) {
  const card = document.createElement("div");
  card.className = "song-card";

  const image = document.createElement("img");
  image.src = song.artworkUrl100
    ? song.artworkUrl100.replace("100x100", "600x600")
    : "https://placehold.co/300x300/292238/ffffff?text=Music";

  image.alt = song.trackName || "Song cover";

  const title = document.createElement("h3");
  title.textContent = song.trackName || "Unknown song";

  const artist = document.createElement("p");
  artist.textContent = song.artistName || "Unknown artist";

  const playButton = document.createElement("button");

  if (song.previewUrl) {
    playButton.textContent = "▶ Play Song";

    playButton.addEventListener("click", event => {
      event.stopPropagation();
      playSong(song);
    });

    card.addEventListener("click", () => {
      playSong(song);
    });

  } else {
    playButton.textContent = "Preview unavailable";
    playButton.disabled = true;
  }

  card.appendChild(image);
  card.appendChild(title);
  card.appendChild(artist);
  card.appendChild(playButton);

  songList.appendChild(card);
}

// Play selected song
function playSong(song) {
  if (!song.previewUrl) {
    playerStatus.textContent = "Preview unavailable";
    return;
  }

  audioPlayer.src = song.previewUrl;

  playerImage.src = song.artworkUrl100
    ? song.artworkUrl100.replace("100x100", "600x600")
    : "https://placehold.co/300x300/292238/ffffff?text=Music";

  playerTitle.textContent = song.trackName;
  playerArtist.textContent = song.artistName;
  playerStatus.textContent = "Loading song...";

  audioPlayer.play()
    .then(() => {
      playerStatus.textContent = "🎵 Playing now";
    })
    .catch(() => {
      playerStatus.textContent = "Tap Play in the player below.";
    });
}

// Player status
audioPlayer.addEventListener("pause", () => {
  if (audioPlayer.src) {
    playerStatus.textContent = "Paused";
  }
});

audioPlayer.addEventListener("playing", () => {
  playerStatus.textContent = "🎵 Playing now";
});

audioPlayer.addEventListener("ended", () => {
  playerStatus.textContent = "Song finished";
});

audioPlayer.addEventListener("error", () => {
  playerStatus.textContent = "Unable to play this preview.";
});

// Search button
searchButton.addEventListener("click", searchSongs);

// Enter key search
searchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    searchSongs();
  }
});

// Show songs when website opens
searchInput.value = "A R Rahman";
searchSongs();
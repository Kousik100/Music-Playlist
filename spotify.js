let currentSong = new Audio();
let songs;
let currentSongIndex = 0;
let currFolder;

function secondsToMinutes(seconds) {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  return `${formattedMinutes}:${formattedSeconds}`;
}

function updateSongListIcons() {
  const currentTrackName = decodeURI(currentSong.src).split("/").pop();

  Array.from(
    document.querySelector(".songlist").getElementsByTagName("li")
  ).forEach((e) => {
    const songNameInList = e
      .querySelector(".info")
      .firstElementChild.innerHTML.trim();

    const playIcon = e.querySelector(".playnow img");
    const playText = e.querySelector(".playnow span");

    if (playIcon) {
      if (songNameInList === currentTrackName) {
        if (currentSong.paused) {
          playIcon.src = "play.svg";
          playText.textContent = "Play Now";
        } else {
          playIcon.src = "pause.svg";
          playText.textContent = "Playing";
        }
      } else {
        playIcon.src = "play.svg";
        playText.textContent= "Play Now";
      }
    }
  });
}

async function getSongs(folder) {
  currFolder = folder;
  let response = await fetch(`${folder}/`);
  let textResponse = await response.text();

  let div = document.createElement("div");
  div.innerHTML = textResponse;

  let songLinks = div.getElementsByTagName("a");
  songs = [];
  for (let i = 0; i < songLinks.length; i++) {
    const link = songLinks[i];
    if (link.href.endsWith(".mp3")) {
      songs.push(link.href.split(`${folder}/`)[1]);
    }
  }

  let songUL = document
    .querySelector(".songlist")
    .getElementsByTagName("ul")[0];
  songUL.innerHTML = "";

  for (const song of songs) {
    songUL.innerHTML =
      songUL.innerHTML +
      `<li> 
      <img class="invert" src="music.svg" alt="" />
      <div class="info">
<div>${song.replace("http://127.0.0.1:5500/songs/", "")}</div>
      <div>Kousik</div>
      </div>
      <div class="playnow">
      <span>Play Now</span>
      <img class="invert" src="play.svg" alt="" />
      </div>
      </li>`;
  }

  Array.from(
    document.querySelector(".songlist").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", () => {
      const clickedTrackName = e
        .querySelector(".info")
        .firstElementChild.innerHTML.trim();
      const currentTrackName = decodeURI(currentSong.src).split("/").pop();

      if (clickedTrackName === currentTrackName && !currentSong.paused) {
        // If yes, pause the song
        currentSong.pause();
        play.src = "play.svg";
      } else {
        playMusic(clickedTrackName);
      }
    });
  });

  return songs;
}

const playMusic = (track, pause = false) => {
  if (track.startsWith("http")) {
    currentSong.src = track;
  } else {
    currentSong.src = `${currFolder}/` + track;
  }

  if (!pause) {
    currentSong.play();
    play.src = "pause.svg";
    currentSongIndex = songs.indexOf(track);
  }

  document.querySelector(".songinfo").innerHTML = decodeURI(track)
    .split("/")
    .pop();
  document.querySelector(".songtime").innerHTML = "00:00";
};
async function displayAlbums() {
  let response = await fetch(`/songs/`);
  let textResponse = await response.text();

  let div = document.createElement("div");
  div.innerHTML = textResponse;
  let anchors = div.getElementsByTagName("a");
  let cardContainer = document.querySelector(".cardContainer");
  let array = Array.from(anchors);
  for (let i = 0; i < array.length; i++) {
    const e = array[i];

    if (e.href.includes("/songs/")) {
      let folder = e.href.split("/").slice(-1)[0];
      let response = await fetch(`/songs/${folder}/info.json`);
      textResponse = await response.json();
      console.log(textResponse);
      cardContainer.innerHTML =
        cardContainer.innerHTML +
        `            <div data-folder="${folder}" class="card">
              <div class="play">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  color="#000000"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="#141B34"
                    stroke-width="1.5"
                  />
                  <path
                    d="M9.5 11.1998V12.8002C9.5 14.3195 9.5 15.0791 9.95576 15.3862C10.4115 15.6932 11.0348 15.3535 12.2815 14.6741L13.7497 13.8738C15.2499 13.0562 16 12.6474 16 12C16 11.3526 15.2499 10.9438 13.7497 10.1262L12.2815 9.32594C11.0348 8.6465 10.4115 8.30678 9.95576 8.61382C9.5 8.92086 9.5 9.6805 9.5 11.1998Z"
                    fill="#141B34"
                  />
                </svg>
              </div>
              <img
                src="/songs/${folder}/cover.jpg"
                alt=""
              />
              <h2>${textResponse.title}</h2>
              <p>${textResponse.description}</p>
            </div>`;
    }
  }

  //Load The PlayList

  Array.from(document.getElementsByClassName("card")).forEach((e) => {
    e.addEventListener("click", async (item) => {
      songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`);
      playMusic(songs[0]);
    });
  });
}

async function main() {
  await getSongs("songs/Bhajan");
  playMusic(songs[0], true);

  // Display All The Albums
  displayAlbums();

  currentSong.addEventListener("play", () => {
    updateSongListIcons();
  });

  currentSong.addEventListener("pause", () => {
    updateSongListIcons();
  });

  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "pause.svg";
    } else {
      currentSong.pause();
      play.src = "play.svg";
    }
  });

  currentSong.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").innerHTML = `${secondsToMinutes(
      currentSong.currentTime
    )}:${secondsToMinutes(currentSong.duration)}`;
    document.querySelector(".circle").style.left =
      (currentSong.currentTime / currentSong.duration) * 100 + "%";
  });

  document.querySelector(".seekbar").addEventListener("click", (e) => {
    let persent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = persent + "%";
    currentSong.currentTime = (currentSong.duration * persent) / 100;
  });

  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-130%";
  });

  // NEXT BUTTON
  next.addEventListener("click", () => {
    if (currentSongIndex + 1 < songs.length) {
      playMusic(songs[currentSongIndex + 1]);
    }
  });

  // PREVIOUS BUTTON
  previous.addEventListener("click", () => {
    if (currentSongIndex - 1 >= 0) {
      playMusic(songs[currentSongIndex - 1]);
    }
  });
  // VOLUME
  document
    .querySelector(".range")
    .getElementsByTagName("input")[0]
    .addEventListener("change", (e) => {
      currentSong.volume = e.target.value / 100;
    });
}

document.querySelector(".volume>img").addEventListener("click", (e) => {
  if (e.target.src.includes("volume.svg")) {
    e.target.src = e.target.src.replace("volume.svg", "mute.svg");
    currentSong.volume = 0;
    document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
  } else {
    e.target.src = e.target.src.replace("mute.svg", "volume.svg");
    currentSong.volume = 1;
    document
      .querySelector(".range")
      .getElementsByTagName("input")[0].value = 10;
  }
});

main();

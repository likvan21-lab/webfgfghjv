let fadeDuration = 0.8; // seconds for fade in/out
const player = document.getElementById("audioPlayer");
const nowPlaying = document.getElementById("nowPlaying");
let fadeInterval; // store interval so we can clear it

// Play a song
function playSong(song, title) {
  // If offline, block play
  if (!navigator.onLine) {
    showNetworkBanner();
    return;
  }

  // If another song is playing, fade it out first
  if (!player.paused && player.src) {
    fadeOutAudio(player, fadeDuration, () => {
      startSong(song, title);
    });
  } else {
    startSong(song, title);
  }
}

// Start a new song with fade-in
function startSong(song, title) {
  player.src = song;
  player.load();
  fadeInAudio(player, fadeDuration);

  nowPlaying.innerText = "Playing: " + title;
  nowPlaying.style.animation = "pulse 1s ease";
}

// Fade-in function
function fadeInAudio(audio, duration) {
  clearInterval(fadeInterval);
  audio.volume = 0;
  audio.play();

  const startTime = Date.now();
  fadeInterval = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000;
    if (elapsed < duration) {
      audio.volume = elapsed / duration;
    } else {
      audio.volume = 1;
      clearInterval(fadeInterval);
      fadeInterval = null;
    }
  }, 50);
}

// Fade-out function
function fadeOutAudio(audio, duration, callback) {
  clearInterval(fadeInterval);
  const startVolume = audio.volume;
  const startTime = Date.now();

  fadeInterval = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000;
    if (elapsed < duration) {
      audio.volume = startVolume * (1 - elapsed / duration);
    } else {
      audio.volume = 0;
      audio.pause();
      clearInterval(fadeInterval);
      fadeInterval = null;
      if (callback) callback();
    }
  }, 50);
}

// Automatically fade out when song ends
player.addEventListener("timeupdate", () => {
  if (
    player.duration - player.currentTime <= fadeDuration &&
    !player.paused &&
    !fadeInterval
  ) {
    fadeOutAudio(player, fadeDuration);
  }
});


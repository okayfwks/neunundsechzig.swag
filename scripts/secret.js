const song = $('#secret-song');
const volumeControl = $('#volume');
const volumeSlider = $('#volume input');
const muteButton = $('#volume button');

function playSong() {
  const playing = song.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function enterSecret() {
  if (!$('#secret-picture img')) {
    const picture = new Image();
    picture.alt = 'secret';
    picture.onload = () => $('#secret-picture').appendChild(picture);
    picture.src = 'secret.png';
  }
  if (!song.getAttribute('src')) song.src = 'secret_song.mp3';
  song.currentTime = 0;
  playSong();
}

function leaveSecret() {
  song.pause();
}

function resumeSong() {
  if (currentScreen === 'secret' && song.paused) playSong();
}

function showVolume() {
  const isSilent = song.muted || song.volume === 0;
  volumeControl.classList.toggle('muted', isSilent);
  muteButton.setAttribute('aria-pressed', String(isSilent));
}

function setVolume(level) {
  level = Math.min(1, Math.max(0, +level || 0));
  song.volume = level;
  volumeSlider.value = level;
  volumeSlider.style.setProperty('--level', level * 100 + '%');
  writeSaved('69vol', level);
  showVolume();
}

function toggleMute() {
  if (song.volume === 0) {
    song.muted = false;
    setVolume(.6);
    return;
  }
  song.muted = !song.muted;
  showVolume();
}

function bindVolume() {
  volumeSlider.addEventListener('input', () => {
    song.muted = false;
    setVolume(volumeSlider.value);
  });
  muteButton.addEventListener('click', toggleMute);
  document.addEventListener('pointerdown', resumeSong);
  document.addEventListener('keydown', resumeSong);

  const saved = readSaved('69vol');
  setVolume(saved === null ? .6 : saved);
}

function buildMusic() {
  $('#tray-title').textContent = music.title;
  $('#track-title').textContent = music.title;
  $('#track-credit').textContent = music.credit;
  if (!music.banner) return;
  $('#screen-music .frame').insertAdjacentHTML('beforebegin', '<img class="music-banner" src="' + escapeHtml(music.banner) + '" alt="">');
}

function loadMusic() {
  const play = $('#play');
  if (play.querySelector('img')) return;
  const cover = new Image();
  cover.alt = '';
  cover.src = 'https://i.ytimg.com/vi/' + music.video + '/hqdefault.jpg';
  play.appendChild(cover);
}

function playMusic() {
  $('#youtube').src = 'https://www.youtube-nocookie.com/embed/' + music.video + '?enablejsapi=1&rel=0&autoplay=1';
  $('#play').hidden = true;
}

function pauseMusic() {
  const player = $('#youtube');
  if (!player.getAttribute('src')) return;
  player.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
}

function bindMusic() {
  $('#play').addEventListener('click', playMusic);
}

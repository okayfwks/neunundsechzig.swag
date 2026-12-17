function bannerHtml(banner, index) {
  const shown = index ? '' : ' class="on"';
  const image = '<img src="' + escapeHtml(banner.image) + '" alt="' + escapeHtml(banner.text) + '">';
  if (!banner.link) return '<div' + shown + '>' + image + '</div>';

  const target = banner.link.startsWith('#') ? '' : ' target="_blank" rel="noopener"';
  return '<a' + shown + ' href="' + escapeHtml(banner.link) + '"' + target + '>' + image + '</a>';
}

function buildBanners() {
  $('#banners').innerHTML = banners.map(bannerHtml).join('');
}

function rotateBanners() {
  const strip = $('#banners');
  if (currentScreen !== 'home' || strip.matches(':hover, :focus-within')) return;

  const slides = [...strip.children];
  const shown = slides.findIndex(slide => slide.classList.contains('on'));
  slides[shown].classList.remove('on');
  slides[(shown + 1) % slides.length].classList.add('on');
}

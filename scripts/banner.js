function linkBanner() {
  if (!bannerLink) return;
  const banner = $('#banners a');
  banner.href = bannerLink;
  banner.target = '_blank';
  banner.rel = 'noopener';
  banner.removeAttribute('data-go');
}

function rotateBanners() {
  const banners = $('#banners');
  if (currentScreen !== 'home' || banners.matches(':hover')) return;

  const slides = [...banners.children];
  const shown = slides.findIndex(slide => slide.classList.contains('on'));
  slides[shown].classList.remove('on');
  slides[(shown + 1) % slides.length].classList.add('on');
}

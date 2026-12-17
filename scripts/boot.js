const bootShortest = 1400;
const bootLongest = 6000;

const pause = length => new Promise(resolve => setTimeout(resolve, length));
const settled = step => step.catch(() => {});

function loadPictures() {
  loadMusic();
  const covers = shop.products.map(product => Object.assign(new Image(), { src: product.image }));
  return Promise.all([...$$('.dashboard img'), ...covers].map(picture => settled(picture.decode())));
}

function lightRing() {
  $('.boot-light:not(.lit)').classList.add('lit');
}

function pressedPast() {
  return new Promise(resolve => {
    addEventListener('pointerdown', resolve, { once: true });
    addEventListener('keydown', resolve, { once: true });
  });
}

function boot(steps) {
  const lights = steps.map(step => settled(step).then(lightRing));
  const ready = Promise.all([...lights, pause(bootShortest)]).then(() => pause(350));
  return Promise.race([ready, pause(bootLongest), pressedPast()]);
}

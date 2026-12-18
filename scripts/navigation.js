const blades = ['home', 'shop', 'music', 'members', 'about'];
const parentOf = { product: 'shop', cart: 'shop', member: 'members', secret: 'home' };
const panelTitles = { home: 'official 69.swag page', secret: '???', cart: 'cart' };
const keyCommands = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'back' };
const commands = {
  up: () => moveFocus(0, -1),
  down: () => moveFocus(0, 1),
  left: () => moveFocus(-1, 0) || turnBlade(-1),
  right: () => moveFocus(1, 0) || turnBlade(1),
  previous: () => turnBlade(-1),
  next: () => turnBlade(1),
  select: choose,
  back: goBack,
  cart: openCart,
  sound: toggleSound,
};

let currentScreen = 'home';
let typedKeys = '';
let resizeTimer = 0;

const bladeOf = screen => parentOf[screen] || screen;

function screenFor(route) {
  if (route.startsWith('m/')) return openMember(route.slice(2)) ? 'member' : 'members';
  if (route.startsWith('p/')) return openProduct(route.slice(2)) ? 'product' : 'shop';
  if (openMember(route)) return 'member';
  if (blades.includes(route) || route === 'cart' || route === 'secret') return route;
  return 'home';
}

function routeOf(screen) {
  if (screen === 'member') return 'm/' + slugOf(openedMember);
  if (screen === 'product') return 'p/' + shownProduct.slug;
  return screen;
}

function openBlade(blade) {
  const open = blades.indexOf(blade);
  document.body.style.setProperty('--open', open);
  $$('.edge').forEach((edge, index) => {
    edge.classList.toggle('open', index === open);
    edge.classList.toggle('passed', index <= open);
    edge.setAttribute('aria-current', String(index === open));
  });
  $$('.panel').forEach((panel, index) => {
    panel.classList.toggle('open', index === open);
    panel.classList.toggle('passed', index < open);
    panel.inert = index !== open;
  });
}

function show(route) {
  const screen = screenFor(route);
  const panel = $('#panel-' + bladeOf(screen));

  if (currentScreen === 'music' && screen !== 'music') pauseMusic();
  if (screen === 'music') loadMusic();
  if (currentScreen === 'secret' && screen !== 'secret') leaveSecret();
  if (screen === 'secret' && currentScreen !== 'secret') enterSecret();
  if (bladeOf(screen) !== bladeOf(currentScreen)) playSound('blade');

  typedKeys = '';
  currentScreen = screen;
  document.body.dataset.screen = screen;
  panel.querySelectorAll('.screen').forEach(section => section.classList.toggle('on', section.id === 'screen-' + screen));
  panel.querySelector('.panel-title').textContent = panelTitles[screen] || bladeOf(screen);
  openBlade(bladeOf(screen));
  (screen === 'home' ? $('#screen-home .menu button') : panel).focus({ preventScroll: true });

  const here = location.hash.slice(1);
  const hash = routeOf(screen);
  if (here !== hash) history[here === route ? 'replaceState' : 'pushState'](null, '', '#' + hash);
  moveCamera(screen);
}

function turnBlade(step) {
  const next = blades[blades.indexOf(bladeOf(currentScreen)) + step];
  if (next) show(next);
}

function goBack() {
  if (currentScreen === 'home') return;
  playSound('back');
  show(parentOf[currentScreen] || 'home');
}

function choose() {
  const focused = document.activeElement;
  if (!focused.matches('a[href], button, input')) return moveFocus(0, 1);
  if (focused.target === '_blank') return location.assign(focused.href);
  focused.click();
}

function openCart() {
  if (bladeOf(currentScreen) !== 'shop' || currentScreen === 'cart') return;
  playSound('open');
  show('cart');
}

function pressKey(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (currentScreen === 'home' && event.key.length === 1) {
    typedKeys = (typedKeys + event.key.toLowerCase()).slice(-secretWord.length);
    if (typedKeys === secretWord) {
      toast('achievement unlocked');
      playSound('unlock');
      return show('secret');
    }
  }

  const command = keyCommands[event.key];
  if (!command || (command !== 'back' && event.target.matches('input'))) return;
  event.preventDefault();
  commands[command]();
}

function followLink(event) {
  const link = event.target.closest('[data-go]');
  if (!link) return;
  if (bladeOf(currentScreen) === link.dataset.go || link.dataset.go.includes('/')) playSound('open');
  show(link.dataset.go);
}

function pressLegend(event) {
  const button = event.target.closest('[data-command]');
  if (button) commands[button.dataset.command]();
}

function hoverMenu(event) {
  const button = event.target.closest('.menu button');
  if (!button || button === document.activeElement) return;
  button.focus({ preventScroll: true });
  playSound('tick');
}

function followHash() {
  const hash = location.hash.slice(1);
  if (hash !== routeOf(currentScreen)) show(hash);
}

function holdBlades() {
  document.body.classList.add('resizing');
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => document.body.classList.remove('resizing'), 150);
}

function bindNavigation() {
  document.addEventListener('click', followLink);
  document.addEventListener('click', pressLegend);
  document.addEventListener('mouseover', hoverMenu);
  document.addEventListener('keydown', pressKey);
  window.addEventListener('hashchange', followHash);
  window.addEventListener('resize', holdBlades);
}

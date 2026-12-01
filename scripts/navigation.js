const backTo = { home: null, shop: 'home', product: 'shop', cart: 'shop', music: 'home', members: 'home', about: 'home', secret: 'home', member: 'members' };
const screenLabels = { home: 'main menu', shop: 'shop', cart: 'cart', music: 'music', members: 'members', about: 'about', secret: '???' };

let currentScreen = 'home';
let typedKeys = '';

function menuButtons() {
  return $$('#screen-' + currentScreen + ' .menu button');
}

function selectButton(button) {
  menuButtons().forEach(candidate => candidate.classList.toggle('selected', candidate === button));
}

function screenFor(route) {
  if (route.startsWith('m/')) return openMember(route.slice(2)) ? 'member' : 'members';
  if (route.startsWith('p/')) return openProduct(route.slice(2)) ? 'product' : 'shop';
  if (openMember(route)) return 'member';
  if (Object.keys(backTo).includes(route)) return route;
  return 'home';
}

function routeOf(screen) {
  if (screen === 'member') return 'm/' + slugOf(openedMember);
  if (screen === 'product') return 'p/' + shownProduct.slug;
  return screen;
}

function show(route) {
  const screen = screenFor(route);

  if (currentScreen === 'music' && screen !== 'music') pauseMusic();
  if (screen === 'music') loadMusic();
  if (currentScreen === 'secret' && screen !== 'secret') leaveSecret();
  if (screen === 'secret' && currentScreen !== 'secret') enterSecret();

  typedKeys = '';
  currentScreen = screen;
  document.body.dataset.screen = screen;
  $$('.screen').forEach(section => section.classList.toggle('on', section.id === 'screen-' + screen));
  if (screenLabels[screen]) $('#location').textContent = screenLabels[screen];

  const buttons = menuButtons();
  if (buttons.length) selectButton(buttons[0]);

  const hash = routeOf(screen);
  if (location.hash.slice(1) !== hash) history.replaceState(null, '', '#' + hash);
  moveCamera(screen);
}

function pressKey(event) {
  if (currentScreen === 'home' && event.key.length === 1) {
    typedKeys = (typedKeys + event.key.toLowerCase()).slice(-secretWord.length);
    if (typedKeys === secretWord) return show('secret');
  }
  if (event.key === 'Escape') {
    if (backTo[currentScreen]) show(backTo[currentScreen]);
    return;
  }

  const buttons = menuButtons();
  if (!buttons.length) return;
  const index = buttons.findIndex(button => button.classList.contains('selected'));

  if (event.key === 'ArrowDown' || event.key === 's') {
    event.preventDefault();
    selectButton(buttons[(index + 1) % buttons.length]);
  }
  if (event.key === 'ArrowUp' || event.key === 'w') {
    event.preventDefault();
    selectButton(buttons[(index - 1 + buttons.length) % buttons.length]);
  }
  if (event.key === 'Enter' && index > -1) {
    event.preventDefault();
    buttons[index].click();
  }
}

function followLink(event) {
  const link = event.target.closest('[data-go]');
  if (link) show(link.dataset.go);
}

function pressKeyButton(event) {
  const button = event.target.closest('[data-key]');
  if (button) document.dispatchEvent(new KeyboardEvent('keydown', { key: button.dataset.key, bubbles: true }));
}

function hoverMenu(event) {
  const button = event.target.closest('.menu button');
  if (button) selectButton(button);
}

function followHash() {
  const hash = location.hash.slice(1);
  if (hash !== routeOf(currentScreen)) show(hash);
}

function bindNavigation() {
  document.addEventListener('click', followLink);
  document.addEventListener('click', pressKeyButton);
  document.addEventListener('mouseover', hoverMenu);
  document.addEventListener('keydown', pressKey);
  window.addEventListener('hashchange', followHash);
}

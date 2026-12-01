const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const escapeHtml = text => String(text).replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';');

function replayAnimation(element, name) {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
}

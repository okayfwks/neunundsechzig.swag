let cart = [];

function isValidLine(line) {
  const product = line && findProduct(line.slug);
  if (!product || !(line.quantity > 0)) return false;
  if (sizesOf(product).indexOf(line.size) < 0) return false;
  return !colorsOf(product).length || colorsOf(product).some(color => color.name === line.color);
}

function loadCart() {
  const saved = readSaved('69cart');
  cart = Array.isArray(saved) ? saved.filter(isValidLine) : [];
}

function saveCart() {
  writeSaved('69cart', cart);
  renderCart();
}

function addToCart(choice) {
  const existing = cart.find(line => line.slug === choice.slug && line.color === choice.color && line.size === choice.size);
  if (existing) existing.quantity = Math.min(99, existing.quantity + choice.quantity);
  else cart.push(choice);
  saveCart();
  replayAnimation($('.cart'), 'bump');
  toast('added to cart', true);
}

function lineHtml(line, index) {
  const product = findProduct(line.slug);
  const variant = [line.color, line.size].filter(Boolean).map(escapeHtml).join(' · ');
  return `<li class="line" data-index="${index}">
    <div class="thumb"></div>
    <div class="line-info">
      <div class="line-name">${escapeHtml(product.name)}</div>
      <div class="line-variant">${variant} · ${formatMoney(product.price)}</div>
    </div>
    <div class="quantity"><button data-step="-1" aria-label="less"></button><span>${line.quantity}</span><button data-step="1" aria-label="more"></button></div>
    <div class="line-price">${formatMoney(product.price * line.quantity)}</div>
    <button class="remove" aria-label="remove"></button>
  </li>`;
}

function renderCart() {
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const total = cart.reduce((sum, line) => sum + findProduct(line.slug).price * line.quantity, 0);

  $('#cart-count').textContent = count;
  $('.cart').classList.toggle('filled', count > 0);
  $('#cart-lines').innerHTML = cart.map(lineHtml).join('');
  $$('#cart-lines .thumb').forEach((thumb, index) => loadImage(thumb, findProduct(cart[index].slug).image));
  $('#subtotal').textContent = formatMoney(total);
  $('#cart-full').style.display = cart.length ? '' : 'none';
  $('#cart-empty').style.display = cart.length ? 'none' : '';

  if (cart.length) $('#checkout').href = checkoutUrl(cart);
  else $('#checkout').removeAttribute('href');
}

function changeLine(event) {
  const row = event.target.closest('.line');
  if (!row) return;

  const index = +row.dataset.index;
  const step = event.target.closest('[data-step]');
  if (step) {
    cart[index].quantity = Math.min(99, Math.max(1, cart[index].quantity + +step.dataset.step));
    saveCart();
    return;
  }
  if (!event.target.closest('.remove')) return;
  cart.splice(index, 1);
  saveCart();
}

function bindCart() {
  loadCart();
  $('#cart-lines').addEventListener('click', changeLine);
  $('#checkout').addEventListener('click', event => allowCheckout(event, cart));
  renderCart();
}

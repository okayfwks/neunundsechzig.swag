let shownProduct = null;
let chosenColor = 0;
let chosenSize = null;
let chosenQuantity = 1;

function fillProduct(product) {
  const sizes = sizesOf(product);
  const colors = colorsOf(product);
  shownProduct = product;
  chosenColor = 0;
  chosenSize = sizes.length === 1 ? sizes[0] : null;
  chosenQuantity = 1;

  const media = $('#product-media');
  media.innerHTML = mediaHtml(product);
  loadImage(media.firstElementChild, product.image);
  $('#product-name').textContent = product.name;
  $('#product-tag').textContent = product.tag || '';
  $('#product-description').textContent = product.description || '';
  $('#product-price').textContent = formatMoney(product.price);
  $('#product-colors').style.display = colors.length ? '' : 'none';
  $('#product-swatches').innerHTML = colors.map((color, index) => `<button data-color="${index}" style="--swatch:${escapeHtml(color.hex)}" aria-label="${escapeHtml(color.name)}"></button>`).join('');
  $('#product-sizes').innerHTML = sizes.map(size => `<button data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`).join('');
  $('#product-details').innerHTML = detailsOf(product).map(detail => `<li>${escapeHtml(detail)}</li>`).join('');
  $('#screen-product').scrollTop = 0;
}

function openProduct(slug) {
  const product = findProduct(slug);
  if (!product) return false;

  if (shownProduct !== product) fillProduct(product);
  showChoice();
  $('#location').textContent = product.name;
  return true;
}

function chosenLine() {
  const color = colorsOf(shownProduct)[chosenColor];
  return { slug: shownProduct.slug, color: color ? color.name : '', size: chosenSize || sizesOf(shownProduct)[0], quantity: chosenQuantity };
}

function showChoice() {
  const color = colorsOf(shownProduct)[chosenColor];
  $('#product-color-name').textContent = color ? color.name : '';
  $$('#product-swatches button').forEach((button, index) => {
    button.classList.toggle('on', index === chosenColor);
    button.setAttribute('aria-pressed', String(index === chosenColor));
  });
  $$('#product-sizes button').forEach(button => {
    const isChosen = button.dataset.size === chosenSize;
    button.classList.toggle('on', isChosen);
    button.setAttribute('aria-pressed', String(isChosen));
  });
  $('#product-count').textContent = chosenQuantity;
  $('#product-add').textContent = chosenSize ? 'add to cart · ' + formatMoney(shownProduct.price * chosenQuantity) : 'select a size';
  $('#product-buy').href = checkoutUrl([chosenLine()]);
}

function askForSize() {
  replayAnimation($('#product-sizes'), 'missing');
  toast('pick a size first');
}

function pickColor(event) {
  const button = event.target.closest('[data-color]');
  if (!button) return;
  chosenColor = +button.dataset.color;
  showChoice();
}

function pickSize(event) {
  const button = event.target.closest('[data-size]');
  if (!button) return;
  chosenSize = button.dataset.size;
  showChoice();
}

function stepQuantity(event) {
  const button = event.target.closest('[data-step]');
  if (!button) return;
  chosenQuantity = Math.min(99, Math.max(1, chosenQuantity + +button.dataset.step));
  showChoice();
}

function addChoice() {
  if (!chosenSize) return askForSize();
  addToCart(chosenLine());
}

function buyChoice(event) {
  if (chosenSize) return allowCheckout(event, [chosenLine()]);
  event.preventDefault();
  askForSize();
}

function bindProduct() {
  $('#product-swatches').addEventListener('click', pickColor);
  $('#product-sizes').addEventListener('click', pickSize);
  $('#product-quantity').addEventListener('click', stepQuantity);
  $('#product-add').addEventListener('click', addChoice);
  $('#product-buy').addEventListener('click', buyChoice);
}

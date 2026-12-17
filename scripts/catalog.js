const findProduct = slug => shop.products.find(product => product.slug === slug);
const sizesOf = product => product.sizes || (presets[product.kind] || {}).sizes || ['one size'];
const detailsOf = product => product.details || (presets[product.kind] || {}).details || [];
const colorsOf = product => product.colors || [];

function formatMoney(amount) {
  try {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: shop.currency || 'EUR' }).format(amount);
  } catch (error) {
    return amount.toFixed(2) + ' ' + shop.currency;
  }
}

function variantIdOf(product, color, size) {
  const variants = product.variants || {};
  return +(variants[color ? color + '/' + size : size] || variants[size] || 0);
}

function storeUrl() {
  const address = String(shop.sellauth || '').trim().replace(/\/+$/, '');
  if (!address) return '';
  if (/^https?:\/\//.test(address)) return address;
  return 'https://' + address + '.mysellauth.com';
}

function canCheckout(lines) {
  if (!storeUrl() || !lines.length) return false;
  return lines.every(line => {
    const product = findProduct(line.slug);
    return product && product.productId > 0 && variantIdOf(product, line.color, line.size) > 0;
  });
}

function checkoutUrl(lines) {
  const query = lines.map((line, index) => {
    const product = findProduct(line.slug);
    return `cart[${index}][productId]=${product.productId}&cart[${index}][variantId]=${variantIdOf(product, line.color, line.size)}&cart[${index}][quantity]=${line.quantity}`;
  });
  return storeUrl() + '/checkout-link?' + query.join('&');
}

function allowCheckout(event, lines) {
  if (canCheckout(lines)) return;
  event.preventDefault();
  toast("checkout isn't connected yet");
}

function caseHtml(product) {
  const badge = product.badge ? `<span class="badge">${escapeHtml(product.badge)}</span>` : '';
  return `<div class="case"><div class="case-band">neunundsechzig</div><div class="cover"><b>${escapeHtml(product.name)}</b>${badge}</div></div>`;
}

function loadImage(box, source) {
  if (!box || !source) return;
  const image = new Image();
  image.alt = '';
  image.onload = () => box.insertBefore(image, box.querySelector('.badge'));
  image.src = source;
}

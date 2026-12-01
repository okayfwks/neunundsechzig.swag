function cardHtml(product) {
  const dots = colorsOf(product).map(color => `<i style="--swatch:${escapeHtml(color.hex)}" title="${escapeHtml(color.name)}"></i>`).join('');
  return mediaHtml(product) + `<div class="card-body">
    <div class="card-name">${escapeHtml(product.name)}</div>
    <div class="card-tag">${escapeHtml(product.tag || '')}</div>
    <div class="card-footer"><span class="price-line"><span class="price">${formatMoney(product.price)}</span><span class="dots">${dots}</span></span><span class="card-link">view</span></div>
  </div>`;
}

function buildShop() {
  const grid = $('#product-grid');
  for (const product of shop.products) {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = '#p/' + product.slug;
    card.dataset.go = 'p/' + product.slug;
    card.innerHTML = cardHtml(product);
    grid.appendChild(card);
    loadImage(card.firstElementChild, product.image);
  }
}

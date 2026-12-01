let toastTimer = 0;

function toast(message, withCartLink = false) {
  const box = $('#toast');
  box.innerHTML = '<span>' + escapeHtml(message) + '</span>' + (withCartLink ? '<button data-go="cart">view cart</button>' : '');
  box.classList.toggle('ok', withCartLink);
  box.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('on'), 2600);
}

function bindToast() {
  $('#toast').addEventListener('click', () => $('#toast').classList.remove('on'));
}

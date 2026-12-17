let toastTimer = 0;

function toast(message, withCartLink = false) {
  const box = $('#toast');
  box.innerHTML = '<i class="ring"></i><span>' + escapeHtml(message) + '</span>' + (withCartLink ? '<button data-go="cart">view cart</button>' : '');
  replayAnimation(box, 'on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('on'), 3200);
}

function bindToast() {
  $('#toast').addEventListener('click', () => $('#toast').classList.remove('on'));
}

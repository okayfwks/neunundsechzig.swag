const gapBetween = (start, end, otherStart, otherEnd) => Math.max(0, otherStart - end, start - otherEnd);

function stopsIn(screen) {
  return [...screen.querySelectorAll('a[href], button, input')].filter(stop => stop.offsetParent);
}

function neighbourOf(focused, stops, across, down) {
  const from = focused.getBoundingClientRect();
  let nearest = null;
  let shortest = Infinity;

  for (const stop of stops) {
    const box = stop.getBoundingClientRect();
    const ahead = across ? (box.left + box.right - from.left - from.right) * across / 2 : (box.top + box.bottom - from.top - from.bottom) * down / 2;
    const aside = across ? gapBetween(from.top, from.bottom, box.top, box.bottom) : gapBetween(from.left, from.right, box.left, box.right);
    if (ahead < 4 || (across && aside > 0)) continue;

    const distance = ahead + aside * 2;
    if (distance >= shortest) continue;
    nearest = stop;
    shortest = distance;
  }
  return nearest;
}

function moveFocus(across, down) {
  const screen = $('#screen-' + currentScreen);
  const stops = stopsIn(screen);
  const focused = stops.find(stop => stop === document.activeElement);
  const next = focused ? neighbourOf(focused, stops, across, down) : down && stops[down > 0 ? 0 : stops.length - 1];

  if (!next) {
    if (down) screen.scrollBy({ top: down * 160, behavior: 'smooth' });
    return false;
  }
  next.focus({ focusVisible: true });
  playSound('tick');
  return true;
}

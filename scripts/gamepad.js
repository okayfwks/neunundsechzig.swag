const padButtons = { 0: 'select', 1: 'back', 2: 'cart', 3: 'sound', 4: 'previous', 5: 'next', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };

let heldCommands = new Set();
let isPadRunning = false;

function commandsOn(controller) {
  const pressed = Object.keys(padButtons).filter(index => controller.buttons[index] && controller.buttons[index].pressed).map(index => padButtons[index]);
  const [across, down] = controller.axes;
  if (across < -.6) pressed.push('left');
  if (across > .6) pressed.push('right');
  if (down < -.6) pressed.push('up');
  if (down > .6) pressed.push('down');
  return pressed;
}

function readPad() {
  const controllers = [...navigator.getGamepads()].filter(Boolean);
  if (!controllers.length) {
    isPadRunning = false;
    return;
  }

  const pressed = new Set(controllers.flatMap(commandsOn));
  const fresh = [...pressed].filter(command => !heldCommands.has(command));
  heldCommands = pressed;
  fresh.forEach(command => commands[command]());
  requestAnimationFrame(readPad);
}

function startPad() {
  if (isPadRunning) return;
  isPadRunning = true;
  readPad();
}

function bindPad() {
  addEventListener('gamepadconnected', startPad);
  if ([...navigator.getGamepads()].some(Boolean)) startPad();
}

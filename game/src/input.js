// Keyboard + mouse for LETTERFALL: one click or one keypress catches a letter.
// Click a falling tile, or press its letter key to catch the lowest one showing it.
export const ACTION_START = 'start';
export const ACTION_SUBMIT = 'submit';
export const ACTION_CLEAR = 'clear';
export const ACTION_RESTART = 'restart';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

export function createInput(canvas, onAction) {
  function tileAt(x, y, letters, tile) {
    let best = null;
    for (const letter of letters) {
      if (Math.abs(x - letter.x) <= tile / 2 + 6 && Math.abs(y - letter.y) <= tile / 2 + 6) {
        if (best === null || letter.y > best.y) best = letter;
      }
    }
    return best;
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event);
    onAction({ type: 'click', x: point.x, y: point.y });
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'Enter') onAction({ type: ACTION_SUBMIT });
    else if (key === 'Backspace') onAction({ type: ACTION_CLEAR });
    else if (key === ' ') onAction({ type: ACTION_START });
    else if (key === 'r' || key === 'R') onAction({ type: ACTION_RESTART });
    else if (key === 'p' || key === 'P' || key === 'Escape') onAction({ type: ACTION_PAUSE });
    else if (key === 'm' || key === 'M') onAction({ type: ACTION_MUTE });
    else if (/^[a-zA-Z]$/.test(key)) onAction({ type: 'letter', ch: key.toUpperCase() });
  });

  return { tileAt };
}

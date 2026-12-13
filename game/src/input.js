// input.js — one job: turn mouse and keyboard events into game actions.
// It knows nothing about rules; it just reports what the player did.

/**
 * Attach input to the canvas. `handlers` gets:
 *   move(x, y) — the mouse moved (canvas pixels)
 *   down(x, y) — mouse button pressed
 *   up(x, y)   — mouse button released
 *   key(k)     — a key pressed (lowercase, e.g. 'j', 's', ' ')
 */
export function attachInput(canvas, handlers) {
  const pos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    handlers.move(p.x, p.y);
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = pos(e);
    handlers.down(p.x, p.y);
  });
  window.addEventListener('mouseup', (e) => {
    const p = pos(e);
    handlers.up(p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') e.preventDefault();
    handlers.key(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => {
    if (handlers.keyUp) handlers.keyUp(e.key.toLowerCase());
  });
  // Touch: treat a tap as a click, a drag as an aim.
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.touches[0];
    const p = pos(t);
    handlers.down(p.x, p.y);
  }, { passive: false });
  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    const p = pos(t);
    handlers.up(p.x, p.y);
  }, { passive: false });
}

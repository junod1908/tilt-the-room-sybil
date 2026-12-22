export function createInput(canvas, onAction) {
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * 1280 / rect.width, (event.clientY - rect.top) * 720 / rect.height];
  }
  function inside(p, hit) { return p[0] >= hit.x && p[0] <= hit.x + hit.w && p[1] >= hit.y && p[1] <= hit.y + hit.h; }
  function pointer(event) {
    const p = point(event);
    if (p[0] > 1112 && p[0] < 1190 && p[1] > 648) onAction({ type: 'tilt', direction: -1 });
    else if (p[0] >= 1190 && p[1] > 648) onAction({ type: 'tilt', direction: 1 });
    else onAction({ type: 'pointer', point: p });
  }
  canvas.addEventListener('click', pointer);
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D', 'r', 'R', 'h', 'H', 'm', 'M', ' '].includes(event.key)) event.preventDefault();
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') onAction({ type: 'tilt', direction: -1 });
    else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') onAction({ type: 'tilt', direction: 1 });
    else if (event.key.toLowerCase() === 'r') onAction({ type: 'reset' });
    else if (event.key.toLowerCase() === 'h') onAction({ type: 'hint' });
    else if (event.key.toLowerCase() === 'm') onAction({ type: 'mute' });
  });
  return { inside };
}

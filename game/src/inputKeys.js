// Keyboard input: WASD/arrows to tiptoe, E works the corridor gate,
// Space throws a sandal, Enter confirms, R restarts the night, M mutes.
export function createInput(onAction) {
  const held = new Set();
  const moveKeys = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (moveKeys[key] || key === ' ') e.preventDefault();
    if (e.repeat) return;
    held.add(key);
    if (key === 'e') onAction('gate');
    else if (key === ' ') onAction('sandal');
    else if (key === 'enter') onAction('confirm');
    else if (key === 'r') onAction('restart');
    else if (key === 'm') onAction('mute');
  });
  window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()));
  return {
    direction() {
      let dx = 0, dy = 0;
      for (const key of held) if (moveKeys[key]) { dx += moveKeys[key][0]; dy += moveKeys[key][1]; }
      const len = Math.hypot(dx, dy);
      return len ? { dx: dx / len, dy: dy / len } : { dx: 0, dy: 0 };
    },
  };
}

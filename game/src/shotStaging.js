// Deterministic screenshot scenes (?shot=1..4): real game states staged on
// the true route through the maze, so every frame is honest gameplay.
// 1 cover mid-run hiding from the cone, 2 sandal distraction + gate,
// 3 at the glowing WC door, 4 the LEGAAAA win statistics.
import { cellIndex, findCorridorPath } from './mazeGenerator.js';

function revealAlongRoute(state, route, fraction) {
  const upto = Math.min(route.length - 1, Math.floor(route.length * fraction));
  for (let i = 0; i <= upto; i++) {
    const c = route[i];
    for (let y = c.y - 3; y <= c.y + 3; y++) for (let x = c.x - 3; x <= c.x + 3; x++) {
      if (x >= 0 && y >= 0 && x < 27 && y < 15 && Math.hypot(x - c.x, y - c.y) <= 3.2) state.explored.add(cellIndex(x, y));
    }
  }
}
function placeOnRoute(state, route, fraction) {
  const cell = route[Math.min(route.length - 1, Math.floor(route.length * fraction))];
  state.player.x = cell.x + 0.5; state.player.y = cell.y + 0.5;
  return cell;
}
function aimIbuAt(state, cell, fromRoute, fraction) {
  const spot = fromRoute[Math.max(0, Math.floor(fromRoute.length * fraction))];
  state.ibu.x = spot.x + 0.5; state.ibu.y = spot.y + 0.5;
  state.ibu.angle = Math.atan2(cell.y + 0.5 - state.ibu.y, cell.x + 0.5 - state.ibu.x);
  state.ibu.faceX = Math.cos(state.ibu.angle); state.ibu.faceY = Math.sin(state.ibu.angle);
}
export function stageScreenshotScene(state, shotNumber) {
  const route = findCorridorPath(state.maze, state.maze.start, state.maze.wc) || [];
  state.screen = 'play'; state.time = 12.4;
  if (shotNumber === 1) {
    const alcove = state.alcoves[0] || route[Math.floor(route.length * 0.55)];
    state.player.x = alcove.x + 0.5; state.player.y = alcove.y + 0.5;
    state.player.faceX = 1; state.player.faceY = 0;
    aimIbuAt(state, alcove, route, 0.42);
    state.gate.closed = true;
    revealAlongRoute(state, route, 0.58);
    Object.assign(state, { runSeconds: 47.3, steps: 86, caughtCount: 1, sandalsLeft: 2, kebelet: 58 });
    state.message = 'Sembunyi di keranjang laundry — senter ibu kos menyapu!';
  } else if (shotNumber === 2) {
    const cell = placeOnRoute(state, route, 0.34);
    state.player.faceX = 1; state.player.faceY = 0;
    const target = route[Math.min(route.length - 1, Math.floor(route.length * 0.34) + 5)];
    state.landedSandals.push({ x: target.x + 0.5, y: target.y + 0.5 });
    state.noiseRing = { x: target.x + 0.5, y: target.y + 0.5, t: 0.45 };
    aimIbuAt(state, target, route, 0.5);
    state.ibu.mode = 'investigate';
    revealAlongRoute(state, route, 0.4);
    Object.assign(state, { runSeconds: 31.8, steps: 54, caughtCount: 0, sandalsLeft: 2, kebelet: 39 });
    state.message = 'Lempar sandal! Ibu kos investigasi bunyinya…';
    void cell;
  } else if (shotNumber === 3) {
    const cell = route[route.length - 6];
    state.player.x = cell.x + 0.5; state.player.y = cell.y + 0.5;
    state.player.faceX = Math.sign(state.maze.wc.x - cell.x) || 1; state.player.faceY = Math.sign(state.maze.wc.y - cell.y);
    aimIbuAt(state, route[Math.floor(route.length * 0.6)], route, 0.52);
    state.gate.closed = true;
    revealAlongRoute(state, route, 0.92);
    Object.assign(state, { runSeconds: 78.6, steps: 141, caughtCount: 1, sandalsLeft: 1, kebelet: 84 });
    state.message = 'WC-nya kelihatan! Tahan… tahan…';
  } else {
    placeOnRoute(state, route, 0.99);
    revealAlongRoute(state, route, 1);
    Object.assign(state, { runSeconds: 83.4, steps: 152, caughtCount: 1, sandalsLeft: 1, kebelet: 88, score: 2640 });
    state.screen = 'win';
  }
  state.messageAt = state.time;
  return state;
}

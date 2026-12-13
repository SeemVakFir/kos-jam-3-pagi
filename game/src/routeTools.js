// The two route-changing tools the player controls:
// 1) a corridor gate (E at its lever) the landlady cannot pass — she reroutes;
// 2) a thrown sandal (Space, limited stock) whose slap she investigates.
import { findCorridorPath, isCorridor } from './mazeGenerator.js';

export function placeGateOnMainRoute(maze) {
  const route = findCorridorPath(maze, maze.start, maze.wc) || [];
  // A mid-route corridor cell with a lever alcove beside it; loops in the maze
  // guarantee the landlady still has another way around when it is shut.
  for (let i = Math.floor(route.length * 0.45); i < route.length - 3; i++) {
    const cell = route[i];
    const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => isCorridor(maze, cell.x + dx, cell.y + dy)).length;
    if (around >= 2 && findCorridorPath(maze, maze.start, maze.wc, cell)) return { x: cell.x, y: cell.y, closed: false };
  }
  const mid = route[Math.floor(route.length / 2)] || { x: 13, y: 7 };
  return { x: mid.x, y: mid.y, closed: false };
}
export function toggleGateIfPlayerBeside(state) {
  const p = state.player, g = state.gate;
  if (Math.hypot(p.x - (g.x + 0.5), p.y - (g.y + 0.5)) > 1.6) return 'Jauh dari tuas gerbang!';
  g.closed = !g.closed;
  state.ibu.path = null; // force her to reroute around (or through) the gate
  return g.closed ? 'GERBANG DITUTUP — ibu kos harus muter!' : 'Gerbang dibuka lagi.';
}
export function throwSandalAhead(state) {
  if (state.sandalsLeft <= 0) return 'Sandal jepit habis!';
  if (state.sandalFlight) return null;
  const p = state.player;
  let tx = Math.floor(p.x), ty = Math.floor(p.y);
  for (let step = 1; step <= 4; step++) {
    const nx = Math.floor(p.x + p.faceX * step), ny = Math.floor(p.y + p.faceY * step);
    if (!isCorridor(state.maze, nx, ny)) break;
    tx = nx; ty = ny;
  }
  state.sandalsLeft--;
  state.sandalFlight = { fromX: p.x, fromY: p.y, toX: tx + 0.5, toY: ty + 0.5, t: 0 };
  return 'Sandal melayang…';
}
export function updateSandalFlight(state, dt) {
  const f = state.sandalFlight;
  if (!f) return null;
  f.t += dt * 2.4;
  if (f.t < 1) return null;
  state.sandalFlight = null;
  state.noiseRing = { x: f.toX, y: f.toY, t: 0 };
  state.landedSandals.push({ x: f.toX, y: f.toY });
  return { x: Math.floor(f.toX), y: Math.floor(f.toY) }; // the slap she investigates
}

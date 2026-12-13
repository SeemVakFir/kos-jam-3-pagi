// Seeded kos-corridor maze generation, BFS routing and line-of-sight.
// Walls are the rented rooms; corridors are the walkable maze between them.
import { GRID } from './config.js';

export function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const cellIndex = (x, y) => y * GRID.cols + x;
export const inGrid = (x, y) => x >= 0 && y >= 0 && x < GRID.cols && y < GRID.rows;

export function generateKosMaze(seed, extraLoops) {
  const rand = makeSeededRandom(seed);
  const walls = new Uint8Array(GRID.cols * GRID.rows).fill(1);
  const stack = [[1, 1]]; walls[cellIndex(1, 1)] = 0;
  const dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]];
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const options = dirs.filter(([dx, dy]) => inGrid(cx + dx, cy + dy) && walls[cellIndex(cx + dx, cy + dy)]);
    if (!options.length) { stack.pop(); continue; }
    const [dx, dy] = options[Math.floor(rand() * options.length)];
    walls[cellIndex(cx + dx / 2, cy + dy / 2)] = 0;
    walls[cellIndex(cx + dx, cy + dy)] = 0;
    stack.push([cx + dx, cy + dy]);
  }
  // Knock extra doors between rooms: loops give the gate something to reroute.
  let knocked = 0, guard = 0;
  while (knocked < extraLoops && guard++ < 500) {
    const x = 1 + Math.floor(rand() * (GRID.cols - 2)), y = 1 + Math.floor(rand() * (GRID.rows - 2));
    if (!walls[cellIndex(x, y)]) continue;
    const horiz = !walls[cellIndex(x - 1, y)] && !walls[cellIndex(x + 1, y)];
    const vert = !walls[cellIndex(x, y - 1)] && !walls[cellIndex(x, y + 1)];
    if (horiz !== vert) { walls[cellIndex(x, y)] = 0; knocked++; }
  }
  return { walls, start: { x: 1, y: 13 }, wc: { x: 25, y: 1 }, rand };
}
export function isCorridor(maze, x, y, blockedCell = null) {
  if (!inGrid(x, y) || maze.walls[cellIndex(x, y)]) return false;
  return !(blockedCell && blockedCell.x === x && blockedCell.y === y);
}
export function findCorridorPath(maze, from, to, blockedCell = null) {
  const prev = new Map(), seen = new Set([cellIndex(from.x, from.y)]), queue = [{ ...from }];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.x === to.x && cur.y === to.y) {
      const path = [cur]; let k = cellIndex(cur.x, cur.y);
      while (prev.has(k)) { const p = prev.get(k); path.unshift(p); k = cellIndex(p.x, p.y); }
      return path;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy, k = cellIndex(nx, ny);
      if (!seen.has(k) && isCorridor(maze, nx, ny, blockedCell)) { seen.add(k); prev.set(k, cur); queue.push({ x: nx, y: ny }); }
    }
  }
  return null;
}
export function corridorDeadEnds(maze) {
  const ends = [];
  for (let y = 1; y < GRID.rows - 1; y++) for (let x = 1; x < GRID.cols - 1; x++) {
    if (maze.walls[cellIndex(x, y)]) continue;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => isCorridor(maze, x + dx, y + dy)).length;
    if (open === 1) ends.push({ x, y });
  }
  return ends;
}
export function hasLineOfSight(maze, ax, ay, bx, by) {
  const dist = Math.hypot(bx - ax, by - ay), steps = Math.max(1, Math.ceil(dist * 8));
  for (let i = 1; i < steps; i++) {
    const t = i / steps, x = Math.floor(ax + (bx - ax) * t), y = Math.floor(ay + (by - ay) * t);
    if (!inGrid(x, y) || maze.walls[cellIndex(x, y)]) return false;
  }
  return true;
}
export function randomCorridorCell(maze, rand, farFrom = null, minDist = 0) {
  for (let tries = 0; tries < 300; tries++) {
    const x = 1 + Math.floor(rand() * (GRID.cols - 2)), y = 1 + Math.floor(rand() * (GRID.rows - 2));
    if (maze.walls[cellIndex(x, y)]) continue;
    if (farFrom && Math.hypot(x - farFrom.x, y - farFrom.y) < minDist) continue;
    return { x, y };
  }
  return { x: 13, y: 7 };
}

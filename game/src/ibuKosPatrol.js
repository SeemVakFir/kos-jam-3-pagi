// Ibu kos, the landlady: waypoint patrol with a flashlight cone.
// Caught in the cone with clear line-of-sight = sent back to your room, +15s.
import { IBU_KOS } from './config.js';
import { findCorridorPath, hasLineOfSight, randomCorridorCell } from './mazeGenerator.js';

export function createIbuKos(maze, rand, speed) {
  const home = randomCorridorCell(maze, rand, maze.start, 9);
  return { x: home.x + 0.5, y: home.y + 0.5, faceX: -1, faceY: 0, angle: Math.PI, speed, path: null, mode: 'patrol', investigateTarget: null, waitTimer: 0 };
}
export function sendIbuToInvestigate(state, cell) {
  state.ibu.mode = 'investigate';
  state.ibu.investigateTarget = cell;
  state.ibu.path = null;
  state.ibu.waitTimer = 0;
}
function nextWaypoint(state) {
  const ibu = state.ibu;
  if (ibu.mode === 'investigate' && ibu.investigateTarget) return ibu.investigateTarget;
  return randomCorridorCell(state.maze, state.rand, { x: Math.floor(ibu.x), y: Math.floor(ibu.y) }, 6);
}
export function updateIbuKosPatrol(state, dt) {
  const ibu = state.ibu;
  if (ibu.waitTimer > 0) { ibu.waitTimer -= dt; ibu.angle += Math.sin(state.time * 2.2) * dt * 1.4; ibu.faceX = Math.cos(ibu.angle); ibu.faceY = Math.sin(ibu.angle); return; }
  if (!ibu.path || !ibu.path.length) {
    const blocked = state.gate.closed ? state.gate : null;
    ibu.path = findCorridorPath(state.maze, { x: Math.floor(ibu.x), y: Math.floor(ibu.y) }, nextWaypoint(state), blocked);
    if (ibu.path) ibu.path.shift();
    if (!ibu.path || !ibu.path.length) { ibu.waitTimer = 0.8; ibu.mode = 'patrol'; ibu.investigateTarget = null; return; }
  }
  const target = ibu.path[0], tx = target.x + 0.5, ty = target.y + 0.5;
  const dx = tx - ibu.x, dy = ty - ibu.y, dist = Math.hypot(dx, dy), step = ibu.speed * dt;
  if (dist <= step) { ibu.x = tx; ibu.y = ty; ibu.path.shift(); if (!ibu.path.length && ibu.mode === 'investigate') { ibu.waitTimer = IBU_KOS.investigateSeconds * 0.55; ibu.mode = 'patrol'; ibu.investigateTarget = null; } }
  else { ibu.x += (dx / dist) * step; ibu.y += (dy / dist) * step; ibu.faceX = dx / dist; ibu.faceY = dy / dist; ibu.angle = Math.atan2(dy, dx); }
}
export function playerCaughtInFlashlightCone(state) {
  const ibu = state.ibu, p = state.player;
  const dx = p.x - ibu.x, dy = p.y - ibu.y, dist = Math.hypot(dx, dy);
  const hidingInAlcove = state.alcoves.some((a) => Math.floor(p.x) === a.x && Math.floor(p.y) === a.y);
  const reach = hidingInAlcove ? 1.6 : IBU_KOS.coneLength; // laundry baskets break her gaze
  if (dist > reach || dist < 0.001) return dist <= 0.55;
  const angleDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - ibu.angle), Math.cos(Math.atan2(dy, dx) - ibu.angle)));
  if (angleDiff > IBU_KOS.coneHalfAngle) return false;
  return hasLineOfSight(state.maze, ibu.x, ibu.y, p.x, p.y);
}

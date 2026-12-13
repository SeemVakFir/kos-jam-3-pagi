// Fog-of-war minimap: corridors fill in as you walk them, the WC beacon
// always shows, unexplored kos stays dark. This is the "map that fills".
import { GRID, PALETTE } from './config.js';
import { cellIndex } from './mazeGenerator.js';

export function revealAroundPlayer(state) {
  const px = Math.floor(state.player.x), py = Math.floor(state.player.y);
  for (let y = py - 2; y <= py + 2; y++) for (let x = px - 2; x <= px + 2; x++) {
    if (x < 0 || y < 0 || x >= GRID.cols || y >= GRID.rows) continue;
    if (Math.hypot(x - px, y - py) <= 2.3) state.explored.add(cellIndex(x, y));
  }
}
export function drawFogMinimap(ctx, state, x, y, cellPx) {
  ctx.fillStyle = '#0a1122'; ctx.fillRect(x - 4, y - 4, GRID.cols * cellPx + 8, GRID.rows * cellPx + 8);
  for (let cy = 0; cy < GRID.rows; cy++) for (let cx = 0; cx < GRID.cols; cx++) {
    const seen = state.explored.has(cellIndex(cx, cy));
    const wall = state.maze.walls[cellIndex(cx, cy)];
    ctx.fillStyle = !seen ? '#1b2745' : wall ? '#7a5230' : '#cfe3f5';
    ctx.fillRect(x + cx * cellPx, y + cy * cellPx, cellPx - 0.5, cellPx - 0.5);
  }
  const wc = state.maze.wc;
  ctx.fillStyle = PALETTE.wcGlow; ctx.fillRect(x + wc.x * cellPx - 2, y + wc.y * cellPx - 2, cellPx + 4, cellPx + 4);
  ctx.fillStyle = '#00332b'; ctx.font = `900 ${cellPx + 1}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('WC', x + (wc.x + 0.5) * cellPx, y + (wc.y + 0.5) * cellPx + 0.5);
  if (state.gate) { ctx.fillStyle = state.gate.closed ? '#ff4757' : '#8b93a3'; ctx.fillRect(x + state.gate.x * cellPx, y + state.gate.y * cellPx, cellPx, cellPx); }
  const ibuCell = cellIndex(Math.floor(state.ibu.x), Math.floor(state.ibu.y));
  if (state.explored.has(ibuCell)) { ctx.fillStyle = PALETTE.danger; ctx.beginPath(); ctx.arc(x + state.ibu.x * cellPx, y + state.ibu.y * cellPx, cellPx * 0.55, 0, 7); ctx.fill(); }
  ctx.fillStyle = PALETTE.playerPajama; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x + state.player.x * cellPx, y + state.player.y * cellPx, cellPx * 0.62, 0, 7); ctx.fill(); ctx.stroke();
}

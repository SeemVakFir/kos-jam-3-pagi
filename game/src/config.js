// Kos Jam 3 Pagi — every tuning number, colour and level in one place.
// Canvas is exactly 1280x480: maze 864px on the left, HUD panel on the right,
// so a screenshot thumbnail still reads: bright corridors, glowing WC, timer.
export const CANVAS = { width: 1280, height: 480, mazeWidth: 864, panelX: 864 };
export const GRID = { cols: 27, rows: 15, cell: 32 };
export const PLAYER = { speed: 4.4, radius: 0.32, caughtPenaltySeconds: 15 };
export const IBU_KOS = { coneLength: 5.2, coneHalfAngle: 0.62, investigateSeconds: 4 };
export const LEVELS = [
  { night: 1, name: 'Malam 1 — Perut Mulai Protes', seed: 301, ibuSpeed: 2.0, loops: 14, cats: 2, sandals: 3 },
  { night: 2, name: 'Malam 2 — Ibu Kos Curiga', seed: 302, ibuSpeed: 2.45, loops: 10, cats: 3, sandals: 3 },
  { night: 3, name: 'Malam 3 — Rendang Terakhir', seed: 303, ibuSpeed: 2.9, loops: 7, cats: 4, sandals: 2 },
];
export const PALETTE = { // kos night colours: bright corridors, teal WC, pink ibu kos
  night: '#101a33', corridor: '#cfe3f5', corridorAlt: '#bcd6ee', tileLine: '#9dbfdd',
  roomWall: '#8a5a34', roomWallDark: '#6e4525', roof: '#a9713f', door: '#4a2e18',
  wcGlow: '#00e5c7', wcDeep: '#00796b', playerPajama: '#ffd21f', skin: '#f2b183',
  ibuDress: '#e63973', cone: 'rgba(255,214,64,0.42)', coneEdge: '#ffd640',
  panel: '#16213f', panelLine: '#33477a', text: '#ffffff', muted: '#a9bde0',
  danger: '#ff4757', gate: '#dfe6ee', cat: '#ffb26b',
};
export const FONT = 'system-ui, "Segoe UI", Arial, sans-serif';
export function formatRunTimer(totalSeconds) {
  const m = Math.floor(totalSeconds / 60), s = totalSeconds - m * 60;
  return `${String(m).padStart(2, '0')}:${s.toFixed(1).padStart(4, '0')}`;
}

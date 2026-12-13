// Right-hand HUD panel: big timer, counters, kebelet meter, fog minimap,
// legend and objective — all sized to survive a thumbnail.
import { CANVAS, FONT, PALETTE, formatRunTimer } from './config.js';
import { drawFogMinimap } from './minimapFog.js';

export function drawHudPanel(ctx, state) {
  const x = CANVAS.panelX;
  ctx.fillStyle = PALETTE.panel; ctx.fillRect(x, 0, CANVAS.width - x, CANVAS.height);
  ctx.fillStyle = PALETTE.panelLine; ctx.fillRect(x, 0, 3, CANVAS.height);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffe27a'; ctx.font = `900 25px ${FONT}`; ctx.fillText('KOS JAM 3 PAGI', x + 18, 34);
  ctx.fillStyle = PALETTE.muted; ctx.font = `700 13px ${FONT}`;
  ctx.fillText(state.level.name + '  •  03:00 WIB', x + 18, 54);
  ctx.fillStyle = PALETTE.text; ctx.font = `900 46px ${FONT}`;
  ctx.fillText(formatRunTimer(state.runSeconds), x + 18, 102);
  ctx.fillStyle = PALETTE.muted; ctx.font = `700 12px ${FONT}`; ctx.fillText('TIMER LARI KE WC', x + 205, 102);
  const stats = [
    ['LANGKAH', String(state.steps)], ['KETAHUAN', state.caughtCount + 'x (+15s)'],
    ['SANDAL [Space]', state.sandalsLeft + ' tersisa'], ['GERBANG [E]', state.gate.closed ? 'TERTUTUP' : 'terbuka'],
  ];
  stats.forEach(([label, value], i) => {
    const sx = x + 18 + (i % 2) * 196, sy = 122 + Math.floor(i / 2) * 40;
    ctx.fillStyle = '#1e2c52'; ctx.beginPath(); ctx.roundRect(sx, sy, 184, 34, 7); ctx.fill();
    ctx.fillStyle = PALETTE.muted; ctx.font = `800 11px ${FONT}`; ctx.fillText(label, sx + 10, sy + 14);
    ctx.fillStyle = i === 1 && state.caughtCount ? PALETTE.danger : PALETTE.text; ctx.font = `900 17px ${FONT}`; ctx.fillText(value, sx + 10, sy + 30);
  });
  // Kebelet (desperation) meter — the rising pressure of the run.
  const my = 208;
  ctx.fillStyle = PALETTE.muted; ctx.font = `800 12px ${FONT}`; ctx.fillText('METER KEBELET', x + 18, my);
  ctx.fillStyle = '#0a1122'; ctx.beginPath(); ctx.roundRect(x + 18, my + 6, 380, 16, 8); ctx.fill();
  const frac = Math.min(1, state.kebelet / 100);
  ctx.fillStyle = frac > 0.75 ? PALETTE.danger : frac > 0.45 ? '#ff9f1a' : '#ffd21f';
  ctx.beginPath(); ctx.roundRect(x + 20, my + 8, 376 * frac, 12, 6); ctx.fill();
  ctx.fillStyle = PALETTE.text; ctx.font = `900 12px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(Math.round(state.kebelet) + '%', x + 398, my); ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted; ctx.font = `800 12px ${FONT}`;
  ctx.fillText('PETA KOS — terisi sambil jalan', x + 18, 252);
  drawFogMinimap(ctx, state, x + 30, 260, 12.6);
  ctx.fillStyle = '#ffe27a'; ctx.font = `800 13.5px ${FONT}`;
  ctx.fillText('Objektif: sampai WC teal, jangan masuk senter!', x + 18, 462);
}
export function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,30,0.72)'; ctx.fillRect(0, 0, CANVAS.mazeWidth, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe27a'; ctx.font = `900 58px ${FONT}`; ctx.fillText('KOS JAM 3 PAGI', 432, 120);
  ctx.fillStyle = '#fff'; ctx.font = `700 21px ${FONT}`;
  ctx.fillText('Perut mules. WC di ujung kos. Ibu kos patroli bawa senter.', 432, 158);
  ctx.font = `600 18px ${FONT}`; ctx.fillStyle = '#cfe3f5';
  const lines = [
    'WASD / panah — jalan jinjit lewat labirin lorong',
    'E — tutup gerbang lorong, ibu kos terpaksa muter',
    'Space — lempar sandal jepit, bunyinya mengalihkan ibu kos',
    'Kucing tidur di jalan buntu mengeong kalau didekati!',
    'Ketahuan senter = balik ke kamar, +15 detik. Peta terisi sambil jalan.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 432, 210 + i * 32));
  ctx.fillStyle = PALETTE.wcGlow; ctx.font = `900 24px ${FONT}`;
  ctx.fillText('TEKAN ENTER — LARI KE WC!', 432, 410);
}
export function drawWinOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(0,60,52,0.78)'; ctx.fillRect(0, 0, CANVAS.mazeWidth, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a7fff2'; ctx.font = `900 76px ${FONT}`; ctx.fillText('LEGAAAA!', 432, 130);
  ctx.fillStyle = '#fff'; ctx.font = `700 22px ${FONT}`;
  ctx.fillText('Sampai WC tanpa membangunkan seisi kos. Flush!', 432, 172);
  const rows = [
    ['Waktu', formatRunTimer(state.runSeconds)], ['Langkah', String(state.steps)],
    ['Ketahuan ibu kos', state.caughtCount + 'x'], ['Sandal tersisa', String(state.sandalsLeft)],
    ['Skor malam ini', String(state.score)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 216 + i * 36;
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(252, y - 24, 360, 32, 8); ctx.fill();
    ctx.fillStyle = '#cfe3f5'; ctx.font = `700 17px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(label, 272, y);
    ctx.fillStyle = '#ffe27a'; ctx.font = `900 19px ${FONT}`; ctx.textAlign = 'right'; ctx.fillText(value, 592, y); ctx.textAlign = 'center';
  });
  ctx.fillStyle = PALETTE.wcGlow; ctx.font = `900 22px ${FONT}`;
  ctx.fillText(state.levelIndex < 2 ? 'ENTER — malam berikutnya, ibu kos lebih galak' : 'ENTER — main lagi dari Malam 1', 432, 440);
}

// Draws the kos at 3am: bright tiled corridors between brown rented rooms,
// the glowing teal WC, flashlight cone, gate, cats and both characters.
// Contrast first — the maze must read in a small thumbnail, never murk.
import { CANVAS, FONT, GRID, PALETTE } from './config.js';
import { cellIndex } from './mazeGenerator.js';
const C = GRID.cell;
const px = (v) => v * C;

function labelPill(ctx, text, cx, cy, bg, fg = '#fff', size = 13) {
  ctx.font = `800 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - size * 0.85, w, size * 1.7, 8); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + 1);
  return w;
}
function drawRoomsAndCorridors(ctx, state) {
  const { maze } = state;
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) {
    const wall = maze.walls[cellIndex(x, y)];
    if (!wall) {
      ctx.fillStyle = (x + y) % 2 ? PALETTE.corridor : PALETTE.corridorAlt;
      ctx.fillRect(px(x), px(y), C, C);
      ctx.strokeStyle = PALETTE.tileLine; ctx.lineWidth = 1; ctx.strokeRect(px(x) + 0.5, px(y) + 0.5, C - 1, C - 1);
    } else {
      ctx.fillStyle = (x * 7 + y * 13) % 5 === 0 ? PALETTE.roof : PALETTE.roomWall;
      ctx.fillRect(px(x), px(y), C, C);
      ctx.fillStyle = PALETTE.roomWallDark; ctx.fillRect(px(x), px(y + 1) - 5, C, 5);
      // A door + room number where a room faces a corridor below it.
      const belowOpen = y + 1 < GRID.rows && !maze.walls[cellIndex(x, y + 1)];
      if (belowOpen && (x + y * 3) % 2 === 0) {
        ctx.fillStyle = PALETTE.door; ctx.fillRect(px(x) + 9, px(y) + 12, 14, 20);
        ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(px(x) + 20, px(y) + 23, 1.8, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffe9bd'; ctx.font = `800 9px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('K' + ((x + y * GRID.cols) % 24 + 1), px(x) + 16, px(y) + 8);
      }
    }
  }
}
function drawWcAndStart(ctx, state) {
  const wc = state.maze.wc, pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.save(); ctx.shadowColor = PALETTE.wcGlow; ctx.shadowBlur = 26 * pulse;
  ctx.fillStyle = PALETTE.wcGlow; ctx.fillRect(px(wc.x) - 3, px(wc.y) - 3, C + 6, C + 6); ctx.restore();
  ctx.fillStyle = '#eafffb'; ctx.beginPath(); ctx.arc(px(wc.x) + 16, px(wc.y) + 13, 8, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#eafffb'; ctx.lineWidth = 2.4;
  for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(px(wc.x) + 16 + dx, px(wc.y) + 17); ctx.lineTo(px(wc.x) + 16 + dx, px(wc.y) + 26); ctx.stroke(); }
  labelPill(ctx, 'WC / KAMAR MANDI', Math.min(px(wc.x) + 16, CANVAS.mazeWidth - 92), px(wc.y) + 16 + 34, PALETTE.wcDeep, '#fff', 15);
  const s = state.maze.start;
  ctx.fillStyle = '#ffe27a'; ctx.fillRect(px(s.x) + 2, px(s.y) + 2, C - 4, C - 4);
  labelPill(ctx, 'KAMARMU', px(s.x) + 52, px(s.y) + 16, '#8a6d00', '#fff', 12);
}
function drawProps(ctx, state) {
  for (const a of state.alcoves) { // laundry-basket hiding alcove
    ctx.fillStyle = '#3f7fbf'; ctx.beginPath(); ctx.roundRect(px(a.x) + 4, px(a.y) + 8, 24, 20, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px(a.x) + 12, px(a.y) + 12, 6, 0, 7); ctx.arc(px(a.x) + 21, px(a.y) + 11, 5, 0, 7); ctx.fill();
    labelPill(ctx, 'SEMBUNYI', px(a.x) + 16, px(a.y) - 8, '#1d5c99', '#fff', 9);
  }
  for (const cat of state.cats) {
    const cx = px(cat.x) + 16, cy = px(cat.y) + 17, awake = state.time - cat.meowAt < 1.6;
    ctx.fillStyle = PALETTE.cat; ctx.beginPath(); ctx.ellipse(cx, cy, 12, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 9, cy - 4, 6.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 9); ctx.lineTo(cx + 6, cy - 15); ctx.lineTo(cx + 9, cy - 9); ctx.moveTo(cx + 10, cy - 10); ctx.lineTo(cx + 14, cy - 15); ctx.lineTo(cx + 15, cy - 8); ctx.fill();
    ctx.strokeStyle = '#8a4b12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx - 13, cy - 2, 6, 0.4, 2.4); ctx.stroke();
    ctx.fillStyle = '#123'; ctx.font = `800 9px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText(awake ? 'MEONG!!' : 'kucing zzz', cx, cy + 16);
  }
  for (const d of state.decor) { // galon water jugs + jemuran laundry in dead ends
    if (d.kind === 'galon') { ctx.fillStyle = '#35a7e8'; ctx.beginPath(); ctx.roundRect(px(d.x) + 9, px(d.y) + 5, 14, 22, 6); ctx.fill(); ctx.fillStyle = '#dff4ff'; ctx.fillRect(px(d.x) + 13, px(d.y) + 2, 6, 6); }
    else { ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(d.x) + 2, px(d.y) + 8); ctx.lineTo(px(d.x) + 30, px(d.y) + 8); ctx.stroke(); ctx.fillStyle = d.color; ctx.fillRect(px(d.x) + 6, px(d.y) + 8, 9, 14); ctx.fillStyle = '#fff'; ctx.fillRect(px(d.x) + 18, px(d.y) + 8, 9, 12); }
  }
}
function drawGateAndSandals(ctx, state) {
  const g = state.gate, gx = px(g.x), gy = px(g.y);
  ctx.fillStyle = '#33415e'; ctx.fillRect(gx, gy, 5, C); ctx.fillRect(gx + C - 5, gy, 5, C);
  if (g.closed) {
    ctx.strokeStyle = PALETTE.gate; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(gx + 7 + i * 7, gy + 3); ctx.lineTo(gx + 7 + i * 7, gy + C - 3); ctx.stroke(); }
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx + 4, gy + 16); ctx.lineTo(gx + C - 4, gy + 16); ctx.stroke();
  } else {
    ctx.strokeStyle = PALETTE.gate; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx + 4, gy + 4); ctx.lineTo(gx + 4, gy + C - 4); ctx.stroke();
  }
  labelPill(ctx, g.closed ? 'GERBANG TERTUTUP [E]' : 'GERBANG [E]', gx + 16, gy - 12, g.closed ? '#c0392b' : '#33415e', '#fff', 11);
  const drawSandal = (x, y, rot) => { ctx.save(); ctx.translate(px(x), px(y)); ctx.rotate(rot); ctx.fillStyle = '#19b37b'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 5.5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#0b6e4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(4, -4); ctx.moveTo(-6, 0); ctx.lineTo(4, 4); ctx.stroke(); ctx.restore(); };
  for (const s of state.landedSandals) drawSandal(s.x, s.y, 0.6);
  if (state.sandalFlight) { const f = state.sandalFlight; drawSandal(f.fromX + (f.toX - f.fromX) * f.t, f.fromY + (f.toY - f.fromY) * f.t - Math.sin(f.t * Math.PI) * 0.7, f.t * 9); }
  if (state.noiseRing && state.noiseRing.t < 1.4) {
    const r = state.noiseRing; ctx.strokeStyle = `rgba(255,71,87,${1 - r.t / 1.4})`; ctx.lineWidth = 3;
    for (const k of [0.5, 1, 1.5]) { ctx.beginPath(); ctx.arc(px(r.x), px(r.y), px(r.t) * k + 6, 0, 7); ctx.stroke(); }
    labelPill(ctx, 'PLAK! bunyi sandal', px(r.x), px(r.y) + 42, '#c0392b', '#fff', 12);
  }
}
function drawFlashlightCone(ctx, state) {
  const ibu = state.ibu, cx = px(ibu.x), cy = px(ibu.y), len = px(5.2), half = 0.62;
  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, len);
  grad.addColorStop(0, 'rgba(255,236,150,0.75)'); grad.addColorStop(1, 'rgba(255,214,64,0.10)');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, len, ibu.angle - half, ibu.angle + half); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.coneEdge; ctx.lineWidth = 2.5; ctx.stroke();
}
function drawCharacter(ctx, x, y, faceX, faceY, pajama, hair, stepPhase, label, labelBg) {
  const cx = px(x), cy = px(y), bob = Math.sin(stepPhase) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx, cy + 13, 12, 4.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = pajama; ctx.beginPath(); ctx.roundRect(cx - 11, cy - 4 + bob, 22, 19, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = PALETTE.skin; ctx.beginPath(); ctx.arc(cx + faceX * 3, cy - 10 + bob, 9.5, 0, 7); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(cx + faceX * 2, cy - 14 + bob, 9, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#16213f';
  ctx.beginPath(); ctx.arc(cx + faceX * 6 - faceY * 3.5, cy - 10 + bob + faceY * 3, 1.7, 0, 7); ctx.arc(cx + faceX * 6 + faceY * 3.5, cy - 10 + bob + faceY * 3, 1.7, 0, 7); ctx.fill();
  if (label) labelPill(ctx, label, cx, cy - 34, labelBg, '#fff', 11);
}
export function drawKosScene(ctx, state) {
  ctx.fillStyle = PALETTE.night; ctx.fillRect(0, 0, CANVAS.mazeWidth, CANVAS.height);
  drawRoomsAndCorridors(ctx, state);
  drawProps(ctx, state);
  drawWcAndStart(ctx, state);
  drawGateAndSandals(ctx, state);
  drawFlashlightCone(ctx, state);
  const ibu = state.ibu;
  drawCharacter(ctx, ibu.x, ibu.y, ibu.faceX, ibu.faceY, PALETTE.ibuDress, '#3a3a3a', state.time * 7, 'IBU KOS + SENTER', '#a4133c');
  ctx.fillStyle = '#fff7ae'; ctx.beginPath(); ctx.arc(px(ibu.x) + ibu.faceX * 16, px(ibu.y) + ibu.faceY * 16, 5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6d00'; ctx.stroke();
  const p = state.player;
  drawCharacter(ctx, p.x, p.y, p.faceX, p.faceY, PALETTE.playerPajama, '#201408', p.stepPhase, 'KAMU', '#8a6d00');
  // Gentle night vignette at the edges only — corridors stay bright.
  const vg = ctx.createRadialGradient(432, 240, 300, 432, 240, 640);
  vg.addColorStop(0, 'rgba(6,10,28,0)'); vg.addColorStop(1, 'rgba(6,10,28,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, CANVAS.mazeWidth, CANVAS.height);
  if (state.message && state.time - state.messageAt < 2.6) labelPill(ctx, state.message, 432, 34, 'rgba(10,16,36,0.92)', '#ffe27a', 17);
  if (state.caughtFlash > 0) {
    ctx.fillStyle = `rgba(255,30,50,${Math.min(0.45, state.caughtFlash)})`; ctx.fillRect(0, 0, CANVAS.mazeWidth, CANVAS.height);
    labelPill(ctx, 'KETAHUAN IBU KOS! +15 detik', 432, 240, '#c0392b', '#fff', 30);
  }
}

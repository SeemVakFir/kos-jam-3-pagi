// Kos Jam 3 Pagi — main loop and run state.
// 3am, stomach emergency: cross the kos corridor maze to the glowing WC,
// shut the corridor gate to reroute the landlady, throw sandals to distract
// her flashlight, don't wake the cats in the dead ends. Timed and counted.
import { CANVAS, LEVELS, PLAYER } from './config.js';
import { corridorDeadEnds, findCorridorPath, generateKosMaze, isCorridor, makeSeededRandom, randomCorridorCell } from './mazeGenerator.js';
import { createIbuKos, playerCaughtInFlashlightCone, sendIbuToInvestigate, updateIbuKosPatrol } from './ibuKosPatrol.js';
import { placeGateOnMainRoute, throwSandalAhead, toggleGateIfPlayerBeside, updateSandalFlight } from './routeTools.js';
import { revealAroundPlayer } from './minimapFog.js';
import { drawKosScene } from './kosCorridorRenderer.js';
import { drawHudPanel, drawTitleOverlay, drawWinOverlay } from './hudCounters.js';
import { createInput } from './inputKeys.js';
import { playCatMeow, playCaughtSting, playFootstep, playGateClang, playSandalSlap, playSandalThrow, playToiletFlushWin, toggleMute, unlockAudio } from './audioSynth.js';
import { stageScreenshotScene } from './shotStaging.js';

export function createNightState(levelIndex) {
  const level = LEVELS[levelIndex];
  const maze = generateKosMaze(level.seed, level.loops);
  const rand = makeSeededRandom(level.seed * 7 + 3);
  const ends = corridorDeadEnds(maze)
    .filter((c) => c.x > 1 && c.x < 25 && c.y > 1 && c.y < 13 && Math.hypot(c.x - maze.start.x, c.y - maze.start.y) > 4 && Math.hypot(c.x - maze.wc.x, c.y - maze.wc.y) > 3)
    .sort(() => rand() - 0.5);
  // Hiding alcoves sit near the middle of the main route (the tense moment);
  // if dead ends run short, a laundry basket still stands in a side corridor.
  const route = findCorridorPath(maze, maze.start, maze.wc) || [];
  const routeMid = route[Math.floor(route.length / 2)] || { x: 13, y: 7 };
  while (ends.length < level.cats + 7) ends.push(randomCorridorCell(maze, rand, maze.start, 6));
  const alcovePool = ends.slice(level.cats).sort((a, b) =>
    Math.hypot(a.x - routeMid.x, a.y - routeMid.y) - Math.hypot(b.x - routeMid.x, b.y - routeMid.y));
  const state = {
    level, levelIndex, maze, rand, screen: 'title', time: 0,
    player: { x: maze.start.x + 0.5, y: maze.start.y + 0.5, faceX: 1, faceY: 0, stepPhase: 0, cellX: maze.start.x, cellY: maze.start.y },
    ibu: createIbuKos(maze, rand, level.ibuSpeed),
    gate: placeGateOnMainRoute(maze),
    cats: ends.slice(0, level.cats).map((c) => ({ ...c, meowAt: -99 })),
    alcoves: alcovePool.slice(0, 2),
    decor: alcovePool.slice(2, 7).map((c, i) => ({ ...c, kind: i % 2 ? 'jemuran' : 'galon', color: ['#ff8fab', '#7bd3f7', '#ffe27a'][i % 3] })),
    explored: new Set(), runSeconds: 0, steps: 0, caughtCount: 0,
    sandalsLeft: level.sandals, sandalFlight: null, landedSandals: [], noiseRing: null,
    kebelet: 12, score: 0, message: '', messageAt: -99, caughtFlash: 0, graceTimer: 0, footTimer: 0,
  };
  revealAroundPlayer(state);
  return state;
}
function say(state, text) { state.message = text; state.messageAt = state.time; }
function circleHitsWall(state, x, y) {
  const r = PLAYER.radius;
  for (const [cx, cy] of [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]]) {
    const cellX = Math.floor(cx), cellY = Math.floor(cy);
    if (!isCorridor(state.maze, cellX, cellY)) return true;
    if (state.gate.closed && state.gate.x === cellX && state.gate.y === cellY) return true;
  }
  return false;
}
function movePlayer(state, dt, dir) {
  const p = state.player;
  if (!dir.dx && !dir.dy) return;
  p.faceX = dir.dx; p.faceY = dir.dy;
  const speed = PLAYER.speed * (state.kebelet > 85 ? 1.18 : 1); // desperation legs
  const nx = p.x + dir.dx * speed * dt, ny = p.y + dir.dy * speed * dt;
  if (!circleHitsWall(state, nx, p.y)) p.x = nx;
  if (!circleHitsWall(state, p.x, ny)) p.y = ny;
  p.stepPhase += dt * 11;
  state.footTimer -= dt;
  if (state.footTimer <= 0) { playFootstep(); state.footTimer = 0.27; }
  const cellX = Math.floor(p.x), cellY = Math.floor(p.y);
  if (cellX !== p.cellX || cellY !== p.cellY) { p.cellX = cellX; p.cellY = cellY; state.steps++; }
}
function checkCatsAndCaught(state) {
  for (const cat of state.cats) {
    if (state.time - cat.meowAt > 7 && Math.hypot(state.player.x - (cat.x + 0.5), state.player.y - (cat.y + 0.5)) < 1.35) {
      cat.meowAt = state.time; playCatMeow();
      say(state, 'MEONG!! Kucing bangun — ibu kos datang!');
      sendIbuToInvestigate(state, { x: cat.x, y: cat.y });
    }
  }
  if (state.graceTimer <= 0 && playerCaughtInFlashlightCone(state)) {
    state.caughtCount++;
    state.runSeconds += PLAYER.caughtPenaltySeconds;
    state.caughtFlash = 0.9; state.graceTimer = 2.5;
    state.player.x = state.maze.start.x + 0.5; state.player.y = state.maze.start.y + 0.5;
    state.player.cellX = state.maze.start.x; state.player.cellY = state.maze.start.y;
    state.ibu.mode = 'patrol'; state.ibu.path = null;
    playCaughtSting();
    say(state, 'Ketahuan! Balik ke kamar, +15 detik.');
  }
}
export function updateNight(state, dt, dir) {
  state.time += dt;
  if (state.caughtFlash > 0) state.caughtFlash -= dt;
  if (state.noiseRing) state.noiseRing.t += dt;
  if (state.screen !== 'play') return;
  state.runSeconds += dt;
  state.kebelet = Math.min(100, state.kebelet + dt * 1.05);
  if (state.graceTimer > 0) state.graceTimer -= dt;
  movePlayer(state, dt, dir);
  revealAroundPlayer(state);
  const slapCell = updateSandalFlight(state, dt);
  if (slapCell) { playSandalSlap(); say(state, 'PLAK! Ibu kos investigasi bunyi sandal.'); sendIbuToInvestigate(state, slapCell); }
  updateIbuKosPatrol(state, dt);
  checkCatsAndCaught(state);
  if (Math.floor(state.player.x) === state.maze.wc.x && Math.floor(state.player.y) === state.maze.wc.y) {
    state.screen = 'win';
    state.score = Math.max(100, Math.round(5000 - state.runSeconds * 20 - state.steps * 2 - state.caughtCount * 400 + state.sandalsLeft * 150));
    playToiletFlushWin();
  }
}
function bootBrowserGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let state = createNightState(0);
  const shot = new URLSearchParams(location.search).get('shot');
  const staged = shot ? stageScreenshotScene(state, Number(shot)) : null;
  const input = createInput((action) => {
    unlockAudio();
    if (action === 'mute') { say(state, toggleMute() ? 'Suara mati.' : 'Suara nyala.'); return; }
    if (action === 'confirm') {
      if (state.screen === 'title') { state.screen = 'play'; say(state, 'Jinjit… jangan masuk senter ibu kos!'); }
      else if (state.screen === 'win') { state = createNightState((state.levelIndex + 1) % LEVELS.length); state.screen = 'play'; }
      return;
    }
    if (action === 'restart') { const idx = state.levelIndex; state = createNightState(idx); state.screen = 'play'; return; }
    if (state.screen !== 'play') return;
    if (action === 'gate') { const msg = toggleGateIfPlayerBeside(state); if (msg) { say(state, msg); playGateClang(); } }
    if (action === 'sandal') { const msg = throwSandalAhead(state); if (msg) { say(state, msg); playSandalThrow(); } }
  });
  window.__kosJam3Pagi = { get state() { return state; }, updateNight, createNightState };
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!staged) updateNight(state, dt, input.direction());
    ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
    drawKosScene(ctx, state);
    drawHudPanel(ctx, state);
    if (state.screen === 'title') drawTitleOverlay(ctx, state);
    if (state.screen === 'win') drawWinOverlay(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
if (typeof document !== 'undefined') bootBrowserGame();

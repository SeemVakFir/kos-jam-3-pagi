// All sound is synthesized with Web Audio — no audio files, no network.
let ctx = null, muted = false;
export function unlockAudio() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } if (ctx?.state === 'suspended') ctx.resume(); }
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination); osc.start(t); osc.stop(t + dur + 0.02);
}
export const playFootstep = () => tone(140 + Math.random() * 40, 0.06, 'triangle', 0.035);
export const playGateClang = () => { tone(220, 0.25, 'square', 0.06, 90); tone(660, 0.18, 'triangle', 0.05); };
export const playSandalThrow = () => tone(700, 0.22, 'sine', 0.07, 180);
export const playSandalSlap = () => tone(180, 0.12, 'square', 0.1, 70);
export const playCatMeow = () => tone(620, 0.35, 'sawtooth', 0.045, 980);
export const playCaughtSting = () => { tone(880, 0.3, 'square', 0.12); tone(880, 0.3, 'square', 0.12, null, 0.18); tone(1174, 0.5, 'square', 0.12, null, 0.36); };
export const playToiletFlushWin = () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, null, i * 0.13)); tone(120, 1.1, 'sine', 0.08, 60, 0.2); };

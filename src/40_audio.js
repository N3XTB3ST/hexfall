// =====================================================================
//  AUDIO - synthesised effects and a generative night song per constellation
// =====================================================================
function buzz(ms) { if (!save.sound) return; try { if (window.HexBridge && window.HexBridge.vibrate) window.HexBridge.vibrate(ms); else if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); } catch (e) { } }
let AC = null, master = null, sfxBus = null, musBus = null, noiseBuf = null; const lastSnd = {};
function musGain() { if (AC && musBus) musBus.gain.setTargetAtTime(save.sound && save.music ? 0.17 : 0, AC.currentTime, 0.05); }
function audioInit() {
  if (AC) { if (AC.state !== 'running') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = 0.6; const comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
  sfxBus = AC.createGain(); sfxBus.connect(master); musBus = AC.createGain(); musBus.gain.value = save.sound && save.music ? 0.17 : 0;
  const dl = AC.createDelay(1); dl.delayTime.value = 0.37; const fb = AC.createGain(); fb.gain.value = 0.42; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
  musBus.connect(master); musBus.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
  noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function ok(name, gap) { if (!AC || !save.sound) return false; const n = AC.currentTime; if (lastSnd[name] && n - lastSnd[name] < gap) return false; lastSnd[name] = n; return true; }
function tone(type, f0, f1, dur, vol, delay, bus) {
  const t = AC.currentTime + (delay || 0); const o = AC.createOscillator(), g = AC.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, ft, f0, f1, delay) {
  const t = AC.currentTime + (delay || 0); const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = ft;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); const g = AC.createGain(); g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + dur + 0.05);
}
const SFX = {
  launch() { if (!ok('launch', 0.1)) return; tone('sawtooth', 160, 620, 0.2, 0.22); noise(0.35, 0.25, 'bandpass', 600, 4000); },
  stretch(k) { if (!ok('stretch', 0.07)) return; tone('triangle', 200 + k * 260, 210 + k * 270, 0.06, 0.05); },
  hit(m, v) {
    if (!ok('hit' + m, 0.05)) return;
    if (m === 'wood') { noise(0.14, 0.35 * v, 'lowpass', 1400, 250); tone('square', 150, 80, 0.09, 0.09 * v); }
    else if (m === 'stone') { tone('sine', 120, 50, 0.2, 0.45 * v); noise(0.1, 0.25 * v, 'lowpass', 700, 150); }
    else if (m === 'spring') { } else { tone('triangle', 2200, 1500, 0.14, 0.12 * v); noise(0.12, 0.18 * v, 'highpass', 3500, 7000); }
  },
  brk(m) {
    if (!ok('brk' + m, 0.06)) return;
    if (m === 'ice') { for (let i = 0; i < 4; i++) tone('triangle', 1800 + Math.random() * 1800, 1200, 0.15, 0.08, i * 0.03); noise(0.3, 0.25, 'highpass', 3000, 8000); }
    else if (m === 'stone') { noise(0.45, 0.5, 'lowpass', 900, 80); tone('sine', 90, 40, 0.3, 0.35); } else { noise(0.3, 0.45, 'bandpass', 900, 200); tone('square', 110, 60, 0.15, 0.12); }
  },
  pop() { if (!ok('pop', 0.05)) return; tone('sine', 760, 110, 0.28, 0.35); tone('square', 380, 90, 0.16, 0.08); noise(0.18, 0.2, 'bandpass', 1800, 300); [1568, 2093].forEach((f, i) => tone('triangle', f, f, 0.3, 0.06, 0.12 + i * 0.08)); },
  boom() { if (!ok('boom', 0.08)) return; noise(1.1, 0.8, 'lowpass', 2400, 60); tone('sine', 95, 28, 0.8, 0.7); tone('sawtooth', 60, 30, 0.5, 0.15); },
  ability(k) { if (!ok('ab', 0.1)) return; tone('square', 500 * k, 1300 * k, 0.14, 0.13); tone('sine', 900 * k, 1800 * k, 0.2, 0.1, 0.04); },
  voidOpen() { if (!ok('void', 0.2)) return; tone('sine', 300, 40, 1.4, 0.4); tone('sawtooth', 80, 30, 1.3, 0.12); noise(1.3, 0.2, 'bandpass', 2000, 100); },
  fire() { if (!ok('fire', 0.25)) return; noise(0.6, 0.25, 'bandpass', 2500, 600); for (let i = 0; i < 5; i++) noise(0.03, 0.2, 'highpass', 3000, 5000, Math.random() * 0.5); },
  freeze() { if (!ok('freeze', 0.2)) return; for (let i = 0; i < 6; i++) tone('triangle', 2400 + i * 300, 3200 + i * 200, 0.25, 0.07, i * 0.04); noise(0.5, 0.2, 'highpass', 5000, 9000); },
  swell() { if (!ok('swell', 0.2)) return; tone('sine', 90, 45, 0.6, 0.5); tone('sawtooth', 140, 60, 0.5, 0.1); },
  wisp() { if (!ok('wisp', 0.2)) return; tone('sine', 600, 1400, 0.25, 0.15); tone('sine', 1400, 500, 0.3, 0.1, 0.2); },
  warp() { if (!ok('warp', 0.15)) return; tone('sine', 200, 1600, 0.3, 0.2); tone('triangle', 1600, 200, 0.3, 0.1, 0.1); },
  snap() { if (!ok('snap', 0.08)) return; noise(0.08, 0.4, 'highpass', 2000, 4000); tone('square', 300, 120, 0.06, 0.1); },
  spring() { if (!ok('spring', 0.1)) return; tone('sine', 180, 620, 0.18, 0.25); tone('sine', 620, 300, 0.2, 0.1, 0.15); },
  shard() { if (!ok('shard', 0.05)) return; [1320, 1760, 2640].forEach((f, i) => tone('triangle', f, f, 0.18, 0.1, i * 0.05)); },
  combo(n) { if (!ok('combo', 0.05)) return; tone('square', 440 * Math.pow(1.19, n), 880 * Math.pow(1.19, n), 0.15, 0.1); },
  thunder() { if (!ok('thunder', 1)) return; noise(2.4, 0.55, 'lowpass', 600, 45, 0.25); tone('sine', 55, 28, 1.6, 0.35, 0.3); },
  fizz() { if (!ok('fizz', 0.1)) return; noise(0.3, 0.12, 'highpass', 2000, 6000); },
  win() { if (!AC || !save.sound) return;[523, 659, 784, 1047, 1319].forEach((f, i) => { tone('square', f, f, 0.16, 0.12, i * 0.11); tone('triangle', f / 2, f / 2, 0.2, 0.1, i * 0.11); }); },
  lose() { if (!AC || !save.sound) return;[392, 330, 277, 196].forEach((f, i) => tone('triangle', f, f * 0.94, 0.3, 0.2, i * 0.22)); },
  click() { if (!ok('click', 0.03)) return; tone('triangle', 880, 1320, 0.06, 0.1); },
  star(i) { if (!AC || !save.sound) return; tone('triangle', 880 * Math.pow(1.26, i), 1760 * Math.pow(1.26, i), 0.25, 0.18); noise(0.2, 0.1, 'highpass', 5000, 9000); },
  taunt() { if (!AC || !save.sound) return;[0, 1, 2].forEach(i => tone('square', 520 + i * 90, 700 + i * 90, 0.07, 0.05, 0.3 + i * 0.09)); },
  home() { if (!ok('home', 0.08)) return;[1047, 1568, 2093].forEach((f, i) => tone('sine', f, f * 1.01, 0.5, 0.07, i * 0.07)); },
  type() { if (!ok('type', 0.04)) return; tone('triangle', 1400 + Math.random() * 300, 1300, 0.03, 0.03); }
};
// each constellation hums in its own key and mode
const MODES = [
  { root: 45, chords: [0, -4, -2, -7], scale: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], beat: 0.42 },   // Emberwood: warm pentatonic
  { root: 43, chords: [0, -2, -5, -4], scale: [0, 3, 5, 7, 10, 12, 15, 17, 19, 22], beat: 0.38 },  // Hollows: minor, quicker
  { root: 47, chords: [0, -3, -5, -8], scale: [0, 2, 7, 9, 12, 14, 19, 21, 24, 26], beat: 0.5 },   // Frostreach: open and slow
  { root: 41, chords: [0, 1, -4, -2], scale: [0, 1, 5, 7, 8, 12, 13, 17, 19, 20], beat: 0.44 }     // Hexmoon: phrygian
];
let musT = 0, musStep = 0, musMode = 0;
function musicTick() {
  if (!AC || !save.sound || !save.music || AC.state !== 'running') return; const now = AC.currentTime; if (musT < now) musT = now + 0.05;
  const M = MODES[musMode];
  while (musT < now + 0.4) {
    const step = musStep++; const beat = M.beat;
    if (step % 16 === 0) { const root = M.root + M.chords[(step / 16 | 0) % 4]; [0, 7, 12].forEach(k => { const f = 440 * Math.pow(2, (root + k - 69) / 12); tone('triangle', f, f, beat * 15, 0.05, musT - now, musBus); }); }
    if (Math.random() < 0.5) { const n = M.scale[(Math.random() * M.scale.length) | 0]; const f = 440 * Math.pow(2, (M.root + 12 + n - 69) / 12); tone('sine', f, f * 1.001, 0.9, 0.085, musT - now, musBus); }
    if (step % 8 === 4 && Math.random() < 0.6) { const n = M.scale[(Math.random() * 4) | 0]; const f = 440 * Math.pow(2, (M.root + 24 + n - 69) / 12); tone('triangle', f, f, 0.35, 0.03, musT - now, musBus); }
    musT += beat;
  }
}

// =====================================================================
//  BACKDROP - a sky per night, a landscape per constellation
// =====================================================================
const WXD = {
  clear: { sky: ['#070618', '#15114a', '#2c2172'], glow: '#5a48c8', moon: 'full', moonCol: '#fff6d8', stars: 1, mote: 'firefly', wname: 'CLEAR NIGHT' },
  dusk: { sky: ['#120a2e', '#3a1654', '#b8425a'], glow: '#ff8a4a', moon: 'low', moonCol: '#ffd9a0', stars: 0.55, mote: 'firefly', wname: 'DUSK' },
  dawn: { sky: ['#101a40', '#3a3a7a', '#e88a7a'], glow: '#ffc890', moon: 'faint', moonCol: '#fff0e0', stars: 0.3, mote: 'pollen', wname: 'FIRST LIGHT' },
  fog: { sky: ['#0c1024', '#1c2440', '#3a4660'], glow: '#7a8aa8', moon: 'full', moonCol: '#dfe8ff', stars: 0.25, mote: 'mist', clouds: 0.5, wname: 'FOG' },
  rain: { sky: ['#080a1c', '#141c38', '#243050'], glow: '#3a4a78', moon: 'hidden', stars: 0.1, mote: 'rain', clouds: 1, wname: 'RAIN' },
  storm: { sky: ['#07061a', '#15123a', '#2a2058'], glow: '#5a3a98', moon: 'hidden', stars: 0, mote: 'rain', clouds: 1, lightning: 1, wname: 'STORM' },
  snow: { sky: ['#0a1030', '#1a2a5a', '#4a6a9a'], glow: '#9ac8f0', moon: 'full', moonCol: '#eaf6ff', stars: 0.6, mote: 'snow', wname: 'SNOWFALL' },
  frost: { sky: ['#081028', '#12305a', '#2a6a8a'], glow: '#7fe0f0', moon: 'full', moonCol: '#dffaff', stars: 1, mote: 'glint', wname: 'HARD FROST' },
  aurora: { sky: ['#050a1e', '#0a2040', '#14405a'], glow: '#3ac0a0', moon: 'faint', moonCol: '#e0fff0', stars: 1, mote: 'glint', aurora: 1, wname: 'AURORA' },
  eclipse: { sky: ['#05040f', '#120a2a', '#2a1248'], glow: '#7a3ac8', moon: 'eclipse', moonCol: '#e8d0ff', stars: 1, mote: 'hex', wname: 'ECLIPSE' },
  hexdusk: { sky: ['#0c0620', '#2a0f4a', '#7a2a8a'], glow: '#e060c0', moon: 'low', moonCol: '#f0b0ff', stars: 0.6, mote: 'hex', wname: 'HEXLIGHT' },
  blood: { sky: ['#0c0410', '#2a0818', '#6a1420'], glow: '#ff4a3a', moon: 'blood', moonCol: '#ff7a5a', stars: 0.4, mote: 'ember', wname: 'BLOOD MOON' }
};
const GROUNDS = [['#2a5a4a', '#14302e', '#0c1a22', '#7dffb0'], ['#3a3458', '#1e1a36', '#100e22', '#ff9ac0'], ['#dff4ff', '#5a7aa8', '#1a2a4a', '#ffffff'], ['#3a2060', '#1c0f38', '#0c0620', '#d48cff']];
let bd = { wx: 'clear', ch: 0, seed: 1, d: WXD.clear }, bgFar = null, bgNear = null, groundTex = null, GTM = 0, twinkles = [], motes = [], bolt = null, boltT = 5, shootT = 4, shoot = null;
function setBackdrop(wx, ch, seed) { bd = { wx, ch, seed, d: WXD[wx] || WXD.clear }; musMode = ch; bakeBackdrop(); }

function ridge(R, ch, x, amp, f) {
  // height profile in 0..1 for a chapter's skyline
  const s1 = Math.sin(x * f + R.a), s2 = Math.sin(x * f * 2.3 + R.b), s3 = Math.sin(x * f * 5.1 + R.c);
  if (ch === 0) return amp * (0.55 + 0.3 * s1 + 0.15 * s2);
  if (ch === 1) return amp * (0.5 + 0.28 * Math.abs(s1) + 0.22 * (Math.abs((x * f * 1.7 + R.b) % 2 - 1)) + 0.08 * s3);
  if (ch === 2) return amp * (0.25 + 0.75 * Math.pow(Math.abs(Math.sin(x * f * 0.9 + R.a)), 0.7) * (0.7 + 0.3 * s2));
  return amp * (0.45 + 0.25 * s1 + 0.12 * s2);
}
function bakeBackdrop() {
  if (!W) return; const d = bd.d, R = rng(bd.seed * 977 + strSeed(bd.wx)), ch = bd.ch, gy = groundY;
  bgFar = mkCanvas(W, H); let g = bgFar.getContext('2d'); g.imageSmoothingEnabled = false;
  let gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, d.sky[0]); gr.addColorStop(0.55, d.sky[1]); gr.addColorStop(1, d.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // nebula and baked stars
  g.globalCompositeOperation = 'lighter';
  if (d.stars >= 0.5) for (let i = 0; i < 6; i++) { const c = rgbOf(pick([d.glow, '#b96bff', '#3a6aff'])); g.globalAlpha = 0.11; g.drawImage(glowSprite(c.join(',')), R() * W - W * 0.25, R() * gy * 0.6 - W * 0.2, W * (0.3 + R() * 0.3), W * (0.25 + R() * 0.2)); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const ns = Math.round(240 * d.stars * (W * H) / (1280 * 720));
  for (let i = 0; i < ns; i++) { const y = Math.pow(R(), 1.5) * gy * 0.9, s = (0.6 + R() * 1.4) * DPR; g.fillStyle = 'rgba(255,' + (235 + R() * 20 | 0) + ',' + (220 + R() * 35 | 0) + ',' + (0.2 + R() * 0.6) + ')'; g.font = 'bold ' + Math.round(s * 5.5 + 4 * DPR) + 'px ' + FONT; g.fillText(pick(['.', '.', '.', "'", '+', '*', ':']), R() * W, y); }
  // horizon glow
  g.save(); g.translate(W / 2, gy); g.scale(1, 0.5); gr = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.62); gr.addColorStop(0, rgba(d.glow, 0.6)); gr.addColorStop(1, rgba(d.glow, 0)); g.fillStyle = gr; g.fillRect(-W, -W, W * 2, W * 2); g.restore();
  // moon
  const mc = d.moonCol || '#ffffff', mrgb = rgbOf(mc).join(',');
  if (d.moon !== 'hidden') {
    const low = d.moon === 'low', big = d.moon === 'blood'; const mx = W * (low ? 0.68 : 0.8), my = low ? gy - H * 0.17 : H * 0.2, mr = H * (low ? 0.11 : big ? 0.12 : 0.08);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = d.moon === 'faint' ? 0.25 : 0.55; g.drawImage(glowSprite(mrgb), mx - mr * 3.6, my - mr * 3.6, mr * 7.2, mr * 7.2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (d.moon === 'eclipse') {
      g.strokeStyle = '#ffffff'; g.lineWidth = mr * 0.09; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.stroke(); g.fillStyle = '#04030c'; g.beginPath(); g.arc(mx, my, mr * 0.97, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; star4(g, mx + mr * 0.72, my - mr * 0.68, mr * 0.3, 0.2); g.fill();
    } else if (d.moon === 'faint') {
      g.fillStyle = rgba(mc, 0.55); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill(); g.fillStyle = d.sky[1]; g.beginPath(); g.arc(mx + mr * 0.42, my - mr * 0.12, mr * 0.92, 0, TAU); g.fill();
    } else {
      gr = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, mc); gr.addColorStop(1, big ? '#a81a1a' : mix(mc, d.sky[2], 0.35));
      g.fillStyle = gr; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.arc(mx, my, mr * 0.97, 0, TAU); g.clip(); typeGrid(g, mx - mr, my - mr, mr * 2, mr * 2, mr * 0.4, big ? '#5a0a0a' : mix(mc, d.sky[1], 0.75), (i, j, nx, ny) => { const u = (i + 0.5) / nx * 2 - 1, v = (j + 0.5) / ny * 2 - 1, q = Math.hypot(u + 0.3, v + 0.3); return [q < 0.45 ? '.' : q < 0.8 ? ':' : q < 1.05 ? 'o' : q < 1.3 ? 'O' : '@', 0.3 + Math.min(0.6, q * 0.42)]; }, 0.75); g.restore();
      g.fillStyle = big ? 'rgba(90,10,10,0.22)' : 'rgba(60,60,110,0.13)'; for (let i = 0; i < 7; i++) { const a = R() * TAU, k = R() * mr * 0.7; g.beginPath(); g.arc(mx + Math.cos(a) * k, my + Math.sin(a) * k, mr * (0.08 + R() * 0.14), 0, TAU); g.fill(); }
    }
  }
  // clouds
  if (d.clouds) { const cc = mix(d.sky[1], '#000000', 0.35); for (let i = 0; i < 9 * d.clouds; i++) { const cx = R() * W, cy = R() * gy * 0.42, cw = W * (0.1 + R() * 0.14); g.fillStyle = cc; g.globalAlpha = 0.5; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(cx + (R() - 0.5) * cw * 1.6, cy + (R() - 0.5) * cw * 0.25, cw * (0.3 + R() * 0.3), cw * (0.12 + R() * 0.1), 0, 0, TAU); g.fill(); } g.globalAlpha = 0.5; g.fillStyle = mix(d.sky[1], '#ffffff', 0.35); g.font = 'bold ' + Math.round(H * 0.032) + 'px ' + FONT; g.textAlign = 'center'; for (let k = 0; k < 4; k++) g.fillText(pick(['~~~~~', '~-~~-~~', '-~~~-', '~~ ~~~']), cx + (R() - 0.5) * cw * 1.4, cy + (R() - 0.5) * cw * 0.3); } g.globalAlpha = 1; }
  // far skyline
  const Ra = { a: R() * 6, b: R() * 6, c: R() * 6 }, far = mix(d.sky[2], d.sky[0], 0.55), amp = H * (ch === 2 ? 0.3 : ch === 1 ? 0.2 : 0.14), base = gy - H * 0.04;
  const sky = g, farL = mkCanvas(W, H); g = farL.getContext('2d');
  g.fillStyle = far; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W; x += 6) g.lineTo(x, base - ridge(Ra, ch, x / W * 9, amp, 1));
  g.lineTo(W, H); g.closePath(); g.fill();
  if (ch === 2) { g.fillStyle = 'rgba(235,248,255,0.5)'; for (let x = 0; x <= W; x += 6) { const hh = ridge(Ra, ch, x / W * 9, amp, 1); if (hh > amp * 0.72) g.fillRect(x, base - hh, 6, (hh - amp * 0.72) * 0.6); } }
  if (ch === 3) for (let i = 0; i < 7; i++) { const x = (i + 0.2 + R() * 0.6) / 7 * W, h = H * (0.16 + R() * 0.2), w = H * (0.018 + R() * 0.014); g.fillStyle = far; g.beginPath(); g.moveTo(x - w, base); g.lineTo(x - w * 0.6, base - h); g.lineTo(x, base - h - w * 3); g.lineTo(x + w * 0.6, base - h); g.lineTo(x + w, base); g.fill(); g.fillStyle = rgba('#e060ff', 0.7); for (let k = 0; k < 3; k++) if (R() < 0.7) g.fillRect(x - w * 0.15, base - h * (0.35 + k * 0.25), w * 0.3, w * 0.5); }

  typeLayer(farL, H * 0.03, mix(far, ch === 2 ? '#ffffff' : d.glow, 0.6), { seed: bd.seed + 1, ghost: 0.5, a: 0.75, fade: 0.07 }); sky.drawImage(farL, 0, 0);

  crunch(bgFar, 18, DPR * 2);
  // near skyline with props, wider than the screen so it can drift
  const NW = Math.ceil(W * 1.3); bgNear = mkCanvas(NW, H); g = bgNear.getContext('2d'); g.imageSmoothingEnabled = false;
  const near = mix(d.sky[2], INK, 0.7), Rb = { a: R() * 6, b: R() * 6, c: R() * 6 }, amp2 = H * 0.07, base2 = gy - H * 0.005; const hgt = x => base2 - ridge(Rb, ch === 2 ? 0 : ch, x / W * 7, amp2, 1);
  g.fillStyle = near; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= NW; x += 6) g.lineTo(x, hgt(x)); g.lineTo(NW, H); g.closePath(); g.fill();
  const np = Math.round(NW / (H * 0.075));
  for (let i = 0; i < np; i++) {
    const x = (i + R()) / np * NW, y = hgt(x) + 4, s = H * (0.045 + R() * 0.075); g.fillStyle = near; g.strokeStyle = near;
    if (ch === 0 || (ch === 2 && R() < 0.45)) { // pines
      for (let k = 0; k < 3; k++) { const ty = y - s * (0.25 + k * 0.3), tw = s * (0.42 - k * 0.1); g.beginPath(); g.moveTo(x - tw, ty); g.lineTo(x, ty - s * 0.5); g.lineTo(x + tw, ty); g.fill(); }
      g.fillRect(x - s * 0.04, y - s * 0.3, s * 0.08, s * 0.3);
      if (ch === 0 && R() < 0.3) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.drawImage(glowSprite('255,190,90'), x - s * 0.5, y - s * 0.75, s * 0.5, s * 0.5); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffe0a0'; g.fillRect(x - s * 0.27, y - s * 0.52, DPR * 2, DPR * 2); }
      if (ch === 2) { g.fillStyle = 'rgba(235,248,255,0.35)'; g.beginPath(); g.moveTo(x - s * 0.22, y - s * 0.85); g.lineTo(x, y - s * 1.35); g.lineTo(x + s * 0.05, y - s * 0.85); g.fill(); }
    } else if (ch === 1) { // dead trees and standing stones
      if (R() < 0.6) { g.lineWidth = s * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 0.05, y - s * 0.7); g.lineTo(x - s * 0.22, y - s * 1.05); g.moveTo(x + s * 0.05, y - s * 0.7); g.lineTo(x + s * 0.3, y - s * 0.95); g.moveTo(x + s * 0.03, y - s * 0.45); g.lineTo(x + s * 0.26, y - s * 0.6); g.stroke(); }
      else { g.beginPath(); g.moveTo(x - s * 0.14, y); g.lineTo(x - s * 0.1, y - s * 0.6); g.lineTo(x + s * 0.06, y - s * 0.7); g.lineTo(x + s * 0.15, y); g.fill(); }
    } else if (ch === 2) { // ice shards
      g.beginPath(); g.moveTo(x - s * 0.16, y); g.lineTo(x + s * 0.05, y - s * 1.2); g.lineTo(x + s * 0.2, y); g.fill(); g.strokeStyle = 'rgba(200,240,255,0.4)'; g.lineWidth = DPR; g.beginPath(); g.moveTo(x - s * 0.16, y); g.lineTo(x + s * 0.05, y - s * 1.2); g.stroke();
    } else { // crooked hex towers
      const lean = (R() - 0.5) * 0.3; g.save(); g.translate(x, y); g.rotate(lean); g.beginPath(); g.moveTo(-s * 0.16, 0); g.lineTo(-s * 0.11, -s); g.lineTo(-s * 0.2, -s); g.lineTo(0, -s * 1.4); g.lineTo(s * 0.2, -s); g.lineTo(s * 0.11, -s); g.lineTo(s * 0.16, 0); g.fill();
      g.fillStyle = rgba('#e060ff', 0.85); if (R() < 0.8) g.fillRect(-s * 0.04, -s * 0.8, s * 0.08, s * 0.13); if (R() < 0.5) g.fillRect(-s * 0.04, -s * 0.45, s * 0.08, s * 0.13); g.restore();
    }
  }
  typeLayer(bgNear, H * 0.036, mix(near, GROUNDS[ch][3], 0.6), { seed: bd.seed + 2, ghost: 0.72, a: 0.9, fade: 0.11, ramp: ch === 0 ? ['A', 'A', '#', '%', ':', '.'] : ch === 1 ? ['#', '%', '=', ':', '.'] : ch === 2 ? ['A', '/', '#', ':', '.'] : ['H', '#', '%', ':', '.'] });
  if (d.mote === 'mist') { gr = g.createLinearGradient(0, gy - H * 0.22, 0, gy); gr.addColorStop(0, rgba(d.glow, 0)); gr.addColorStop(1, rgba(d.glow, 0.4)); g.fillStyle = gr; g.fillRect(0, gy - H * 0.22, NW, H * 0.22); }

  crunch(bgNear, 18, DPR * 2);
  // ground strip in world scale
  const G = GROUNDS[ch], GW = Math.ceil((VIEW_W + 80) * S0), GH = Math.ceil(H - gy + 2); GTM = Math.ceil(S0 * 1.2); groundTex = mkCanvas(GW, GH + GTM); g = groundTex.getContext('2d'); g.translate(0, GTM);
  gr = g.createLinearGradient(0, 0, 0, GH); gr.addColorStop(0, G[1]); gr.addColorStop(1, G[2]); g.fillStyle = gr; g.fillRect(0, 0, GW, GH);
  const Rg = rng(bd.seed + 5);
  g.font = 'bold ' + Math.round(S0 * 0.9) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  typeGrid(g, 0, S0 * 0.75, GW, Math.max(S0, GH - S0 * 0.75), S0 * 1.05, G[3], (i, j) => { const r = Rg(); if (r < 0.1 + j * 0.12) return null; return [j === 0 ? pick(['#', '#', '%', '&', '#']) : j === 1 ? pick(['%', '=', ':', '+']) : pick([':', '.', '.', ';', ',']), Math.max(0.12, 0.6 - j * 0.16)]; }, 1);
  g.fillStyle = G[0]; g.beginPath(); g.moveTo(0, S0 * 0.5);
  for (let x = 0; x <= GW; x += S0 * 0.5) g.lineTo(x, S0 * (0.42 + 0.16 * Math.sin(x / S0 * 0.9) + 0.1 * Math.sin(x / S0 * 2.3))); g.lineTo(GW, 0); g.lineTo(0, 0); g.closePath(); g.fill();
  g.fillStyle = rgba(G[3], 0.55); g.fillRect(0, 0, GW, Math.max(1.5, S0 * 0.09));
  g.strokeStyle = G[0]; g.lineCap = 'round'; g.lineWidth = Math.max(1.5, S0 * 0.11);
  if (ch === 0) for (let x = 0; x < GW; x += S0 * (0.5 + Rg() * 0.9)) { const h = S0 * (0.3 + Rg() * 0.6), ln = (Rg() - 0.5) * S0 * 0.5; g.strokeStyle = Rg() < 0.2 ? rgba(G[3], 0.8) : G[0]; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x, -h * 0.6, x + ln, -h); g.stroke(); }
  else if (ch === 1) for (let x = 0; x < GW; x += S0 * (2 + Rg() * 5)) { g.fillStyle = G[0]; g.beginPath(); g.ellipse(x, 0, S0 * (0.3 + Rg() * 0.5), S0 * (0.2 + Rg() * 0.25), 0, Math.PI, 0); g.fill(); }
  else if (ch === 2) { g.fillStyle = '#ffffff'; for (let x = 0; x < GW; x += S0 * (1.5 + Rg() * 3)) { g.beginPath(); g.ellipse(x, 0, S0 * (0.8 + Rg() * 1.2), S0 * (0.15 + Rg() * 0.2), 0, Math.PI, 0); g.fill(); } }
  else for (let x = 0; x < GW; x += S0 * (3 + Rg() * 6)) { g.strokeStyle = rgba(G[3], 0.6); g.lineWidth = Math.max(1, S0 * 0.07); g.beginPath(); let cx = x, cy = S0 * 0.3; g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (Rg() - 0.5) * S0 * 1.6; cy += S0 * (0.3 + Rg() * 0.5); g.lineTo(cx, cy); } g.stroke(); }

  g.font = 'bold ' + Math.round(S0 * 0.95) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; const turf = [['"', "'", ',', 'v', 'w', '"'], ['.', '_', 'o', ',', '.'], ['*', '~', '_', '.', '~'], ['^', 'x', '+', '.', '^']][ch];
  for (let x = S0 * 0.3; x < GW; x += S0 * 0.62) { if (Rg() < 0.25) continue; g.globalAlpha = 0.5 + Rg() * 0.5; g.fillStyle = Rg() < 0.3 ? G[3] : mix(G[0], G[3], 0.45); g.fillText(pick(turf), x, -S0 * 0.12 + Rg() * S0 * 0.2); } g.globalAlpha = 1;

  crunch(groundTex, 18, DPR * 2);
  // live sky bits
  twinkles = []; const nt = Math.round(46 * d.stars); for (let i = 0; i < nt; i++) twinkles.push({ x: R(), y: Math.pow(R(), 1.4) * 0.8, s: 0.35 + R() * 0.5, ph: R() * 6, sp: 0.8 + R() * 2.2, ch: pick(['+', '*', '.', '+', "'"]), col: pick(['#ffffff', '#fff1c0', '#c8e8ff', '#e8d0ff']) });
  const cnt = { firefly: 22, pollen: 26, snow: 80, rain: 90, mist: 7, ember: 30, hex: 20, glint: 24 }[d.mote] || 0; motes = [];
  for (let i = 0; i < cnt; i++) motes.push({ x: Math.random() * W, y: Math.random() * H, ph: Math.random() * 6, s: Math.random(), vx: rnd(-1, 1), vy: rnd(-1, 1) });
}

function drawSky(dt) {
  const d = bd.d; ctx.globalAlpha = 1; ctx.drawImage(bgFar, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  if (d.aurora) for (let b = 0; b < 3; b++) {
    const rgb = ['90,255,180', '90,200,255', '190,120,255'][b], sp = glowSprite(rgb), n = 26;
    for (let i = 0; i < n; i++) { const u = i / n, x = u * W * 1.1 - W * 0.05, y = H * (0.16 + b * 0.07) + Math.sin(u * 5 + T * 0.35 + b * 2) * H * 0.06 + Math.sin(u * 13 + T * 0.6) * H * 0.015, a = 0.1 + 0.08 * Math.sin(u * 9 - T * 0.8 + b); ctx.globalAlpha = Math.max(0, a); ctx.drawImage(sp, x - W * 0.05, y - H * 0.16, W * 0.1, H * 0.34); }
  }
  for (const s of twinkles) { const a = 0.35 + 0.65 * Math.abs(Math.sin(T * s.sp + s.ph)); drawGlyph(s.ch, s.col, s.x * W, s.y * groundY, s.s, a); }
  // a shooting star now and then
  shootT -= dt; if (shootT < 0 && d.stars >= 0.5) { shootT = rnd(5, 12); shoot = { x: rnd(0.2, 0.9) * W, y: rnd(0.05, 0.3) * H, t: 0 }; }
  if (shoot) { shoot.t += dt; const k = shoot.t / 0.7; if (k >= 1) shoot = null; else { const x = shoot.x - k * W * 0.2, y = shoot.y + k * H * 0.11; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = DPR * 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + W * 0.05, y - H * 0.028); ctx.stroke(); glowAt(x, y, U * 1.6, '255,246,216', Math.sin(k * Math.PI)); } }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // lightning
  if (d.lightning && (game.scene !== 'play' || !game.overlay)) { boltT -= dt; if (boltT < 0) { boltT = rnd(4, 10); const pts = []; let x = rnd(0.25, 0.9) * W, y = 0; while (y < groundY * 0.8) { pts.push(x, y); x += rnd(-1, 1) * W * 0.035; y += rnd(0.03, 0.09) * H; } bolt = { pts, t: 0.28 }; game.flash = Math.max(game.flash, 0.35); game.flashCol = '200,190,255'; SFX.thunder(); } }
  if (bolt) { bolt.t -= dt; if (bolt.t <= 0) bolt = null; else { ctx.globalCompositeOperation = 'lighter'; for (let p = 0; p < 2; p++) { ctx.globalAlpha = Math.min(1, bolt.t * 6) * (p ? 1 : 0.35); ctx.strokeStyle = p ? '#ffffff' : '#b8a0ff'; ctx.lineWidth = DPR * (p ? 2 : 9); ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < bolt.pts.length; i += 2) ctx.lineTo(bolt.pts[i], bolt.pts[i + 1]); ctx.stroke(); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }
  // near skyline drifts with the camera
  const ox = -(W * 0.15) - (cam.x - VIEW_W / 2) * S0 * 0.3, oy = cam.y * S0 * 0.35;
  ctx.drawImage(bgNear, clamp(ox, W - bgNear.width, 0), oy);
}
function drawGround() {
  const z = cam.z, x0 = X(-40), y0 = Y(0);
  ctx.drawImage(groundTex, x0, y0 - GTM * z, groundTex.width * z, groundTex.height * z);
  const bot = y0 + (groundTex.height - GTM) * z; if (bot < H) { ctx.fillStyle = GROUNDS[bd.ch][2]; ctx.fillRect(0, bot - 1, W, H - bot + 1); }
}
// weather in front of the world
function drawMotes(dt) {
  const d = bd.d, k = d.mote; if (!k) return; const n = QUALITY > 0 ? motes.length : motes.length >> 1; const wind = WIND;
  if (k === 'rain') {
    ctx.strokeStyle = 'rgba(170,200,255,0.38)'; ctx.lineWidth = DPR * 1.2; ctx.beginPath(); const vx = wind * H * 0.22, vy = H * 1.7, L = 0.022;
    for (let i = 0; i < n; i++) { const m = motes[i]; m.x += vx * dt; m.y += vy * dt * (0.7 + m.s * 0.6); if (m.y > groundY + 10) { m.y = -10; m.x = Math.random() * W * 1.2 - W * 0.1; } if (m.x > W + 20) m.x -= W + 40; if (m.x < -20) m.x += W + 40; ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - vx * L, m.y - vy * L); }
    ctx.stroke(); return;
  }
  if (k === 'snow') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < n; i++) { const m = motes[i]; m.x += (wind * H * 0.07 + Math.sin(T * 1.3 + m.ph) * H * 0.012) * dt; m.y += H * (0.07 + m.s * 0.09) * dt; if (m.y > groundY + 4) { m.y = -6; m.x = Math.random() * W; } if (m.x > W + 10) m.x -= W + 20; if (m.x < -10) m.x += W + 20; ctx.globalAlpha = 0.45 + m.s * 0.5; ctx.beginPath(); ctx.arc(m.x, m.y, DPR * (0.9 + m.s * 1.6), 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1; return;
  }
  if (k === 'mist') {
    for (let i = 0; i < n; i++) { const m = motes[i]; m.x += (0.012 + m.s * 0.02 + wind * 0.02) * W * dt; if (m.x > W * 1.4) m.x = -W * 0.4; const y = groundY - H * (0.05 + m.s * 0.3); ctx.globalAlpha = 0.07; ctx.drawImage(glowSprite('200,215,240'), m.x - H * 0.45, y - H * 0.2, H * 0.9, H * 0.4); }
    ctx.globalAlpha = 1; return;
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const m = motes[i];
    if (k === 'firefly') {
      m.vx += rnd(-1, 1) * dt * 2; m.vy += rnd(-1, 1) * dt * 2; m.vx = clamp(m.vx, -1, 1); m.vy = clamp(m.vy, -1, 1); m.x += (m.vx * H * 0.03 + wind * H * 0.05) * dt; m.y += m.vy * H * 0.02 * dt;
      if (m.y < groundY - H * 0.42) m.vy += dt * 4; if (m.y > groundY - 6) m.vy -= dt * 4; if (m.x > W + 10) m.x = -10; if (m.x < -10) m.x = W + 10;
      const a = Math.max(0, Math.sin(T * 1.6 + m.ph)); if (a > 0.02) { glowAt(m.x, m.y, U * 1.3, '200,255,130', a * 0.8); glowAt(m.x, m.y, U * 0.35, '255,255,220', a); }
    } else if (k === 'ember') {
      m.y -= H * (0.03 + m.s * 0.06) * dt; m.x += (Math.sin(T + m.ph) * H * 0.02 + wind * H * 0.05) * dt; if (m.y < H * 0.2) { m.y = groundY; m.x = Math.random() * W; }
      glowAt(m.x, m.y, U * (0.4 + m.s * 0.5), '255,120,50', 0.5 + 0.5 * Math.sin(T * 5 + m.ph));
    } else if (k === 'hex') {
      m.y -= H * (0.012 + m.s * 0.02) * dt; m.x += Math.sin(T * 0.6 + m.ph) * H * 0.008 * dt; if (m.y < H * 0.1) { m.y = groundY; m.x = Math.random() * W; }
      drawGlyph(m.s < 0.5 ? '+' : 'x', '#c58cff', m.x, m.y, 0.5 + m.s * 0.3, 0.25 + 0.25 * Math.sin(T * 1.5 + m.ph), T * 0.4 + m.ph);
    } else { // pollen, glint
      m.y -= H * (0.006 + m.s * 0.012) * dt; m.x += (Math.sin(T * 0.5 + m.ph) * H * 0.006 + wind * H * 0.04) * dt; if (m.y < H * 0.25) { m.y = groundY; m.x = Math.random() * W; }
      glowAt(m.x, m.y, U * (0.3 + m.s * 0.4), k === 'glint' ? '200,240,255' : '255,240,200', Math.max(0, Math.sin(T * 2.2 + m.ph)) * 0.8);
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
// starlight going home
function drawFreed(dt) {
  if (!freed.length) return; ctx.globalCompositeOperation = 'lighter';
  for (const f of freed) {
    f.t += dt; if (f.t < 0) continue; const k = smooth(f.t / 1.6), ex = f.fx * W, ey = f.fy * groundY;
    if (f.sx === undefined) { f.sx = X(f.x); f.sy = Y(f.y); }
    const x = lerp(f.sx, ex, k) + Math.sin(k * Math.PI) * W * 0.03, y = lerp(f.sy, ey, k) - Math.sin(k * Math.PI) * H * 0.04;
    if (k >= 1 && !f.home) { f.home = true; SFX.home(); }
    const tw = k >= 1 ? 0.75 + 0.25 * Math.sin(T * 3 + f.fx * 20) : 1, r = U * 1.5 * f.s * (k < 1 ? 1.2 : 1);
    glowAt(x, y, r * 2.6, '255,225,140', 0.55 * tw); ctx.globalAlpha = tw; ctx.fillStyle = '#fffdf0'; star4(ctx, x, y, r, 0.3); ctx.fill();
    if (k < 1 && Math.random() < 0.5) { const w = toWorld(x, y); part(w.x, w.y, rnd(-1, 1), rnd(-1, 0), 0.5, pick(['.', '+', "'"]), GOLD, { g: 0.2, size: 0.7 }); }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

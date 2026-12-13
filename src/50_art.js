// =====================================================================
//  ART - one look for everything:
//  solid things are inked shapes lit from the upper left,
//  light and magic are additive glow, loose bits are glyphs.
// =====================================================================
let glowCache = {}, glyphCache = {}, texCache = {}, BS = 20, GPX = 16;
function resetArt() { glyphCache = {}; texCache = {}; BS = Math.ceil(S0 * 1.35); GPX = Math.max(10, Math.round(S0 * 1.15)); }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
// nothing here is smooth: light is ordered-dithered, paint is posterised, creatures are chunky pixels
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function ditherLv(a, x, y, n) { const v = a * n, f = Math.floor(v); return (f + (v - f > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0)) / n; }
// posterise a baked layer with a visible dither so gradients turn into stepped, dotted bands
function crunch(cv, step, q) {
  const w = cv.width, h = cv.height, g = cv.getContext('2d'); let im; try { im = g.getImageData(0, 0, w, h); } catch (e) { return; } const d = im.data; q = Math.max(1, Math.round(q));
  for (let y = 0; y < h; y++) { const by = (((y / q) | 0) & 3) * 4; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = d[i + 3]; if (!a) continue; const t = ((BAYER[by + (((x / q) | 0) & 3)] + 0.5) / 16 - 0.5) * step; d[i] = Math.round((d[i] + t) / step) * step; d[i + 1] = Math.round((d[i + 1] + t) / step) * step; d[i + 2] = Math.round((d[i + 2] + t) / step) * step; if (a < 255) d[i + 3] = Math.round((a + t * 3) / 64) * 64; } }
  g.putImageData(im, 0, 0);
}
// draw fn() as a hard-edged pixel sprite: p is the size of one pixel on screen
const pixCv = document.createElement('canvas'), pixG = pixCv.getContext('2d', { willReadFrequently: true });
function pix(cx, cy, hw, hh, p, alpha, fn) {
  const main = ctx; p = Math.max(1, p); const n = Math.ceil(hw * 2 / p), m = Math.ceil(hh * 2 / p);
  if (main === pixG || n < 3 || m < 3 || n * m > 40000) { fn(); return; }
  const x0 = Math.round((cx - hw) / p) * p, y0 = Math.round((cy - hh) / p) * p;
  pixCv.width = n; pixCv.height = m; pixG.setTransform(1 / p, 0, 0, 1 / p, -x0 / p, -y0 / p);
  ctx = pixG; try { fn(); } finally { ctx = main; }
  const im = pixG.getImageData(0, 0, n, m), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 120) d[i + 3] = 0; else { d[i + 3] = 255; d[i] = Math.round(d[i] / 36) * 36; d[i + 1] = Math.round(d[i + 1] / 36) * 36; d[i + 2] = Math.round(d[i + 2] / 36) * 36; } }
  pixG.putImageData(im, 0, 0);
  main.globalAlpha = alpha; main.imageSmoothingEnabled = false; main.drawImage(pixCv, x0, y0, n * p, m * p); main.globalAlpha = 1;
}
// fill a rect with an ordered-dither screen: a = 0..1 is how much of it is covered
const ditherPats = {};
function ditherFill(a, x, y, w, h, rgb) {
  const lv = clamp(Math.round(a * 16), 0, 16); if (!lv) return; rgb = rgb || '6,4,20'; const q = Math.max(2, Math.round(DPR * 3)), key = lv + '|' + q + '|' + rgb; let p = ditherPats[key];
  if (!p) { const c = mkCanvas(q * 4, q * 4), g = c.getContext('2d'); g.fillStyle = 'rgb(' + rgb + ')'; for (let i = 0; i < 16; i++) if (BAYER[i] < lv) g.fillRect((i & 3) * q, (i >> 2) * q, q, q); p = ditherPats[key] = cv.getContext('2d').createPattern(c, 'repeat'); }
  ctx.fillStyle = p; ctx.fillRect(x, y, w, h);
}
function spritePx(r) { return Math.max(1, S * 0.15, r / 9); }
function glowSprite(rgb) {
  let c = glowCache[rgb];
  if (!c) { const N = 40; c = mkCanvas(N, N); const g = c.getContext('2d'); g.fillStyle = 'rgb(' + rgb + ')'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2); if (d >= 1) continue; const b = ditherLv(d < 0.3 ? 1 - d * 1.93 : 0.42 * (1 - (d - 0.3) / 0.7), x, y, 3); if (b > 0) { g.globalAlpha = Math.min(1, b); g.fillRect(x, y, 1, 1); } } glowCache[rgb] = c; }
  return c;
}
function glowAt(px, py, r, rgb, a) { ctx.globalAlpha = a; ctx.drawImage(glowSprite(rgb), px - r, py - r, r * 2, r * 2); }
function glyphSprite(ch, col) {
  const k = ch + col; let c = glyphCache[k];
  if (!c) {
    const p = Math.ceil(GPX * 0.5); c = mkCanvas(GPX + p * 2, GPX * 1.3 + p * 2); const g = c.getContext('2d');
    g.font = 'bold ' + GPX + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = p * 0.8; g.fillStyle = col;
    g.fillText(ch, c.width / 2, c.height / 2); g.shadowBlur = 0; g.fillText(ch, c.width / 2, c.height / 2); glyphCache[k] = c;
  }
  return c;
}
function drawGlyph(ch, col, px, py, scale, alpha, rot) {
  const c = glyphSprite(ch, col); const w = c.width * scale, h = c.height * scale; ctx.globalAlpha = alpha;
  if (rot) { ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore(); } else ctx.drawImage(c, px - w / 2, py - h / 2, w, h);
}
function rr(g, x, y, w, h, r) { const c = Math.min(r, w / 2, h / 2) * 0.5; g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w - c, y + c); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x + c, y + h - c); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.lineTo(x + c, y + c); g.closePath(); }
function text(s, x, y, px, col, align, o) {
  o = o || {}; ctx.font = (o.w || '700') + ' ' + Math.max(6, Math.round(px)) + 'px ' + FONT; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) ctx.letterSpacing = (o.ls !== undefined ? o.ls : 0.06) * px + 'px';
  if (o.outline !== false) { ctx.lineWidth = Math.max(2, px * 0.24); ctx.strokeStyle = 'rgba(8,6,24,0.88)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = px * 0.7; }
  ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.shadowBlur = 0;
}
function textW(s, px, o) { ctx.font = ((o && o.w) || '700') + ' ' + Math.max(6, Math.round(px)) + 'px ' + FONT; if ('letterSpacing' in ctx) ctx.letterSpacing = ((o && o.ls !== undefined) ? o.ls : 0.06) * px + 'px'; return ctx.measureText(s).width; }
function star4(g, x, y, r, k) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * (k || 0.38) : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function star5(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }

// ---------------- typed texture: the world is written out in characters ----------------
// fills a rectangle with a monospace grid; pickCh(i, j, nx, ny) returns a character or [character, alpha]
function typeGrid(g, x, y, w, h, cs, col, pickCh, a) {
  const cw = cs * 0.62, chh = cs * 0.96, nx = Math.max(1, Math.round(w / cw)), ny = Math.max(1, Math.round(h / chh)), sx = w / nx, sy = h / ny;
  g.font = 'bold ' + Math.max(5, Math.round(cs)) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let c = pickCh(i, j, nx, ny), al = a; if (!c) continue; if (typeof c !== 'string') { al = a * c[1]; c = c[0]; }
    const px = x + (i + 0.5) * sx, py = y + (j + 0.5) * sy + cs * 0.04;
    g.globalAlpha = al * 0.55; g.fillStyle = INK; g.fillText(c, px + cs * 0.07, py + cs * 0.08); g.globalAlpha = al; g.fillStyle = col; g.fillText(c, px, py);
  }
  g.globalAlpha = 1;
}
// re-types a painted layer: keeps a soft ghost of the shape and writes characters over it, following its outline
function typeLayer(cv, cs, col, o) {
  o = o || {}; const w = cv.width, h = cv.height, cw = cs * 0.62, chh = cs * 0.96, nx = Math.ceil(w / cw), ny = Math.ceil(h / chh);
  const m = mkCanvas(nx, ny), mg = m.getContext('2d'); mg.drawImage(cv, 0, 0, nx, ny); let d; try { d = mg.getImageData(0, 0, nx, ny).data; } catch (e) { return; }
  const A = (i, j) => i < 0 || i >= nx || j >= ny ? 255 : j < 0 ? 0 : d[(j * nx + i) * 4 + 3];
  const copy = mkCanvas(w, h); copy.getContext('2d').drawImage(cv, 0, 0); const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.globalAlpha = o.ghost === undefined ? 0.72 : o.ghost; g.imageSmoothingEnabled = false; g.drawImage(m, 0, 0, nx * cw, ny * chh); g.imageSmoothingEnabled = true; g.globalAlpha = 1;
  g.font = 'bold ' + Math.max(5, Math.round(cs)) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col;
  const ramp = o.ramp || ['#', '%', '=', ':', ':', '.', '.'], R = rng(o.seed || 7), depth = new Int16Array(nx);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = A(i, j); if (a < 90) { depth[i] = 0; continue; }
    const k = depth[i]++; let c, al;
    if (k === 0) { const l = A(i - 1, j) >= 90, r = A(i + 1, j) >= 90; c = l && r ? (R() < 0.5 ? '_' : '-') : l ? '\\' : r ? '/' : '^'; al = 1; }
    else { c = ramp[Math.min(ramp.length - 1, ((k - 1) / (o.band || 1.4)) | 0)]; al = Math.max(0.14, 0.8 - k * (o.fade || 0.09)); if (R() < 0.12) c = pick(['+', '*', ';', "'"]); }
    g.globalAlpha = al * (o.a || 1); g.fillText(c, (i + 0.5) * cw, (j + 0.5) * chh);
  }
  g.globalAlpha = 1;
}

// ---------------- runes: the Hexlings' handwriting ----------------
const RUNES = [
  [[0, -1, 0, 1], [0, -0.3, 0.7, -1], [0, 0.3, 0.7, -0.4]],
  [[-0.6, 1, -0.6, -1], [-0.6, -1, 0.6, 0], [0.6, 0, -0.6, 1]],
  [[0, -1, 0, 1], [-0.7, -0.9, 0, -0.2], [0.7, -0.9, 0, -0.2]],
  [[-0.6, -1, 0.6, 1], [0.6, -1, -0.6, 1]],
  [[-0.5, -1, -0.5, 1], [0.5, -1, 0.5, 1], [-0.5, -0.3, 0.5, 0.3]],
  [[0, -1, 0.6, -0.2], [0.6, -0.2, 0, 0.6], [0, 0.6, -0.6, -0.2], [-0.6, -0.2, 0, -1], [0, 0.6, 0, 1]]
];
function drawRune(g, x, y, sz, idx, col, groove) {
  const rn = RUNES[idx % RUNES.length]; g.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    g.strokeStyle = pass ? col : groove; g.lineWidth = sz * (pass ? 0.13 : 0.3); g.beginPath();
    for (const s of rn) { g.moveTo(x + s[0] * sz * 0.5, y + s[1] * sz * 0.5); g.lineTo(x + s[2] * sz * 0.5, y + s[3] * sz * 0.5); } g.stroke();
  }
}
function drawCracks(g, w, h, n, seed) {
  const R = rng(seed); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    let x, y; const side = (R() * 4) | 0; if (side === 0) { x = R() * w; y = 0; } else if (side === 1) { x = w; y = R() * h; } else if (side === 2) { x = R() * w; y = h; } else { x = 0; y = R() * h; }
    const tx = w * (0.3 + R() * 0.4), ty = h * (0.3 + R() * 0.4); const pts = [x, y]; const seg = 3 + ((R() * 2) | 0);
    for (let k = 1; k <= seg; k++) pts.push(lerp(x, tx, k / seg) + (R() - 0.5) * BS * 0.5, lerp(y, ty, k / seg) + (R() - 0.5) * BS * 0.5);
    for (let pass = 0; pass < 2; pass++) { g.strokeStyle = pass ? 'rgba(10,6,24,0.75)' : 'rgba(255,255,255,0.22)'; g.lineWidth = BS * (pass ? 0.07 : 0.14); g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.stroke(); }
  }
}

// ---------------- block textures, baked once per size ----------------
function blockTex(mat, hw, hh, stage, frozen) {
  const base = mat + '|' + hw + '|' + hh, key = base + '|' + stage + '|' + (frozen ? 1 : 0); let c = texCache[key]; if (c) return c;
  const m = MATS[mat], w = 2 * hw * BS, h = 2 * hh * BS, p = 3; c = mkCanvas(w + p * 2, h + p * 2); const g = c.getContext('2d'); g.translate(p, p);
  const R = rng(strSeed(base)); const horiz = w >= h, along = horiz ? w : h, across = horiz ? h : w; const lw = Math.max(1.5, BS * 0.1), rad = Math.min(across * 0.22, BS * 0.3);
  rr(g, 0, 0, w, h, rad); g.save(); g.clip();
  if (mat === 'timber') {
    const gr = g.createLinearGradient(0, 0, horiz ? 0 : w, horiz ? h : 0); gr.addColorStop(0, m.a); gr.addColorStop(1, m.b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(92,46,14,0.34)'; g.lineWidth = Math.max(1, BS * 0.05); const n = Math.max(1, Math.round(across / (BS * 0.36)));
    for (let i = 1; i <= n; i++) {
      const o = across * i / (n + 1) + (R() - 0.5) * BS * 0.08, ph = R() * 6; g.beginPath();
      for (let t = 0; t <= along + 1; t += BS * 0.5) { const wob = Math.sin(t / BS * 1.3 + ph) * BS * 0.05; if (horiz) g.lineTo(t, o + wob); else g.lineTo(o + wob, t); } g.stroke();
    }
    if (along > BS * 2.5) { const k = along * (0.25 + R() * 0.5), o = across * 0.5; g.strokeStyle = 'rgba(92,46,14,0.5)'; g.beginPath(); if (horiz) g.ellipse(k, o, BS * 0.2, across * 0.16, 0, 0, TAU); else g.ellipse(o, k, across * 0.16, BS * 0.2, 0, 0, TAU); g.stroke(); }
    g.fillStyle = 'rgba(70,34,10,0.34)'; const cap = BS * 0.24; if (horiz) { g.fillRect(0, 0, cap, h); g.fillRect(w - cap, 0, cap, h); } else { g.fillRect(0, 0, w, cap); g.fillRect(0, h - cap, w, cap); }
    g.fillStyle = 'rgba(40,16,4,0.3)'; g.fillRect(0, h - lw - BS * 0.09, w, BS * 0.1);
  } else if (mat === 'rune' || mat === 'obsidian') {
    const gr = g.createLinearGradient(0, 0, w * 0.4, h); gr.addColorStop(0, m.a); gr.addColorStop(1, m.b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sp = Math.round(w * h / (BS * BS) * 5);
    for (let i = 0; i < sp; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(16,18,44,0.2)'; const s = BS * (0.05 + R() * 0.08); g.fillRect(R() * w, R() * h, s, s); }
    if (mat === 'obsidian') { g.fillStyle = 'rgba(160,130,240,0.16)'; g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.1 + BS * 0.8, 0); g.lineTo(w * 0.1 + BS * 0.8 - h * 0.6, h); g.lineTo(w * 0.1 - h * 0.6, h); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,' + (mat === 'rune' ? 0.4 : 0.18) + ')'; g.fillRect(0, lw * 0.8, w, BS * 0.1); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(lw * 0.8, 0, BS * 0.08, h);
    g.fillStyle = 'rgba(14,16,40,0.38)'; g.fillRect(0, h - lw - BS * 0.1, w, BS * 0.12); g.fillStyle = 'rgba(14,16,40,0.2)'; g.fillRect(w - lw - BS * 0.08, 0, BS * 0.1, h);
    const sz = Math.min(across * 0.62, BS * 1.4), cnt = Math.max(1, Math.floor(along / (BS * 3.4)));
    if (across >= BS * 1.6) for (let i = 0; i < cnt; i++) {
      const t = along * (i + 0.5) / cnt, o = across / 2;
      drawRune(g, horiz ? t : o, horiz ? o : t, sz, (R() * 6) | 0, mat === 'rune' ? 'rgba(143,240,255,0.85)' : 'rgba(185,107,255,0.8)', 'rgba(16,18,44,0.55)');
    }
  } else if (mat === 'crystal') {
    g.globalAlpha = 0.84; const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, m.a); gr.addColorStop(0.55, m.b); gr.addColorStop(1, '#2f8fc0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = Math.max(1, BS * 0.04);
    for (let t = -across; t < along; t += BS * 0.95) { g.beginPath(); if (horiz) { g.moveTo(t, 0); g.lineTo(t + across, across); } else { g.moveTo(0, t); g.lineTo(across, t + across); } g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.38)'; if (horiz) g.fillRect(0, lw, w, across * 0.2); else g.fillRect(lw, 0, across * 0.2, h);
    g.fillStyle = '#ffffff'; for (let i = 0; i < Math.max(1, along / (BS * 2.5)); i++) { const t = R() * along, o = across * (0.3 + R() * 0.4); star4(g, horiz ? t : o, horiz ? o : t, BS * 0.16, 0.3); g.fill(); }
  } else if (mat === 'volt') {
    g.fillStyle = '#2a0f2e'; g.fillRect(0, 0, w, h); const q = BS * 0.24;
    const gr = g.createLinearGradient(0, q, 0, h - q); gr.addColorStop(0, m.hi); gr.addColorStop(0.5, m.a); gr.addColorStop(1, m.b); g.fillStyle = gr; rr(g, q, q, w - q * 2, h - q * 2, rad * 0.7); g.fill();
    const cx = w / 2, cy = h / 2, s = Math.min(w, h) * 0.3; g.fillStyle = '#2a0f2e'; g.beginPath();
    g.moveTo(cx + s * 0.25, cy - s); g.lineTo(cx - s * 0.55, cy + s * 0.1); g.lineTo(cx - s * 0.05, cy + s * 0.1); g.lineTo(cx - s * 0.3, cy + s); g.lineTo(cx + s * 0.55, cy - s * 0.15); g.lineTo(cx + s * 0.05, cy - s * 0.15); g.closePath(); g.fill();
    g.fillStyle = m.hi; for (const [ax, ay] of [[q * 0.5, q * 0.5], [w - q * 0.5, q * 0.5], [q * 0.5, h - q * 0.5], [w - q * 0.5, h - q * 0.5]]) { g.beginPath(); g.arc(ax, ay, BS * 0.06, 0, TAU); g.fill(); }
  }
  if (mat !== 'volt') {
    g.fillStyle = 'rgba(11,9,32,' + (mat === 'crystal' ? 0.5 : mat === 'timber' ? 0.66 : 0.6) + ')'; g.fillRect(0, 0, w, h);
    const cs = clamp(across * 0.86, BS * 0.6, BS * 1.05), Rt = rng(strSeed(base) + 3);
    typeGrid(g, lw, lw, w - lw * 2, h - lw * 2, cs, mat === 'timber' ? '#ffc070' : mat === 'rune' ? '#cfe2ff' : m.hi, (i, j, nx, ny) => {
      const end = horiz ? (i === 0 || i === nx - 1) : (j === 0 || j === ny - 1), r = Rt();
      if (mat === 'timber') return end && along > BS * 2 ? '#' : horiz ? (r < 0.14 ? '-' : '=') : (r < 0.14 ? '!' : '|');
      if (mat === 'crystal') return (i + j) % 2 ? '/' : '\\';
      if (mat === 'obsidian') return r < 0.2 ? '%' : 'X';
      return r < 0.16 ? '%' : r < 0.24 ? '&' : '#';
    }, 1);
  }
  if (stage > 0) drawCracks(g, w, h, stage * 2 + 1, strSeed(base) + stage * 7);
  if (frozen) { g.fillStyle = 'rgba(190,240,255,0.5)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < w * h / (BS * BS) * 2; i++) { star4(g, R() * w, R() * h, BS * (0.06 + R() * 0.08), 0.3); g.fill(); } }
  g.restore();
  rr(g, lw / 2, lw / 2, w - lw, h - lw, rad); g.strokeStyle = frozen ? '#3a7a9a' : m.edge; g.lineWidth = lw; g.stroke();
  if (mat === 'crystal' || mat === 'obsidian') { rr(g, lw * 1.4, lw * 1.4, w - lw * 2.8, h - lw * 2.8, rad * 0.8); g.strokeStyle = rgba(m.hi, mat === 'crystal' ? 0.7 : 0.45); g.lineWidth = lw * 0.5; g.stroke(); }
  texCache[key] = c; return c;
}
function boulderTex(r, stage, frozen) {
  const key = 'boulder|' + r + '|' + stage + '|' + (frozen ? 1 : 0); let c = texCache[key]; if (c) return c;
  const m = MATS.boulder, d = 2 * r * BS, p = 3; c = mkCanvas(d + p * 2, d + p * 2); const g = c.getContext('2d'); g.translate(p + d / 2, p + d / 2); const R = rng(strSeed('boulder' + r)), q = r * BS, lw = Math.max(1.5, BS * 0.1);
  g.beginPath(); g.arc(0, 0, q - lw / 2, 0, TAU); g.save(); g.clip();
  const gr = g.createRadialGradient(-q * 0.35, -q * 0.4, q * 0.1, 0, 0, q * 1.1); gr.addColorStop(0, m.hi); gr.addColorStop(0.35, m.a); gr.addColorStop(1, m.b); g.fillStyle = gr; g.fillRect(-q, -q, d, d);
  for (let i = 0; i < 5; i++) { const a = R() * TAU, k = R() * q * 0.6, s = q * (0.1 + R() * 0.14); g.fillStyle = 'rgba(20,24,50,0.28)'; g.beginPath(); g.arc(Math.cos(a) * k, Math.sin(a) * k, s, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = BS * 0.04; g.beginPath(); g.arc(Math.cos(a) * k, Math.sin(a) * k, s, 0.2, 2.2); g.stroke(); }
  g.fillStyle = 'rgba(11,9,32,0.55)'; g.fillRect(-q, -q, d, d); typeGrid(g, -q, -q, d, d, BS * 1.0, m.hi, () => { const r = R(); return r < 0.5 ? 'O' : r < 0.75 ? '@' : 'o'; }, 1);
  if (stage > 0) { g.translate(-q, -q); drawCracks(g, d, d, stage * 2 + 1, 99 + stage); g.translate(q, q); }
  if (frozen) { g.fillStyle = 'rgba(190,240,255,0.5)'; g.fillRect(-q, -q, d, d); }
  g.restore(); g.beginPath(); g.arc(0, 0, q - lw / 2, 0, TAU); g.strokeStyle = m.edge; g.lineWidth = lw; g.stroke();
  texCache[key] = c; return c;
}

// =====================================================================
//  HEXLINGS - one eye, big feelings
// =====================================================================
function drawHexling(kind, px, py, r, o) { const sa = o.alpha; o.alpha = 1; pix(px, py - r * 0.45, r * 2.8, r * 2.3, spritePx(r), sa === undefined ? 1 : sa, () => drawHexlingV(kind, px, py, r, o)); o.alpha = sa; }
function drawHexlingV(kind, px, py, r, o) {
  const sq = o.sq || 0, br = 1 + 0.035 * Math.sin(T * 3 + (o.ph || 0)), mood = o.mood || 'idle', king = kind === 'king';
  ctx.save(); ctx.translate(px, py + r * sq * 0.22); ctx.rotate(o.tilt || 0); ctx.scale(r * (1 + sq * 0.28) * (2 - br), r * (1 - sq * 0.25) * br);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  const dark = king ? '#4a1f88' : '#5a2a9a', mid = king ? '#a050f0' : HEXC, lite = king ? '#d8a8ff' : '#e3b8ff';
  if (kind === 'flyer') {
    const fl = Math.sin(T * 15 + (o.ph || 0)) * (o.grounded ? 0.1 : 0.55);
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.scale(sd, 1); ctx.translate(0.7, -0.15); ctx.rotate(-0.35 + fl);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.7, -1.1, 1.75, -0.75); ctx.quadraticCurveTo(1.45, -0.35, 1.5, 0.05); ctx.quadraticCurveTo(1.15, -0.1, 1.0, 0.3); ctx.quadraticCurveTo(0.7, 0.1, 0.45, 0.45); ctx.quadraticCurveTo(0.3, 0.2, 0, 0.3); ctx.closePath();
      ctx.fillStyle = '#7a3fbf'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.09; ctx.stroke(); ctx.restore();
    }
  }
  if (kind === 'hex' || kind === 'flyer' || king) for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sd * 0.42, -0.8); ctx.quadraticCurveTo(sd * 0.78, -1.2, sd * 1.0, -1.42); ctx.quadraticCurveTo(sd * 0.98, -0.95, sd * 0.76, -0.6); ctx.closePath();
    ctx.fillStyle = dark; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.08; ctx.stroke();
  }
  if (kind === 'mini') {
    const sw = Math.sin(T * 2.4 + (o.ph || 0)) * 0.12; ctx.strokeStyle = dark; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.moveTo(0, -0.9); ctx.quadraticCurveTo(0.05 + sw, -1.25, 0.25 + sw * 2, -1.45); ctx.stroke();
    ctx.fillStyle = lite; ctx.beginPath(); ctx.arc(0.27 + sw * 2, -1.5, 0.17, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.07; ctx.stroke();
  }
  // body
  const gr = ctx.createRadialGradient(-0.32, -0.38, 0.08, 0, 0, 1.12); gr.addColorStop(0, lite); gr.addColorStop(0.45, mid); gr.addColorStop(1, dark);
  ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.1; ctx.stroke();
  ctx.fillStyle = 'rgba(255,95,157,0.32)'; ctx.beginPath(); ctx.ellipse(-0.66, 0.26, 0.16, 0.1, 0, 0, TAU); ctx.ellipse(0.66, 0.26, 0.16, 0.1, 0, 0, TAU); ctx.fill();
  // the eye
  const ey = -0.12, er = mood === 'scared' ? 0.52 : 0.46;
  if (mood === 'laugh') {
    ctx.strokeStyle = INK; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.arc(0, ey + 0.2, 0.36, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0, ey, er, 0, TAU); ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.07; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, ey, er - 0.03, 0, TAU); ctx.clip();
    const lx = clamp(o.lookX || 0, -1, 1) * 0.17, ly = clamp(o.lookY || 0, -1, 1) * 0.15;
    ctx.fillStyle = king ? '#ff5f9d' : '#ffc93a'; ctx.beginPath(); ctx.arc(lx, ey + ly, 0.27, 0, TAU); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(lx * 1.15, ey + ly * 1.15, mood === 'scared' ? 0.07 : 0.14, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lx - 0.1, ey + ly - 0.12, 0.07, 0, TAU); ctx.fill();
    let lid = o.blink || 0; if (mood === 'hurt') lid = Math.max(lid, 0.42); if (mood === 'smug') lid = Math.max(lid, 0.3);
    if (lid > 0.02) { ctx.fillStyle = mid; ctx.fillRect(-0.6, ey - er - 0.05, 1.2, (er * 2 + 0.05) * lid); ctx.fillStyle = INK; ctx.fillRect(-0.6, ey - er + (er * 2) * lid - 0.03, 1.2, 0.06); }
    ctx.restore();
  }
  // mouth
  ctx.strokeStyle = INK; ctx.lineWidth = 0.075; ctx.fillStyle = '#2a0f3a';
  if (mood === 'scared') { ctx.beginPath(); ctx.ellipse(0, 0.6, 0.13, 0.17, 0, 0, TAU); ctx.fill(); }
  else if (mood === 'laugh') { ctx.beginPath(); ctx.arc(0, 0.42, 0.34, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = ROSE; ctx.beginPath(); ctx.arc(0, 0.68, 0.14, Math.PI, 0); ctx.fill(); }
  else if (mood === 'hurt') { ctx.beginPath(); ctx.moveTo(-0.22, 0.6); ctx.quadraticCurveTo(-0.11, 0.5, 0, 0.6); ctx.quadraticCurveTo(0.11, 0.7, 0.22, 0.6); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 0.38, king ? 0.34 : 0.26, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.moveTo(0.1, 0.62); ctx.lineTo(0.17, 0.76); ctx.lineTo(0.24, 0.57); ctx.closePath(); ctx.fill(); }
  // hats
  if (kind === 'helm') {
    const hg = ctx.createLinearGradient(0, -1.1, 0, -0.45); hg.addColorStop(0, '#f2f5ff'); hg.addColorStop(1, '#7f8ab0');
    ctx.beginPath(); ctx.arc(0, 0, 1.06, Math.PI + 0.49, TAU - 0.49); ctx.closePath(); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.09; ctx.stroke();
    rr(ctx, -1.02, -0.6, 2.04, 0.2, 0.08); ctx.fillStyle = '#aab4d2'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.13, -1.02); ctx.lineTo(0, -1.42); ctx.lineTo(0.13, -1.02); ctx.closePath(); ctx.fillStyle = '#dfe6ff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-0.42, -0.86, 0.2, 0.07, -0.5, 0, TAU); ctx.fill();
  } else if (king) {
    const cg = ctx.createLinearGradient(0, -1.5, 0, -0.7); cg.addColorStop(0, '#fff6c0'); cg.addColorStop(1, '#e8a020');
    ctx.beginPath(); ctx.moveTo(-0.72, -0.7); ctx.lineTo(-0.84, -1.32); ctx.lineTo(-0.38, -1.02); ctx.lineTo(0, -1.5); ctx.lineTo(0.38, -1.02); ctx.lineTo(0.84, -1.32); ctx.lineTo(0.72, -0.7); ctx.quadraticCurveTo(0, -1.0, -0.72, -0.7); ctx.closePath();
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.08; ctx.stroke();
    ctx.fillStyle = ROSE; ctx.beginPath(); ctx.arc(0, -1.0, 0.1, 0, TAU); ctx.fill(); ctx.fillStyle = MOON; ctx.beginPath(); ctx.arc(-0.48, -0.93, 0.07, 0, TAU); ctx.arc(0.48, -0.93, 0.07, 0, TAU); ctx.fill();
    const tw = 0.3 + 0.05 * Math.sin(T * 5); star4(ctx, 0, -1.82, tw, 0.32); ctx.fillStyle = '#fffdf0'; ctx.fill(); ctx.strokeStyle = '#e8a020'; ctx.lineWidth = 0.04; ctx.stroke();
  }
  if (o.frozen) { ctx.beginPath(); ctx.arc(0, 0, 1.02, 0, TAU); ctx.fillStyle = 'rgba(190,240,255,0.55)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, 0.8, 3.6, 4.6); ctx.stroke(); }
  if (o.flash > 0) { ctx.beginPath(); ctx.arc(0, 0, 1.02, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.8, o.flash * 6) + ')'; ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// =====================================================================
//  COMETS - the last free stars, each with a face and a temper
// =====================================================================
const GOLEM_PTS = [[1.0, -0.36], [0.5, -0.98], [-0.34, -1.04], [-0.98, -0.5], [-1.05, 0.3], [-0.5, 0.96], [0.4, 1.02], [1.02, 0.42]];
function drawComet(type, px, py, r, o) { o = o || {}; const sa = o.alpha; o.alpha = 1; pix(px, py, r * 2.5, r * 2.5, spritePx(r), sa === undefined ? 1 : sa, () => drawCometV(type, px, py, r, o)); o.alpha = sa; }
function drawCometV(type, px, py, r, o) {
  o = o || {}; const d = COMETS[type], sq = o.sq || 0, mood = o.mood || 'idle', ph = o.ph || 0;
  ctx.save(); ctx.translate(px, py); ctx.rotate(o.rot || 0); ctx.scale(r * (1 + sq * 0.25), r * (1 - sq * 0.22)); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  const gr = ctx.createRadialGradient(-0.3, -0.35, 0.05, 0, 0, 1.15); gr.addColorStop(0, d.hi); gr.addColorStop(0.5, d.col); gr.addColorStop(1, d.lo);
  ctx.strokeStyle = INK; ctx.lineWidth = 0.1; ctx.fillStyle = gr; let eyeCol = INK, eyeY = -0.06;
  if (type === 'ember') {
    for (let i = -1; i <= 1; i++) { const fl = Math.sin(T * 11 + i * 2 + ph) * 0.14, tall = (i === 0 ? 1.75 : 1.35) + (o.blaze ? 0.4 : 0) + Math.sin(T * 7 + i) * 0.08; ctx.beginPath(); ctx.moveTo(i * 0.46 - 0.3, -0.62); ctx.quadraticCurveTo(i * 0.5 + fl - 0.25, -tall, i * 0.46 + 0.3, -0.62); ctx.closePath(); ctx.fillStyle = i === 0 ? '#ffd34d' : '#ff9a2a'; ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.stroke();
  } else if (type === 'prism') {
    ctx.beginPath(); ctx.moveTo(0, -1.2); ctx.lineTo(1.05, 0); ctx.lineTo(0, 1.2); ctx.lineTo(-1.05, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, -1.05); ctx.lineTo(-0.45, 0); ctx.lineTo(0, 1.05); ctx.moveTo(0, -1.05); ctx.lineTo(0.45, 0); ctx.lineTo(0, 1.05); ctx.stroke();
  } else if (type === 'bolt') {
    ctx.beginPath(); ctx.moveTo(-0.25, -0.9); ctx.lineTo(-0.95, -1.5); ctx.lineTo(-0.62, -0.98); ctx.lineTo(-1.35, -1.12); ctx.lineTo(-0.86, -0.4); ctx.closePath(); ctx.fillStyle = '#fff8c0'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8c0'; ctx.beginPath(); ctx.moveTo(0.1, 0.42); ctx.lineTo(-0.18, 0.72); ctx.lineTo(0.02, 0.72); ctx.lineTo(-0.1, 0.95); ctx.lineTo(0.22, 0.62); ctx.lineTo(0.04, 0.62); ctx.closePath(); ctx.fill();
  } else if (type === 'nova') {
    const pulse = o.fuse ? 1 + 0.12 * Math.sin(T * 30) : 1; ctx.save(); ctx.rotate(T * 0.8 + ph); ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = (i % 2 ? 0.92 : 1.34) * pulse; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = d.col; ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 0.88, 0, TAU); ctx.fill(); ctx.stroke();
    if (o.fuse) { ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(T * 30)) + ')'; ctx.beginPath(); ctx.arc(0, 0, 0.88, 0, TAU); ctx.fill(); }
  } else if (type === 'wisp') {
    const wv = Math.sin(T * 9 + ph) * 0.22; ctx.globalAlpha *= 0.92; ctx.beginPath(); ctx.moveTo(0, -1); ctx.arc(0, 0, 1, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-0.95, 1.05, -1.95, 0.4 + wv); ctx.quadraticCurveTo(-1.1, -0.15 + wv * 0.5, 0, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'golem') {
    ctx.beginPath(); for (const p of GOLEM_PTS) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,44,24,0.55)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(-0.9, 0.2); ctx.lineTo(-0.5, 0.45); ctx.lineTo(-0.55, 0.8); ctx.moveTo(0.95, 0.3); ctx.lineTo(0.6, 0.6); ctx.stroke();
    ctx.fillStyle = '#5ab86a'; ctx.beginPath(); ctx.arc(-0.45, -0.78, 0.16, 0, TAU); ctx.arc(-0.2, -0.86, 0.12, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.moveTo(-0.62, -0.36); ctx.lineTo(0.62, -0.36); ctx.stroke(); eyeY = -0.02;
  } else if (type === 'frost') {
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0.92, -0.16); ctx.lineTo(1.42, 0); ctx.lineTo(0.92, 0.16); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = gr; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.lineTo(Math.cos(a) * 1.05, Math.sin(a) * 1.05); } ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'void') {
    const vg = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1); vg.addColorStop(0, '#05030f'); vg.addColorStop(1, '#22165a'); ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
    ctx.strokeStyle = d.col; ctx.lineWidth = 0.16; ctx.stroke(); ctx.strokeStyle = d.hi; ctx.lineWidth = 0.05; ctx.save(); ctx.rotate(-T * 2 + ph); ctx.setLineDash([0.5, 0.42]); ctx.beginPath(); ctx.arc(0, 0, 1.22, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); eyeCol = '#f0e6ff';
  }
  // face
  const blink = mood !== 'fly' && ((T * 0.7 + ph) % 3.1) < 0.12; ctx.fillStyle = eyeCol; ctx.strokeStyle = eyeCol; ctx.lineWidth = 0.08;
  const ex = 0.33, fx = mood === 'wait' ? 0 : 0.08;
  if (mood === 'dizzy') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * ex - 0.11, eyeY - 0.11); ctx.lineTo(sd * ex + 0.11, eyeY + 0.11); ctx.moveTo(sd * ex + 0.11, eyeY - 0.11); ctx.lineTo(sd * ex - 0.11, eyeY + 0.11); ctx.stroke(); } }
  else if (blink) { ctx.beginPath(); ctx.moveTo(-ex - 0.12 + fx, eyeY); ctx.lineTo(-ex + 0.12 + fx, eyeY); ctx.moveTo(ex - 0.12 + fx, eyeY); ctx.lineTo(ex + 0.12 + fx, eyeY); ctx.stroke(); }
  else {
    const eh = mood === 'fly' ? 0.2 : mood === 'aim' ? 0.12 : 0.17;
    for (const sd of [-1, 1]) { ctx.fillStyle = eyeCol; ctx.beginPath(); ctx.ellipse(sd * ex + fx, eyeY, 0.12, eh, 0, 0, TAU); ctx.fill(); ctx.fillStyle = type === 'void' ? '#8a6cff' : '#ffffff'; ctx.beginPath(); ctx.arc(sd * ex + fx + 0.04, eyeY - 0.06, 0.045, 0, TAU); ctx.fill(); }
    if (mood === 'aim') { ctx.strokeStyle = eyeCol; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(-ex - 0.16 + fx, eyeY - 0.3); ctx.lineTo(-ex + 0.14 + fx, eyeY - 0.2); ctx.moveTo(ex + 0.16 + fx, eyeY - 0.3); ctx.lineTo(ex - 0.14 + fx, eyeY - 0.2); ctx.stroke(); }
  }
  ctx.strokeStyle = eyeCol; ctx.fillStyle = eyeCol; ctx.lineWidth = 0.075;
  if (mood === 'fly') { ctx.beginPath(); ctx.ellipse(fx, eyeY + 0.42, 0.13, 0.16, 0, 0, TAU); ctx.fill(); }
  else if (mood === 'aim') { ctx.beginPath(); ctx.moveTo(-0.14 + fx, eyeY + 0.4); ctx.lineTo(0.14 + fx, eyeY + 0.4); ctx.stroke(); }
  else if (mood === 'dizzy') { ctx.beginPath(); ctx.moveTo(-0.16, eyeY + 0.42); ctx.quadraticCurveTo(-0.08, eyeY + 0.34, 0, eyeY + 0.42); ctx.quadraticCurveTo(0.08, eyeY + 0.5, 0.16, eyeY + 0.42); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(fx, eyeY + 0.28, 0.17, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// =====================================================================
//  UI - menus, star map, HUD, cards. One font, one panel style.
// =====================================================================
let btns = [], ptr = { x: -1, y: -1, down: false, id: null }, uiA = 1;
function setScene(s) { game.scene = s; game.sceneT = 0; game.fade = 1; game.overlay = null; }
function openOverlay(n) { game.overlay = n; game.ovT = 0; game.starsShown = 0; game.drag = null; }
function goTitle() { buildTitleWorld(); setScene('title'); }
function camHome() { Object.assign(cam, { x: VIEW_W / 2, y: 0, z: 1 }); Object.assign(camT, { x: VIEW_W / 2, y: 0, z: 1 }); game.killCam = null; }
function goMap() { camHome(); clearWorld(); game.rift = null; game.queue = []; game.cur = null; game.active = []; game.flyer = null; WIND = 0; setBackdrop('clear', Math.min(3, ((save.unlocked - 1) / 4) | 0), 11); setScene('map'); }
function startGame() { if (!save.story && !save.stars[0]) { clearWorld(); game.queue = []; game.cur = null; setBackdrop('clear', 0, 3); setScene('story'); game.story = { i: 0, t: 0 }; } else goMap(); }
function totalStars() { let n = 0; for (let i = 0; i < LEVELS.length; i++) n += save.stars[i] || 0; return n; }

// ---- pieces ----
function panel(x, y, w, h, o) {
  o = o || {}; const r = o.r === undefined ? U * 1.6 : o.r;
  ctx.fillStyle = 'rgba(4,3,14,0.45)'; rr(ctx, x + U * 0.3, y + U * 0.5, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || '#2a2260'); g.addColorStop(1, o.bot || PANEL); ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, U * 0.36); ctx.stroke();
  // a typed frame: +------+ with | down the sides
  const fs = U * 1.5, cw = fs * 0.6, ec = o.edge || MOON, n = Math.max(2, Math.floor((w - U * 2.4) / cw)), fx = x + w / 2, a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * 0.75; const line = '+' + '-'.repeat(n) + '+';
  text(line, fx, y + U * 1.25, fs, ec, 'center', { ls: 0, outline: false }); text(line, fx, y + h - U * 1.15, fs, ec, 'center', { ls: 0, outline: false });
  const lx = fx - (n + 1) * cw / 2, rx = fx + (n + 1) * cw / 2; for (let yy = y + U * 1.25 + fs; yy < y + h - U * 1.15 - fs * 0.5; yy += fs) { text('|', lx, yy, fs, ec, 'center', { ls: 0, outline: false }); text('|', rx, yy, fs, ec, 'center', { ls: 0, outline: false }); }
  ctx.globalAlpha = a0;
}
let ICOL = INK;
function btn(id, cx, cy, w, h, label, col, fn, o) {
  o = o || {}; const x = cx - w / 2, y = cy - h / 2; const hov = ptr.x >= x && ptr.x <= x + w && ptr.y >= y && ptr.y <= y + h, held = hov && ptr.down && ptr.id === id;
  if (!o.off && !(game.overlay && game.ovT < 0.25)) btns.push({ id, x, y, w, h, fn });
  const dy = held ? U * 0.3 : 0, r = Math.min(h / 2, U * 1.6); ctx.save(); ctx.globalAlpha = uiA * (o.off ? 0.45 : 1);
  ctx.fillStyle = INK; rr(ctx, x - U * 0.2, y - U * 0.2 + U * 0.5, w + U * 0.4, h + U * 0.4, r + U * 0.2); ctx.fill();
  // terminal key: dark plate, bright rim, label in [ brackets ]
  const lit = hov && !o.off, tc = mix(col, '#ffffff', lit ? 0.6 : 0.25);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mix(col, INK, lit ? 0.5 : 0.68)); g.addColorStop(1, mix(col, INK, lit ? 0.66 : 0.84)); ctx.fillStyle = g; rr(ctx, x, y + dy, w, h, r); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, U * 0.3); ctx.stroke();
  ctx.strokeStyle = rgba(col, lit ? 1 : 0.8); ctx.lineWidth = Math.max(1.5, U * 0.2); rr(ctx, x + U * 0.25, y + dy + U * 0.25, w - U * 0.5, h - U * 0.5, Math.max(1, r - U * 0.25)); ctx.stroke();
  ICOL = tc;
  if (o.icon) o.icon(cx, cy + dy, h * 0.26); else {
    const fs = o.fs || Math.min(h * 0.42, U * 2.4); text(label, cx, cy + dy + U * 0.1, fs, tc, 'center', { outline: false, w: '800', ls: 0.1, glow: lit ? col : null });
    const bs = Math.min(h * 0.62, fs * 1.5); if (textW(label, fs, { w: '800', ls: 0.1 }) < w - bs * 2.6) text('[', x + Math.min(w * 0.09, U * 1.8), cy + dy, bs, rgba(col, 0.9), 'center', { outline: false, ls: 0 }), text(']', x + w - Math.min(w * 0.09, U * 1.8), cy + dy, bs, rgba(col, 0.9), 'center', { outline: false, ls: 0 });
  }
  if (o.pulse && !o.off) { const k = (T * 1.2) % 1; ctx.globalAlpha = uiA * (1 - k) * 0.6; ctx.strokeStyle = col; ctx.lineWidth = U * 0.3; rr(ctx, x - k * U, y - k * U, w + 2 * k * U, h + 2 * k * U, r + k * U); ctx.stroke(); }
  ctx.restore();
}
const ICON = {
  pause(x, y, s) { ctx.fillStyle = ICOL; ctx.fillRect(x - s * 0.9, y - s, s * 0.6, s * 2); ctx.fillRect(x + s * 0.3, y - s, s * 0.6, s * 2); },
  retry(x, y, s) { ctx.strokeStyle = ICOL; ctx.lineWidth = s * 0.45; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, s, -0.6, Math.PI * 1.45); ctx.stroke(); ctx.fillStyle = ICOL; ctx.beginPath(); ctx.moveTo(x + s * 0.25, y - s * 1.5); ctx.lineTo(x + s * 1.45, y - s * 0.75); ctx.lineTo(x + s * 0.35, y - s * 0.1); ctx.fill(); },
  back(x, y, s) { ctx.strokeStyle = ICOL; ctx.lineWidth = s * 0.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + s * 0.5, y - s); ctx.lineTo(x - s * 0.6, y); ctx.lineTo(x + s * 0.5, y + s); ctx.stroke(); },
  sound(on) { return (x, y, s) => { ctx.fillStyle = ICOL; ctx.beginPath(); ctx.moveTo(x - s * 1.2, y - s * 0.4); ctx.lineTo(x - s * 0.5, y - s * 0.4); ctx.lineTo(x + s * 0.2, y - s); ctx.lineTo(x + s * 0.2, y + s); ctx.lineTo(x - s * 0.5, y + s * 0.4); ctx.lineTo(x - s * 1.2, y + s * 0.4); ctx.fill(); ctx.strokeStyle = ICOL; ctx.lineWidth = s * 0.35; ctx.lineCap = 'round'; if (on) { ctx.beginPath(); ctx.arc(x + s * 0.2, y, s * 0.8, -0.8, 0.8); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x + s * 0.6, y - s * 0.5); ctx.lineTo(x + s * 1.4, y + s * 0.5); ctx.moveTo(x + s * 1.4, y - s * 0.5); ctx.lineTo(x + s * 0.6, y + s * 0.5); ctx.stroke(); } }; },
  music(on) { return (x, y, s) => { ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = s * 0.35; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(x - s * 0.5, y + s * 0.7, s * 0.5, s * 0.38, -0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - s * 0.05, y + s * 0.7); ctx.lineTo(x - s * 0.05, y - s); ctx.lineTo(x + s * 0.9, y - s * 0.6); ctx.stroke(); if (!on) { ctx.beginPath(); ctx.moveTo(x - s * 1.2, y - s * 1.1); ctx.lineTo(x + s * 1.2, y + s * 1.1); ctx.stroke(); } }; }
};
function toggles(cx, cy, s) {
  btn('snd', cx, cy, s, s, '', save.sound ? MOON : '#6b6890', () => { save.sound = !save.sound; persist(); musGain(); }, { icon: ICON.sound(save.sound) });
  btn('mus', cx + s * 1.25, cy, s, s, '', save.music ? MOON : '#6b6890', () => { save.music = !save.music; persist(); musGain(); }, { icon: ICON.music(save.music) });
}
function starIcon(x, y, r, on, pop) {
  ctx.save(); ctx.translate(x, y); if (pop) ctx.scale(pop, pop); star5(ctx, 0, 0, r); ctx.fillStyle = on ? GOLD : 'rgba(20,16,50,0.75)'; ctx.fill(); ctx.strokeStyle = on ? INK : 'rgba(143,240,255,0.3)'; ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.stroke();
  if (on) { star5(ctx, -r * 0.08, -r * 0.1, r * 0.5); ctx.fillStyle = '#fffbe0'; ctx.fill(); } ctx.restore();
}
function dim(a) { ctx.fillStyle = 'rgba(6,4,20,' + a * 0.6 + ')'; ctx.fillRect(0, 0, W, H); ditherFill(a * 0.55, 0, 0, W, H); }
function wrap(s, maxW, px) { const out = []; let line = ''; for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (textW(t, px) > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
function pick3(a, i) { return a[i % a.length]; }

// ---- title ----
function drawLogo(cx, cy, px) {
  const L = 'HEXFALL', adv = px * 0.72, x0 = cx - adv * (L.length - 1) / 2, intro = Math.min(1, game.sceneT / 1.2);
  ctx.globalCompositeOperation = 'lighter'; glowAt(cx, cy, px * 3.2, '185,107,255', 0.28 * uiA); ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < L.length; i++) {
    const k = clamp(intro * 2.2 - i * 0.17, 0, 1), fall = i >= 3; const y = cy + (fall ? (i - 3) * px * 0.055 : 0) + Math.sin(T * 1.6 + i * 0.7) * px * 0.03 - (1 - outBack(k)) * px * 1.5, x = x0 + i * adv;
    ctx.save(); ctx.globalAlpha = uiA * k; ctx.translate(x, y); ctx.rotate(fall ? (i - 3) * 0.035 : 0);
    ctx.font = '800 ' + Math.round(px) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.lineJoin = 'miter'; ctx.miterLimit = 2; ctx.strokeStyle = INK; ctx.lineWidth = px * 0.26; ctx.strokeText(L[i], 0, px * 0.07); ctx.strokeText(L[i], 0, 0);
    const g = ctx.createLinearGradient(0, -px * 0.4, 0, px * 0.4); if (fall) { g.addColorStop(0, '#fffbe0'); g.addColorStop(0.36, '#fffbe0'); g.addColorStop(0.36, GOLD); g.addColorStop(0.64, GOLD); g.addColorStop(0.64, '#ff9a3b'); g.addColorStop(1, '#ff9a3b'); } else { g.addColorStop(0, '#f3e4ff'); g.addColorStop(0.36, '#f3e4ff'); g.addColorStop(0.36, HEXC); g.addColorStop(0.64, HEXC); g.addColorStop(0.64, '#6a2ad0'); g.addColorStop(1, '#6a2ad0'); }
    ctx.fillStyle = g; ctx.fillText(L[i], 0, 0); ctx.restore();
  }
  ctx.globalAlpha = uiA;
}
function drawTitle() {
  const cx = W * 0.47, bw = U * 26, bh = U * 6; drawLogo(cx, H * 0.2, Math.min(U * 10.5, W * 0.085));
  text('> the night the stars fell' + (T % 1 < 0.5 ? '_' : ' '), cx, H * 0.2 + U * 7.6, U * 2, PAPER, 'center', { w: '500', ls: 0.22 });
  const boot = ['> run hexfall.exe', '> stars.dat ... ' + totalStars() + '/48 found', '> hexlings .... on the loose', '> sling ........ ready'], bn = (game.sceneT * 34) | 0; let bc = 0, a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * 0.8; for (let i = 0; i < boot.length; i++) { const n = clamp(bn - bc, 0, boot[i].length); bc += boot[i].length + 6; if (n > 0) text(boot[i].slice(0, n), U * 2.2, U * 9.5 + i * U * 2, U * 1.25, i === 3 ? GOLD : MINT, 'left', { w: '500', ls: 0.04 }); } ctx.globalAlpha = a0;
  const fresh = !save.stars[0]; let y = H * 0.2 + U * 15;
  btn('play', cx, y, bw, bh * 1.15, fresh ? 'BEGIN' : 'PLAY', GOLD, () => startGame(), { pulse: true, fs: U * 2.9 }); y += bh * 1.38;
  const ro = (save.unlocked || 1) < 4;
  btn('rift', cx - bw * 0.26, y, bw * 0.48, bh * 0.9, 'RIFT RUN', HEXC, () => startRift(false), { off: ro, fs: U * 1.8 });
  btn('daily', cx + bw * 0.26, y, bw * 0.48, bh * 0.9, 'DAILY', ROSE, () => startRift(true), { off: ro, fs: U * 1.8 }); y += bh * 1.12;
  btn('guide', cx, y, bw, bh * 0.9, 'MEET THE COMETS', MOON, () => setScene('guide'), { fs: U * 1.8 });
  y += bh * 0.95; const dk = dayKey(), db = save.daily && save.daily.k === dk ? save.daily.b : 0;
  text(ro ? 'Rift Run opens after night 3' : 'rift best ' + (save.riftBest || 0) + (db ? '   ·   today ' + db : ''), cx, y, U * 1.45, DIM, 'center', { w: '500' });
  toggles(W - U * 11, U * 5, U * 5.2);
  if (totalStars()) { starIcon(U * 4.5, U * 5, U * 2, true); text(totalStars() + ' / 48', U * 7.4, U * 5.2, U * 2.1, GOLD, 'left'); }
}

// ---- the star map ----
const SHAPES = [[[.14, .72], [.4, .4], [.62, .7], [.86, .3]], [[.14, .34], [.38, .72], [.62, .36], [.86, .66]], [[.14, .7], [.34, .3], [.66, .3], [.86, .7]], [[.14, .6], [.38, .26], [.62, .62], [.86, .24]]];
function mapPos(i) { const c = (i / 4) | 0, p = SHAPES[c][i % 4], cw = W * 0.235, x0 = W * 0.03 + c * cw, y0 = H * 0.16, ch = H * 0.47; return { x: x0 + p[0] * cw, y: y0 + p[1] * ch }; }
function drawMap(dt) {
  text('THE NIGHT SKY', W / 2, U * 5, U * 3.2, PAPER, 'center', { w: '800', ls: 0.3 });
  const ts = totalStars(); starIcon(W - U * 15.5, U * 5, U * 2, true); text(ts + ' / 48', W - U * 12.6, U * 5.2, U * 2.1, GOLD, 'left');
  btn('back', U * 5.5, U * 5, U * 6, U * 5.2, '', MOON, () => goTitle(), { icon: ICON.back });
  for (let c = 0; c < 4; c++) {
    const C = CHAPTERS[c], open = save.unlocked > c * 4; let got = 0, done = 0; for (let k = 0; k < 4; k++) { const s = save.stars[c * 4 + k] || 0; got += s; if (s) done++; }
    const whole = done === 4, cw = W * 0.235, cx = W * 0.03 + c * cw + cw / 2;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const a = mapPos(c * 4 + k), b = mapPos(c * 4 + k + 1), lit = save.stars[c * 4 + k] && save.unlocked > c * 4 + k + 1;
      if (whole) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(C.col, 0.35 + 0.15 * Math.sin(T * 2 + k)); ctx.lineWidth = U * 0.9; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      ctx.strokeStyle = lit ? rgba(whole ? '#ffffff' : C.col, 0.85) : 'rgba(170,180,230,0.22)'; ctx.lineWidth = lit ? U * 0.28 : U * 0.18; ctx.setLineDash(lit ? [] : [U * 0.6, U * 0.9]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    }
    if (c < 3) { const a = mapPos(c * 4 + 3), b = mapPos(c * 4 + 4); ctx.strokeStyle = 'rgba(170,180,230,0.14)'; ctx.lineWidth = U * 0.16; ctx.setLineDash([U * 0.3, U * 1.1]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]); }
    ctx.globalAlpha = open ? 1 : 0.4; text(C.name, cx, H * 0.7, U * 2.1, open ? C.col : DIM, 'center', { w: '800', ls: 0.16 });
    text(open ? C.sign : '· · ·', cx, H * 0.7 + U * 2.6, U * 1.4, whole ? GOLD : DIM, 'center', { w: whole ? '800' : '500', ls: 0.2 });
    ctx.globalAlpha = 1;
  }
  let hot = -1;
  for (let i = 0; i < 16; i++) {
    const p = mapPos(i), st = save.stars[i] || 0, open = i < save.unlocked, next = open && !st, R = U * (i === 14 ? 3 : 2.5);
    const hov = Math.hypot(ptr.x - p.x, ptr.y - p.y) < R * 1.5; if (hov && open) hot = i;
    btns.push({ id: 'lv' + i, x: p.x - R * 1.5, y: p.y - R * 1.5, w: R * 3, h: R * 3, fn: () => { if (open) loadLevel(i); else game.mapNo = { i, t: 1.4 }; } });
    ctx.globalCompositeOperation = 'lighter';
    if (st) glowAt(p.x, p.y, R * 3, '255,225,140', 0.5 + 0.12 * Math.sin(T * 2 + i)); else if (next) glowAt(p.x, p.y, R * (3 + Math.sin(T * 4) * 0.5), '143,240,255', 0.65);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const sc = (hov && open ? 1.18 : 1) * (next ? 1 + Math.sin(T * 4) * 0.06 : 1); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sc, sc);
    if (open) {
      star4(ctx, 0, 0, R * 1.25, 0.42); ctx.fillStyle = st ? GOLD : MOON; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = U * 0.34; ctx.stroke(); star4(ctx, -R * 0.1, -R * 0.12, R * 0.6, 0.42); ctx.fillStyle = '#ffffff'; ctx.fill();
      text(String(i + 1), 0, U * 0.15, R * 0.8, INK, 'center', { outline: false, w: '800', ls: 0 });
    } else { const sh = game.mapNo && game.mapNo.i === i ? Math.sin(game.mapNo.t * 40) * game.mapNo.t * U * 0.5 : 0; ctx.translate(sh, 0); star4(ctx, 0, 0, R * 0.95, 0.42); ctx.fillStyle = 'rgba(30,26,70,0.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(170,180,230,0.35)'; ctx.lineWidth = U * 0.2; ctx.stroke(); }
    ctx.restore();
    if (i === 14 && open && !st) drawHexling('king', p.x - R * 1.5, p.y + R * 1.5, U * 1.3, { mood: 'smug', ph: 1, lookX: 0.6, lookY: -0.4 });
    if (st) for (let k = 0; k < 3; k++) starIcon(p.x + (k - 1) * U * 1.5, p.y + R * 1.55 + (k === 1 ? U * 0.3 : 0), U * 0.7, k < st);
  }
  if (game.mapNo) { game.mapNo.t -= dt; const p = mapPos(game.mapNo.i); ctx.globalAlpha = clamp(game.mapNo.t * 2, 0, 1); text('clear night ' + save.unlocked + ' first', clamp(p.x, U * 16, W - U * 16), p.y - U * 4.5, U * 1.7, ROSE); ctx.globalAlpha = 1; if (game.mapNo.t <= 0) game.mapNo = null; }
  const sel = hot >= 0 ? hot : Math.min(15, save.unlocked - 1), L = LEVELS[sel], best = save.best[sel];
  text('NIGHT ' + (sel + 1) + '  ·  ' + L.name + (best ? '  ·  best ' + best : ''), W / 2, H - U * 8.2, U * 1.8, PAPER, 'center');
  btn('go', W / 2, H - U * 3.8, U * 24, U * 5, (save.stars[sel] ? 'REPLAY' : 'PLAY') + ' NIGHT ' + (sel + 1), GOLD, () => loadLevel(sel), { fs: U * 1.9, pulse: !save.stars[sel] });
}

// ---- meet the comets ----
function drawGuide() {
  dim(0.45); text('THE LAST FREE STARS', W / 2, U * 4.6, U * 3, PAPER, 'center', { w: '800', ls: 0.26 });
  btn('back', U * 5.5, U * 5, U * 6, U * 5.2, '', MOON, () => setScene('title'), { icon: ICON.back });
  text('Tap anywhere while a comet is flying to use its power.', W / 2, U * 8.2, U * 1.5, DIM, 'center', { w: '500' });
  const cols = 4, gw = Math.min(W * 0.235, U * 30), gh = (H - U * 10.6) / 2, x0 = W / 2 - gw * cols / 2, y0 = U * 9.8;
  COMET_ORDER.forEach((t, i) => {
    const d = COMETS[t], x = x0 + (i % cols) * gw + gw * 0.04, y = y0 + ((i / cols) | 0) * gh + gh * 0.04, w = gw * 0.92, h = gh * 0.92; panel(x, y, w, h, { edge: d.col });
    const r = Math.min(h * 0.13, U * 2.8); ctx.globalCompositeOperation = 'lighter'; glowAt(x + w / 2, y + r * 1.7, r * 2.6, d.light, 0.5); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    drawComet(t, x + w / 2, y + r * 1.7 + Math.sin(T * 2 + i) * r * 0.12, r, { mood: 'idle', ph: i * 1.3 });
    let ty = y + r * 3.15; text(d.name, x + w / 2, ty, U * 1.9, d.col, 'center', { w: '800', ls: 0.16 }); ty += U * 2.3;
    for (const ln of wrap(d.power, w - U * 2.4, U * 1.25)) { text(ln, x + w / 2, ty, U * 1.25, PAPER, 'center', { w: '500', outline: false }); ty += U * 1.7; }
    const bio = wrap('"' + d.bio + '"', w - U * 2.4, U * 1.1); if (ty + bio.length * U * 1.5 < y + h) for (const ln of bio) { text(ln, x + w / 2, ty + U * 0.3, U * 1.1, GOLD, 'center', { w: '500', outline: false }); ty += U * 1.5; }
  });
}

// ---- the story, told once ----
const STORY = ['One night, the Hexlings crept out and stole every star.', 'They locked the starlight away in their crooked towers.', 'Only the comets got away.', 'Pull back the old moon. Send them home.'];
function inked(w) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
function lit(x, y, r, rgb, a) { ctx.globalCompositeOperation = 'lighter'; glowAt(x, y, r, rgb, a); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
function drawStory(dt) {
  const st = game.story; st.t += dt; dim(0.5); const line = STORY[st.i], n = Math.min(line.length, (st.t * 34) | 0); if (n < line.length && ((st.t * 34) | 0) !== (((st.t - dt) * 34) | 0)) SFX.type();
  const cy = H * 0.4, r = U * 5;
  if (st.i === 0) {
    for (let k = 0; k < 3; k++) { const x = W / 2 + (k - 1) * r * 3.4 + Math.sin(T * 1.5 + k) * U, y = cy + Math.abs(Math.sin(T * 5 + k * 2)) * -U * 1.5; lit(x + r * 0.9, y - r * 1.1, r * 1.6, '255,225,140', 0.7); ctx.fillStyle = GOLD; star4(ctx, x + r * 0.9, y - r * 1.1, r * 0.6, 0.36); ctx.fill(); inked(U * 0.3); drawHexling(k === 1 ? 'hex' : 'mini', x, y, r * (k === 1 ? 1 : 0.7), { mood: 'laugh', ph: k, lookX: 0.7, lookY: -0.5 }); }
  } else if (st.i === 1) {
    const x = W / 2, y = cy + r; ctx.save(); ctx.translate(x, y + r * 1.6); ctx.rotate(-0.09); ctx.translate(-x, -y - r * 1.6); ctx.fillStyle = '#3a2468'; ctx.beginPath(); ctx.moveTo(x - r * 1.1, y + r * 1.6); ctx.lineTo(x - r * 0.8, y - r * 1.5); ctx.lineTo(x - r * 1.2, y - r * 1.5); ctx.lineTo(x, y - r * 2.9); ctx.lineTo(x + r * 1.2, y - r * 1.5); ctx.lineTo(x + r * 0.8, y - r * 1.5); ctx.lineTo(x + r * 1.1, y + r * 1.6); ctx.closePath(); ctx.fill(); inked(U * 0.4);
    lit(x, y - r * 0.3, r * 1.6, '255,225,140', 0.6 + 0.3 * Math.sin(T * 3)); ctx.fillStyle = GOLD; rr(ctx, x - r * 0.3, y - r * 0.8, r * 0.6, r, r * 0.3); ctx.fill(); inked(U * 0.4); ctx.restore(); drawHexling('helm', x + r * 2.3, y + r * 0.7, r * 0.8, { mood: 'smug', ph: 2, lookX: -0.6 });
  } else if (st.i === 2) {
    ['ember', 'prism', 'bolt', 'nova'].forEach((t, k) => { const x = W / 2 + (k - 1.5) * r * 2.3, y = cy + Math.sin(T * 2.4 + k * 1.3) * U * 1.4; lit(x, y, r * 1.8, COMETS[t].light, 0.5); drawComet(t, x, y, r * 0.75, { mood: k % 2 ? 'aim' : 'idle', ph: k }); });
  } else {
    const x = W / 2, y = cy; lit(x, y, r * 3.4, '255,235,170', 0.45); ctx.beginPath(); ctx.arc(x, y, r * 1.9, -0.39, Math.PI + 0.39); ctx.arc(x, y - r * 1.04, r * 1.78, Math.PI - 0.177, 0.177, true); ctx.closePath(); ctx.fillStyle = '#ffe9a8'; ctx.fill(); inked(U * 0.4); drawComet('ember', x, y - r * 0.2 + Math.sin(T * 3) * U * 0.4, r * 0.7, { mood: 'aim', ph: 1 });
  }
  const fs = Math.min(U * 2.5, W * 0.027), lines = wrap(line.slice(0, n), W * 0.8, fs); lines.forEach((ln, k) => text(ln, W / 2, H * 0.72 + k * fs * 1.5, fs, PAPER, 'center', { w: '500' }));
  for (let k = 0; k < STORY.length; k++) { ctx.fillStyle = k === st.i ? GOLD : 'rgba(170,180,230,0.35)'; ctx.beginPath(); ctx.arc(W / 2 + (k - 1.5) * U * 2, H - U * 4.5, U * 0.45, 0, TAU); ctx.fill(); }
  if (st.t > 0.8) { ctx.globalAlpha = 0.5 + 0.4 * Math.sin(T * 4); text(st.i === STORY.length - 1 ? 'tap to begin' : 'tap', W / 2, H - U * 2.2, U * 1.4, DIM, 'center', { w: '500' }); ctx.globalAlpha = 1; }
  btn('skip', W - U * 7, U * 4.5, U * 10, U * 4.4, 'SKIP', '#8a86b8', () => endStory(), { fs: U * 1.5 });
}
function storyTap() { const st = game.story, line = STORY[st.i]; if (st.t * 34 < line.length) { st.t = line.length / 34; return; } if (st.i < STORY.length - 1) { st.i++; st.t = 0; SFX.click(); } else endStory(); }
function endStory() { save.story = 1; persist(); game.story = null; loadLevel(0); }

// ---- the ending, earned once ----
const ENDING = ['The last tower fell, and the sky filled up again.', 'The Hexlings sulked for a week.', 'Then they asked, very politely, to keep just one.', 'A small one. For a night-light.'];
function drawEnding(dt) {
  const t = game.sceneT; dim(0.25);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) { const R = rng(i * 31 + 5), x = R() * W, y = R() * groundY * 0.8, k = clamp(t * 0.6 - i * 0.03, 0, 1); if (k > 0) { glowAt(x, y, U * 2.4 * k, '255,225,140', 0.4 * k * (0.7 + 0.3 * Math.sin(T * 2 + i))); ctx.globalAlpha = k; ctx.fillStyle = '#fffdf0'; star4(ctx, x, y, U * (0.5 + R() * 0.7) * k, 0.3); ctx.fill(); } }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const fs = Math.min(U * 2.3, W * 0.026); ENDING.forEach((ln, k) => { const a = clamp((t - 1.5 - k * 2.4) / 1, 0, 1); if (a > 0) { ctx.globalAlpha = a; text(ln, W / 2, H * 0.22 + k * fs * 2, fs, k === 3 ? GOLD : PAPER, 'center', { w: '500' }); } }); ctx.globalAlpha = 1;
  const a = clamp((t - 9.5) / 1.2, 0, 1);
  if (a > 0) {
    const x = W / 2, y = groundY - U * 4.6, r = U * 4.2; lit(x + r * 1.5, y - r * 0.5, r * 1.8, '255,225,140', 0.8 * a); ctx.globalAlpha = a; ctx.fillStyle = GOLD; star4(ctx, x + r * 1.5, y - r * 0.5 + Math.sin(T * 2) * U * 0.4, r * 0.45, 0.36); ctx.fill(); inked(U * 0.26);
    drawHexling('king', x - r * 0.4, y, r, { mood: 'idle', ph: 1, lookX: 0.8, lookY: -0.2, grounded: true, alpha: a }); drawHexling('mini', x - r * 2.2, y + r * 0.55, r * 0.45, { mood: 'laugh', ph: 2, lookX: 0.8, alpha: a }); ctx.globalAlpha = 1;
  }
  if (t > 11.5) { text('THANK YOU FOR PLAYING', W * 0.8, H - U * 8.6, U * 1.4, DIM, 'center', { ls: 0.3, w: '500' }); btn('endok', W * 0.8, H - U * 4.4, U * 24, U * 5.2, 'BACK TO THE SKY', GOLD, () => goMap(), { fs: U * 1.8 }); }
  else btn('skip', W - U * 7, U * 4.5, U * 10, U * 4.4, 'SKIP', '#8a86b8', () => { game.sceneT = 12; }, { fs: U * 1.5 });
}

// ---- HUD ----
function drawHUD(dt) {
  const L = curL(), rift = game.level === RIFT_I, ch = chapterOf(game.level), C = CHAPTERS[ch];
  game.shown += (game.score - game.shown) * Math.min(1, dt * 8); if (Math.abs(game.score - game.shown) < 6) game.shown = game.score;
  // first-time name tags
  if (game.labels && game.labels.length && game.labelT > 0 && !game.overlay) {
    ctx.globalAlpha = clamp(game.labelT, 0, 1) * clamp((7 - game.labelT) * 2, 0, 1);
    for (const l of game.labels) { const px = clamp(X(l.x), U * 14, W - U * 14), py = Y(l.y) - U * 2.4 + Math.sin(T * 2 + l.x) * U * 0.3, fs = U * 1.35, tw = textW(l.txt, fs) + U * 2; ctx.fillStyle = 'rgba(11,9,32,0.82)'; rr(ctx, px - tw / 2, py - U * 1.3, tw, U * 2.6, U * 1.3); ctx.fill(); ctx.strokeStyle = l.col; ctx.lineWidth = DPR * 1.5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(px, py + U * 1.3); ctx.lineTo(px, py + U * 2.6); ctx.stroke(); text(l.txt, px, py + U * 0.1, fs, l.col, 'center', { outline: false }); }
    ctx.globalAlpha = 1;
  }
  const s = U * 5.2; btn('pause', U * 4.6, U * 4.6, s, s, '', MOON, () => { if (game.phase !== 'done') openOverlay('pause'); }, { icon: ICON.pause });
  btn('retry', U * 4.6 + s * 1.25, U * 4.6, s, s, '', MOON, () => { if (game.phase === 'done') return; if (rift) openOverlay('pause'); else loadLevel(game.level); }, { icon: ICON.retry });
  // score and the three stars
  text(String(Math.round(game.shown)), W / 2, U * 4, U * 3.6, PAPER, 'center', { w: '800' });
  if (rift) text('WAVE ' + game.rift.wave + '   ·   RUN ' + (game.rift.total + (game.phase === 'done' && game.hexAlive === 0 ? 0 : Math.round(game.shown))), W / 2, U * 7.6, U * 1.5, C.col, 'center');
  else {
    const bw = U * 22, bx = W / 2 - bw / 2, by = U * 7.4, mx = game.th[1] * 1.08, k = clamp(game.shown / mx, 0, 1);
    ctx.fillStyle = 'rgba(11,9,32,0.75)'; rr(ctx, bx - 2, by - 2, bw + 4, U * 0.9 + 4, U * 0.6); ctx.fill(); if (k > 0.01) { ctx.fillStyle = GOLD; rr(ctx, bx, by, bw * k, U * 0.9, U * 0.45); ctx.fill(); }
    [0.06, game.th[0] / mx, game.th[1] / mx].forEach((p, i) => starIcon(bx + bw * p, by + U * 0.45, U * 1.25, i === 0 ? game.hexAlive === 0 : game.shown >= game.th[i - 1]));
  }
  // hexlings left
  const hx = W - U * 4;
  if (game.hexAlive > 0) { drawHexling('hex', hx - U * 5.6, U * 4.6, U * 1.9, { mood: game.laughT > 0 ? 'laugh' : 'idle', ph: 4, lookX: -0.6, lookY: 0.3 }); text('×' + game.hexAlive, hx - U * 3, U * 4.8, U * 2.4, '#e6c8ff', 'left'); }
  else starIcon(hx - U * 3, U * 4.6, U * 2.2, true, 1 + Math.sin(T * 6) * 0.08);
  if (WIND) {
    const dir = WIND > 0 ? 1 : -1, wx = W - U * 9, wy = U * 9.6, n = Math.min(3, Math.ceil(Math.abs(WIND) / 0.8)); text('WIND', wx, wy, U * 1.3, '#c8e0ff', 'center'); ctx.strokeStyle = '#c8e0ff'; ctx.lineWidth = U * 0.35; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const ax = wx + dir * (U * 3.6 + i * U * 1.5 + ((T * 1.5) % 1) * U * 0.6); ctx.beginPath(); ctx.moveTo(ax - dir * U * 0.6, wy - U * 0.7); ctx.lineTo(ax, wy); ctx.lineTo(ax - dir * U * 0.6, wy + U * 0.7); ctx.stroke(); }
  }
  // who's in the sling, and what a tap does
  if (!game.overlay) {
    const f = game.flyer;
    if (game.phase === 'fly' && f && !f.dead && !game.used && (!f.touched || f.comet === 'nova' || f.comet === 'golem')) { const d = COMETS[f.comet], p = 1 + Math.sin(T * 9) * 0.05; text('TAP!  ' + d.verb, W / 2, H - U * 3, U * 2.4 * p, d.col, 'center', { w: '800', ls: 0.14 }); }
    else if (game.phase === 'aim' && game.cur && game.hop >= 1 && !game.tut) { const d = COMETS[game.cur.type]; text(d.name, U * 3, H - U * 3.5, U * 1.8, d.col, 'left', { w: '800', ls: 0.16 }); text(d.power, U * 3, H - U * 1.5, U * 1.25, PAPER, 'left', { w: '500' }); }
  }
  // the night's name card
  if (game.banner > 0 && !game.overlay) {
    const a = clamp(game.banner, 0, 1) * clamp((3 - game.banner) * 3, 0, 1), y = H * 0.3 - (1 - a) * U * 2; ctx.globalAlpha = a;
    text(rift ? (game.rift.daily ? 'DAILY RIFT' : 'RIFT RUN') : C.name + '  ·  NIGHT ' + (game.level + 1), W / 2, y, U * 1.7, C.col, 'center', { ls: 0.3 });
    text(rift ? 'WAVE ' + game.rift.wave : L.name, W / 2, y + U * 4.4, U * 4.4, PAPER, 'center', { w: '800', ls: 0.12 });
    if (L.tip && !game.tut) text(L.tip, W / 2, y + U * 8.6, U * 1.55, GOLD, 'center', { w: '500' }); ctx.globalAlpha = 1;
  }
  // first night: show, don't tell
  if (game.tut && !game.overlay) {
    game.tutT += dt;
    if (game.tut === 'drag' && game.phase === 'aim' && !game.drag && game.hop >= 1 && game.banner < 0.6) {
      const k = (game.tutT * 0.55) % 1, e = smooth(clamp(k * 1.6, 0, 1)), a = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, k * 6), px = X(SLING_X - e * 4.4), py = Y(POUCH_Y - e * 2.6);
      ctx.globalAlpha = a * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = U * 0.3; ctx.setLineDash([U * 0.7, U * 0.7]); ctx.beginPath(); ctx.moveTo(X(SLING_X), Y(POUCH_Y)); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(px, py, U * 2.6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = U * 0.35; ctx.stroke(); ctx.globalAlpha = 1;
      text('DRAG BACK, THEN LET GO', X(SLING_X) + U * 5, Y(POUCH_Y + 6.5), U * 2.1, '#ffffff', 'left', { w: '800' });
    } else if (game.tut === 'drag' && game.drag) text('LET GO!', X(SLING_X) + U * 5, Y(POUCH_Y + 6.5), U * 2.1, GOLD, 'left', { w: '800' });
  }
}

// ---- cards over the game ----
function drawOverlay(dt) {
  const o = game.overlay; game.ovT += dt; const t = game.ovT, k = outBack(Math.min(1, t * 3.5)); dim(0.5 * Math.min(1, t * 4));
  const rift = game.level === RIFT_I, pw = Math.min(W * 0.62, U * 56), ph = Math.min(H * 0.86, U * 40), px = W / 2 - pw / 2, py = H / 2 - ph / 2 + (1 - k) * U * 5, cx = W / 2; uiA = Math.min(1, t * 5); ctx.globalAlpha = uiA;
  const C = CHAPTERS[chapterOf(game.level)]; const bw = pw * 0.29, bh = U * 5.6, by = py + ph - U * 5.2;
  if (o === 'pause') {
    panel(px, py, pw, ph); text('PAUSED', cx, py + U * 5, U * 3.4, PAPER, 'center', { w: '800', ls: 0.3 });
    text(rift ? 'WAVE ' + game.rift.wave : 'NIGHT ' + (game.level + 1) + '  ·  ' + curL().name, cx, py + U * 9, U * 1.6, C.col, 'center');
    btn('resume', cx, py + U * 15.5, pw * 0.62, bh * 1.1, 'KEEP GOING', GOLD, () => { game.overlay = null; }, { fs: U * 2.3 });
    if (!rift) btn('prs', cx - pw * 0.16, py + U * 22.6, pw * 0.3, bh, 'RESTART', MOON, () => loadLevel(game.level), { fs: U * 1.7 });
    btn('pmap', rift ? cx : cx + pw * 0.16, py + U * 22.6, rift ? pw * 0.62 : pw * 0.3, bh, rift ? 'END RUN' : 'SKY MAP', ROSE, () => { if (rift) { riftRecord(game.rift.total); goTitle(); } else goMap(); }, { fs: U * 1.7 });
    toggles(cx - U * 3.25, py + ph - U * 6, U * 5.2);
  } else if (o === 'win') {
    panel(px, py, pw, ph, { edge: GOLD }); const fin = game.level === LEVELS.length - 1;
    text(game.level === 14 ? 'THE KING IS DOWN!' : fin ? 'THE SKY IS WHOLE' : pick3(['NIGHT CLEARED', 'STARLIGHT FREED', 'TOWERS DOWN'], game.level), cx, py + U * 4.6, U * 3, GOLD, 'center', { w: '800', ls: 0.2 });
    text('NIGHT ' + (game.level + 1) + '  ·  ' + curL().name, cx, py + U * 8, U * 1.5, C.col, 'center');
    for (let i = 0; i < 3; i++) {
      const at = 0.45 + i * 0.4, on = i < game.stars && t > at; if (on && game.starsShown <= i) { game.starsShown = i + 1; SFX.star(i); buzz(12); }
      const pk = on ? 1 + Math.max(0, 1 - (t - at) * 4) * 0.7 : 1, sx = cx + (i - 1) * U * 9, sy = py + U * 15 - (i === 1 ? U * 1.4 : 0);
      if (on) { lit(sx, sy, U * 7, '255,225,140', 0.45 * uiA); ctx.globalAlpha = uiA; } starIcon(sx, sy, U * (i === 1 ? 4.2 : 3.5), on, pk);
    }
    const sc = Math.round(game.final * clamp((t - 0.3) / 1.2, 0, 1)); text(String(sc), cx, py + U * 23, U * 4, PAPER, 'center', { w: '800' });
    const n = game.spared ? game.spared.length : 0, sub = n ? n + ' comet' + (n > 1 ? 's' : '') + ' to spare  +' + n * 10000 : '';
    if (game.newBest && t > 1.5) { const p = 1 + Math.sin(T * 8) * 0.06; text('NEW BEST!', cx, py + U * 27.4, U * 2 * p, ROSE, 'center', { w: '800', ls: 0.2 }); }
    else if (sub) text(sub, cx, py + U * 27.4, U * 1.5, MOON, 'center', { w: '500' });
    else if (game.stars < 3) text('3 stars at ' + game.th[1], cx, py + U * 27.4, U * 1.5, DIM, 'center', { w: '500' });
    btn('wmap', cx - bw * 1.08, by, bw, bh, 'SKY MAP', MOON, () => goMap(), { fs: U * 1.6 });
    btn('wre', cx, by, bw, bh, 'REPLAY', MOON, () => loadLevel(game.level), { fs: U * 1.6 });
    btn('wnext', cx + bw * 1.08, by, bw, bh, fin ? (game.finale ? 'THE END' : 'SKY MAP') : 'NEXT', GOLD, () => { if (game.finale) { save.ended = 1; persist(); camHome(); clearWorld(); game.queue = []; setBackdrop('clear', 3, 9); setScene('ending'); } else if (fin) goMap(); else loadLevel(game.level + 1); }, { fs: U * 1.9, pulse: true });
  } else if (o === 'lose') {
    panel(px, py, pw, ph, { edge: HEXC });
    text('OUT OF COMETS', cx, py + U * 4.8, U * 3, '#e6c8ff', 'center', { w: '800', ls: 0.2 });
    const n = game.hexAlive, m = Math.min(n, 5); for (let i = 0; i < m; i++) drawHexling(i % 2 ? 'mini' : 'hex', cx + (i - (m - 1) / 2) * U * 6.5, py + U * 14 - Math.abs(Math.sin(T * 7 + i)) * U * 1.2, U * (i % 2 ? 2 : 2.8), { mood: 'laugh', ph: i * 1.7, lookY: 0.2, alpha: uiA });
    text(n === 1 ? 'One Hexling held on. So close!' : n + ' Hexlings are still giggling.', cx, py + U * 21, U * 1.8, PAPER, 'center', { w: '500' });
    const tip = curL().tip; if (tip) wrap('hint: ' + tip, pw - U * 6, U * 1.4).forEach((ln, i) => text(ln, cx, py + U * 24.6 + i * U * 2, U * 1.4, GOLD, 'center', { w: '500' }));
    btn('lmap', cx - bw * 0.8, by, bw * 1.2, bh, 'SKY MAP', MOON, () => goMap(), { fs: U * 1.7 });
    btn('lre', cx + bw * 0.8, by, bw * 1.2, bh, 'TRY AGAIN', GOLD, () => loadLevel(game.level), { fs: U * 1.9, pulse: true });
  } else if (o === 'rwin') {
    panel(px, py, pw, ph, { edge: HEXC }); text('WAVE ' + game.rift.wave + ' CLEARED', cx, py + U * 5, U * 3, GOLD, 'center', { w: '800', ls: 0.2 });
    text('this wave', cx, py + U * 10.5, U * 1.4, DIM, 'center', { w: '500' }); text('+' + game.final, cx, py + U * 13.6, U * 3, PAPER, 'center', { w: '800' });
    text('run total', cx, py + U * 18.5, U * 1.4, DIM, 'center', { w: '500' }); text(String(Math.round(game.rift.total * clamp(t / 1, 0, 1))), cx, py + U * 22.4, U * 4.4, GOLD, 'center', { w: '800' });
    if (game.newBest) text('NEW BEST RUN!', cx, py + U * 27, U * 1.9, ROSE, 'center', { w: '800', ls: 0.2 });
    btn('rend', cx - bw * 0.8, by, bw * 1.2, bh, 'BANK & END', MOON, () => goTitle(), { fs: U * 1.6 });
    btn('rnext', cx + bw * 0.8, by, bw * 1.2, bh, 'NEXT WAVE', GOLD, () => { game.rift.wave++; loadLevel(RIFT_I); }, { fs: U * 1.9, pulse: true });
  } else if (o === 'rlose') {
    panel(px, py, pw, ph, { edge: HEXC }); const tot = game.rift.total, cleared = game.rift.wave - 1;
    text('THE RIFT CLOSES', cx, py + U * 5, U * 3, '#e6c8ff', 'center', { w: '800', ls: 0.2 });
    text(cleared + ' wave' + (cleared === 1 ? '' : 's') + ' cleared', cx, py + U * 10, U * 1.6, PAPER, 'center', { w: '500' });
    text(String(Math.round(tot * clamp(t / 1, 0, 1))), cx, py + U * 16.5, U * 5, GOLD, 'center', { w: '800' });
    if (game.newBest) text('NEW BEST RUN!', cx, py + U * 22, U * 1.9, ROSE, 'center', { w: '800', ls: 0.2 }); else text('best run ' + (save.riftBest || 0), cx, py + U * 22, U * 1.5, DIM, 'center', { w: '500' });
    if (game.rift.daily) text("today's best " + ((save.daily && save.daily.b) || 0) + '  ·  same towers for everyone', cx, py + U * 25.4, U * 1.3, MOON, 'center', { w: '500' });
    btn('xt', cx - bw * 0.8, by, bw * 1.2, bh, 'TITLE', MOON, () => goTitle(), { fs: U * 1.7 });
    btn('xa', cx + bw * 0.8, by, bw * 1.2, bh, 'GO AGAIN', GOLD, () => startRift(!!game.rift.daily), { fs: U * 1.9, pulse: true });
  }
  ctx.globalAlpha = 1; uiA = 1;
}

function drawUI(dt) {
  btns = []; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; uiA = 1; const sc = game.scene;
  if (sc === 'title') drawTitle(); else if (sc === 'map') drawMap(dt); else if (sc === 'guide') drawGuide(); else if (sc === 'story') drawStory(dt); else if (sc === 'ending') drawEnding(dt);
  else if (sc === 'play') { if (game.overlay) drawOverlay(dt); else drawHUD(dt); }
  if (game.fade > 0) { game.fade = Math.max(0, game.fade - dt * 2.6); ditherFill(game.fade, 0, 0, W, H); }
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

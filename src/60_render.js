// =====================================================================
//  RENDER - the world, back to front
// =====================================================================
let vignette = null;
let scanCv = null;
function bakeVignette() {
  const q = Math.max(2, Math.round(DPR * 2.5)), w = Math.ceil(W / q), h = Math.ceil(H / q); vignette = mkCanvas(w, h); const g = vignette.getContext('2d'); g.fillStyle = 'rgb(4,3,14)';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const b = ditherLv(clamp((Math.hypot(x + 0.5 - w / 2, y + 0.5 - h / 2) - h * 0.45) / (w * 0.75 - h * 0.45), 0, 1) * 0.62, x, y, 3); if (b > 0) { g.globalAlpha = b; g.fillRect(x, y, 1, 1); } }
  const sp = Math.max(3, Math.round(DPR * 3)); scanCv = mkCanvas(1, H); const sg = scanCv.getContext('2d'); sg.fillStyle = 'rgba(4,3,14,0.22)'; for (let y = 0; y < H; y += sp) sg.fillRect(0, y, 1, Math.max(1, Math.round(sp / 3)));
}

const HORN = { dx: 3.05, dy: 1.86 };   // crescent tips relative to the pouch
function drawSlingBack() { const t = Y(POUCH_Y + 0.6) - 1.8 * S, b = Y(0) + 0.3 * S; pix(X(SLING_X), (t + b) / 2, 3.8 * S, (b - t) / 2, Math.max(1, S * 0.15), 1, drawSlingBackV); }
function drawSlingBackV() {
  const cx = X(SLING_X), cy = Y(POUCH_Y + 0.6), s = S;
  // plinth
  const top = Y(POUCH_Y - 2.55), bot = Y(0), pw = 1.15 * s;
  let gr = ctx.createLinearGradient(cx - pw, 0, cx + pw, 0); gr.addColorStop(0, '#8f9ac4'); gr.addColorStop(0.45, '#6b76a0'); gr.addColorStop(1, '#2e3558');
  ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = s * 0.1; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - pw * 0.72, top); ctx.lineTo(cx + pw * 0.72, top); ctx.lineTo(cx + pw, bot); ctx.lineTo(cx - pw, bot); ctx.closePath(); ctx.fill(); ctx.stroke();
  rr(ctx, cx - pw * 1.35, bot - s * 0.7, pw * 2.7, s * 0.75, s * 0.15); ctx.fill(); ctx.stroke(); rr(ctx, cx - pw * 1.05, top - s * 0.1, pw * 2.1, s * 0.55, s * 0.15); ctx.fill(); ctx.stroke();
  drawRune(ctx, cx, (top + bot) / 2 - s * 0.2, s * 1.2, 5, 'rgba(143,240,255,' + (0.6 + 0.3 * Math.sin(T * 2)) + ')', 'rgba(16,18,44,0.55)');
  drawRune(ctx, cx, (top + bot) / 2 + s * 1.6, s * 0.9, 2, 'rgba(143,240,255,0.5)', 'rgba(16,18,44,0.55)');
  // the old moon
  ctx.beginPath(); ctx.arc(cx, cy, 3.3 * s, -0.391, Math.PI + 0.391, false); ctx.arc(cx, cy - 1.8 * s, 3.1 * s, Math.PI - 0.1766, 0.1766, true); ctx.closePath();
  gr = ctx.createLinearGradient(cx - 3 * s, cy - 2 * s, cx + 2 * s, cy + 3.3 * s); gr.addColorStop(0, '#fffdf0'); gr.addColorStop(0.5, '#ffe9a8'); gr.addColorStop(1, '#c89a58');
  ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = s * 0.11; ctx.stroke();
  ctx.fillStyle = 'rgba(160,110,50,0.28)'; for (const [dx, dy, r] of [[-1.6, 2.1, 0.32], [0.4, 2.6, 0.42], [1.9, 1.9, 0.26], [-0.5, 2.2, 0.18]]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); ctx.fill(); }
  addLight(SLING_X, POUCH_Y - 1.2, 7, '255,235,170', 0.22);
}
function pouchPos() {
  let x = SLING_X, y = POUCH_Y;
  if (game.drag) { x += game.drag.x; y += game.drag.y; }
  else if (game.snap > 0) { const k = game.snap; x += Math.sin(k * 26) * k * 1.3; y += Math.cos(k * 22) * k * 0.4; }
  return { x, y };
}
function drawBand(front) {
  const p = pouchPos(), sd = front ? 1 : -1; const ax = X(SLING_X + sd * HORN.dx), ay = Y(POUCH_Y + HORN.dy), px = X(p.x), py = Y(p.y);
  const st = game.drag ? Math.hypot(game.drag.x, game.drag.y) / MAX_DRAG : 0;
  ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = S * (0.34 - st * 0.1); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(px - sd * S * 0.2, py); ctx.stroke();
  ctx.strokeStyle = mix('#c8f6ff', '#ff8ac0', st); ctx.lineWidth = S * (0.2 - st * 0.08); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(px - sd * S * 0.2, py); ctx.stroke();
  if (front) { ctx.fillStyle = '#6b76a0'; ctx.strokeStyle = INK; ctx.lineWidth = S * 0.08; rr(ctx, px - S * 0.55, py + S * 0.55, S * 1.1, S * 0.5, S * 0.2); ctx.fill(); ctx.stroke(); }
}
function trajectory(n, step) {
  const v = aimVel(); let x = SLING_X + game.drag.x, y = POUCH_Y + game.drag.y, vx = v.vx, vy = v.vy; const out = [], h = 1 / 180; let t = 0, next = step;
  while (out.length < n * 2) { vy += GRAV * h; if (WIND) vx += WIND * h; vx *= 1 / (1 + h * 0.03); x += vx * h; y += vy * h; t += h; if (t >= next) { next += step; out.push(x, y); if (y < 0) break; } }
  return out;
}
function drawBody(b, dt) {
  if (b.kind === 'ground') return; const px = X(b.x), py = Y(b.y);
  if (px < -S * 12 || px > W + S * 12) return;
  if (b.shape === 'box') {
    const w = 2 * b.hw * S, h = 2 * b.hh * S; ctx.save(); ctx.translate(px, py); ctx.rotate(-b.a);
    if (b.kind === 'frag') {
      const m = MATS[b.mat]; ctx.globalAlpha = clamp(b.life, 0, 1); ctx.fillStyle = b.frozen ? '#cdf6ff' : m.a; rr(ctx, -w / 2, -h / 2, w, h, h * 0.3); ctx.fill(); ctx.strokeStyle = m.edge; ctx.lineWidth = Math.max(1, S * 0.07); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (b.mat === 'moss') {
      const m = MATS.moss, sq = b.sq || 0; ctx.translate(0, h / 2); ctx.scale(1 + sq * 0.08, 1 - sq * 0.4); ctx.fillStyle = m.b; ctx.strokeStyle = m.edge; ctx.lineWidth = S * 0.1; rr(ctx, -w / 2, -h, w, h, h * 0.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = m.a; const n = Math.max(3, Math.round(b.hw * 2 / 0.9)); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + 0.5) / n; ctx.beginPath(); ctx.arc(x, -h * 0.82, w / n * 0.55, Math.PI, 0); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = m.hi; for (let i = 0; i < n; i += 2) { ctx.beginPath(); ctx.arc(-w / 2 + w * (i + 0.4) / n, -h * 1.05, S * 0.09, 0, TAU); ctx.fill(); }
    } else {
      const stage = b.hp === Infinity ? 0 : (b.hp < b.maxhp * 0.34 ? 2 : b.hp < b.maxhp * 0.67 ? 1 : 0); const t = blockTex(b.mat, b.hw, b.hh, stage, b.frozen), p = 3 * S / BS;
      ctx.drawImage(t, -w / 2 - p, -h / 2 - p, w + 2 * p, h + 2 * p);
      if (b.burn > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,110,30,' + (0.28 + 0.12 * Math.sin(T * 18 + b.seed)) + ')'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.globalCompositeOperation = 'source-over'; }
      if (b.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.7, b.flash * 5) + ')'; ctx.fillRect(-w / 2, -h / 2, w, h); }
    }
    ctx.restore();
    if (b.mat === 'volt') addLight(b.x, b.y, 3.4, '255,210,90', 0.28 + 0.2 * Math.sin(T * 6 + b.seed));
    else if (b.mat === 'crystal' && QUALITY > 0) addLight(b.x, b.y, Math.max(b.hw, b.hh) * 1.2, '90,210,255', 0.1);
  } else if (b.mat === 'boulder') {
    const stage = b.hp < b.maxhp * 0.34 ? 2 : b.hp < b.maxhp * 0.67 ? 1 : 0, t = boulderTex(b.r, stage, b.frozen), d = 2 * b.r * S, p = 3 * S / BS;
    ctx.save(); ctx.translate(px, py); ctx.rotate(-b.a); ctx.drawImage(t, -d / 2 - p, -d / 2 - p, d + 2 * p, d + 2 * p);
    if (b.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.7, b.flash * 5) + ')'; ctx.beginPath(); ctx.arc(0, 0, d / 2, 0, TAU); ctx.fill(); } ctx.restore();
  } else if (b.kind === 'hex') {
    b.blink -= dt; if (b.blink < -0.12) b.blink = rnd(2, 6); if (b.hurtT > 0) b.hurtT -= dt;
    const f = game.flyer && !game.flyer.dead ? game.flyer : null; let tx, ty;
    if (f) { const dx = f.x - b.x, dy = f.y - b.y, dl = Math.hypot(dx, dy) || 1; tx = dx / dl; ty = -dy / dl; }
    else if (game.drag || game.scene !== 'play') { const dx = SLING_X - b.x, dy = POUCH_Y - b.y, dl = Math.hypot(dx, dy); tx = dx / dl; ty = -dy / dl; }
    else { tx = Math.sin(T * 0.6 + b.ph) * 0.8; ty = Math.sin(T * 0.43 + b.ph * 2) * 0.4; }
    b.lookX += (tx - b.lookX) * Math.min(1, dt * 8); b.lookY += (ty - b.lookY) * Math.min(1, dt * 8);
    const near = f && Math.hypot(f.x - b.x, f.y - b.y) < 13;
    const mood = b.frozen ? 'hurt' : near ? 'scared' : game.laughT > 0 ? 'laugh' : (b.hurtT > 0 || b.hp < b.maxhp * 0.5) ? 'hurt' : b.hk === 'king' ? 'smug' : 'idle';
    const hover = b.gs === 0 ? Math.sin(T * 3 + b.ph) * 0.25 * S : 0, hop = mood === 'laugh' ? -Math.abs(Math.sin(T * 12 + b.ph)) * 0.3 * S : 0;
    drawHexling(b.hk, px, py + hover + hop, b.r * S, { sq: b.sq, ph: b.ph, tilt: b.awake ? clamp(-b.vx * 0.03, -0.45, 0.45) : 0, lookX: b.lookX, lookY: b.lookY, blink: b.blink < 0 ? 1 : 0, mood, frozen: b.frozen, flash: b.flash, grounded: b.gs === 1 });
    if (b.hk === 'king') addLight(b.x, b.y + b.r * 1.8, 2.4, '255,240,170', 0.5);
    if (b.hpShow > 0) { b.hpShow -= dt; const bw = b.r * S * 1.6, bx = px - bw / 2, by = py - b.r * S * (b.hk === 'king' ? 2.3 : 1.75); ctx.globalAlpha = Math.min(1, b.hpShow * 2); ctx.fillStyle = INK; rr(ctx, bx - 2, by - 2, bw + 4, S * 0.3 + 4, S * 0.15); ctx.fill(); ctx.fillStyle = ROSE; rr(ctx, bx, by, bw * clamp(b.hp / b.maxhp, 0, 1), S * 0.3, S * 0.12); ctx.fill(); ctx.globalAlpha = 1; }
  } else if (b.kind === 'comet') {
    const d = COMETS[b.comet], sp = Math.hypot(b.vx, b.vy);
    drawComet(b.comet, px, py, b.r * S, { rot: b.touched ? -b.a : clamp(-Math.atan2(b.vy, Math.abs(b.vx) + 1) * 0.45, -0.6, 0.6), sq: b.sq, mood: b.touched ? 'dizzy' : 'fly', ph: b.seed, blaze: b.blaze, fuse: b.comet === 'nova' && b.touched && !game.used });
    addLight(b.x, b.y, b.r * (b.blaze ? 5 : 3.4), d.light, 0.5);
  }
}
function drawWorld(dt) {
  S = S0 * cam.z; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const sh = game.shake; const shx = sh > 0 ? (Math.random() - 0.5) * sh * S * 0.9 : 0, shy = sh > 0 ? (Math.random() - 0.5) * sh * S * 0.9 : 0;
  drawSky(dt); ctx.translate(shx, shy); drawGround();
  const play = game.scene === 'play', showWorld = game.scene === 'play' || game.scene === 'title';
  if (showWorld) {
    // rift gates
    portals.forEach((p, i) => { for (const [x, y] of [[p.ax, p.ay], [p.bx, p.by]]) { const px = X(x), py = Y(y), r = 2 * S; addLight(x, y, 4.5, '170,120,255', 0.4);
      ctx.fillStyle = 'rgba(8,4,26,0.75)'; ctx.beginPath(); ctx.ellipse(px, py, r * 0.72, r, 0, 0, TAU); ctx.fill();
      for (let k = 0; k < 3; k++) { ctx.strokeStyle = [HEXC, MOON, '#ffffff'][k]; ctx.lineWidth = S * (0.26 - k * 0.08); ctx.setLineDash([S * (1.2 - k * 0.3), S * 0.6]); ctx.lineDashOffset = -T * S * (2 + k) * (k % 2 ? -1 : 1); ctx.beginPath(); ctx.ellipse(px, py, r * (0.72 + k * 0.08), r * (1 + k * 0.08), 0, 0, TAU); ctx.stroke(); } ctx.setLineDash([]);
      if (Math.random() < dt * 6) part(x + rnd(-1.4, 1.4), y + rnd(-2, 2), 0, 0, 0.6, pick(['+', '.', '*']), i % 2 ? MOON : HEXC, { g: 0 }); } });
    drawSlingBack(); drawBand(false);
    // waiting comets
    if (play || game.scene === 'title') {
      const cheer = game.phase === 'done' && game.hexAlive === 0;
      for (let i = 0; i < game.queue.length; i++) { const q = queuePos(i), t = game.queue[i], d = COMETS[t]; const hop = Math.abs(Math.sin(T * (cheer ? 9 : 2.4) + i * 1.3)) * (cheer ? 1.2 : 0.22);
        drawComet(t, X(q.x), Y(q.y + d.r - 1.1 + hop) , d.r * S * 0.92, { mood: 'wait', ph: i * 1.7 }); }
      if (game.cur) {
        const d = COMETS[game.cur.type]; let p = pouchPos(), rot = 0, sq = 0, mood = 'idle';
        if (game.hop < 1) { const q = queuePos(0), t = game.hop; p = { x: lerp(q.x, SLING_X, t), y: lerp(q.y, POUCH_Y, t) + Math.sin(t * Math.PI) * 4 }; rot = -t * TAU; }
        else if (game.drag) { const L = Math.hypot(game.drag.x, game.drag.y); mood = L > 1 ? 'aim' : 'idle'; sq = -L / MAX_DRAG * 0.35; rot = L > 0.3 ? clamp(-Math.atan2(-game.drag.y, -game.drag.x), -0.9, 0.9) * 0.5 : 0; }
        game._cur = p; drawComet(game.cur.type, X(p.x), Y(p.y), d.r * S, { mood, rot, sq, ph: 3 }); addLight(p.x, p.y, d.r * 3, d.light, 0.35);
      }
    }
    drawBand(true);
    // last shot's path, a quiet aiming aid
    if (play && game.prevTrail.length) { ctx.fillStyle = 'rgba(200,210,255,0.22)'; for (let i = 0; i < game.prevTrail.length; i += 2) { const p = game.prevTrail[i]; if (p) { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), S * 0.11, 0, TAU); ctx.fill(); } } }
    // ropes
    for (const rp of ropes) { const ax = X(rp.ax), ay = Y(rp.ay), bx = X(rp.b.x), by = Y(rp.b.y); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = S * 0.3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); const rl = Math.hypot(bx - ax, by - ay), rn = Math.max(1, Math.round(rl / (S * 0.8))), ra = Math.atan2(by - ay, bx - ax) - Math.PI / 2; for (let q = 0; q <= rn; q++) drawGlyph(q === 0 ? 'o' : q % 2 ? '|' : ':', '#f0cf8a', lerp(ax, bx, q / rn), lerp(ay, by, q / rn), 0.8, 1, ra); }
    // bodies: statics, blocks, creatures, comets
    for (const b of bodies) if (b.isStatic) drawBody(b, dt);
    for (const b of bodies) if (!b.isStatic && b.kind !== 'hex' && b.kind !== 'comet') drawBody(b, dt);
    for (const b of bodies) if (b.kind === 'hex') drawBody(b, dt);
    for (const b of bodies) if (b.kind === 'comet') drawBody(b, dt);
    // star shards
    for (const s of shards) { if (s.got) continue; const px = X(s.x), py = Y(s.y + Math.sin(T * 2 + s.ph) * 0.3); addLight(s.x, s.y, 3.2, '255,225,140', 0.45); ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(T * 1.5 + s.ph) * 0.3); star4(ctx, 0, 0, S * 1.15, 0.36); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = S * 0.09; ctx.stroke(); star4(ctx, -S * 0.1, -S * 0.1, S * 0.5, 0.36); ctx.fillStyle = '#fffdf0'; ctx.fill(); ctx.restore(); }
    // singularities
    for (const sg of sings) { const px = X(sg.x), py = Y(sg.y), r = S * (0.6 + Math.min(1, sg.t / 0.4) * 1.5 + Math.sin(T * 30) * 0.06); ctx.fillStyle = '#03020a'; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d8ccff'; ctx.lineWidth = S * 0.12; ctx.stroke(); ctx.strokeStyle = '#8a6cff'; ctx.lineWidth = S * 0.1; ctx.setLineDash([S * 0.9, S * 0.7]); ctx.lineDashOffset = T * S * 9; ctx.beginPath(); ctx.arc(px, py, r * 1.7, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(px, py, r * 2.5, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  }
  // ---- light: everything additive in one pass ----
  ctx.globalCompositeOperation = 'lighter';
  if (showWorld) {
    for (const b of game.active) { // comet ribbons
      const tr = b.tr; if (!tr || tr.length < 6) continue; const d = COMETS[b.comet], n = tr.length / 2; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgb(' + d.light + ')';
      ctx.fillStyle = ctx.strokeStyle; const pq = Math.max(1, S * 0.15); for (let i = 1; i < n; i++) { const k = i / n, sz = Math.max(pq, Math.round(b.r * S * 1.3 * k / pq) * pq); ctx.globalAlpha = k * 0.6; ctx.fillRect(Math.round((X(tr[2 * i]) - sz / 2) / pq) * pq, Math.round((Y(tr[2 * i + 1]) - sz / 2) / pq) * pq, sz, sz); }
    }
    if (play && game.drag && game.cur && Math.hypot(game.drag.x, game.drag.y) > 1) { // aim arc
      const pts = trajectory(16, 0.06), d = COMETS[game.cur.type];
      for (let i = 0; i < pts.length; i += 2) { const k = 1 - i / 34, px = X(pts[i]), py = Y(pts[i + 1]), ph = (T * 3 + i * 0.25) % 1; const pq = Math.max(1, S * 0.15), sz = pq * (k > 0.6 ? 3 : 2), on = ((i / 2 + Math.floor(T * 8)) % 3) !== 0; ctx.globalAlpha = k * (on ? 1 : 0.45); ctx.fillStyle = 'rgb(' + d.light + ')'; ctx.fillRect(Math.round((px - sz / 2) / pq) * pq, Math.round((py - sz / 2) / pq) * pq, sz, sz); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round((px - pq / 2) / pq) * pq, Math.round((py - pq / 2) / pq) * pq, pq, pq); }
    }
    for (const bm of booms) {
      bm.t += dt; const k = bm.t / (bm.puff ? 0.35 : 0.5); if (k >= 1) { bm.dead = true; continue; } const px = X(bm.x), py = Y(bm.y), r = bm.R * S * outCubic(k);
      if (!bm.puff) glowAt(px, py, bm.R * S * (1.2 - k * 0.3), bm.rgb, (1 - k) * 0.9);
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = 'rgb(' + bm.rgb + ')'; ctx.lineWidth = S * (bm.puff ? 0.25 : 0.6) * (1 - k) + 1; { const pq = Math.max(1, S * 0.15), nn = Math.max(8, Math.round(r * 0.9 / pq)), sq = pq * (bm.puff ? 1 : 2); ctx.fillStyle = ctx.strokeStyle; for (let q = 0; q < nn; q++) { const an = q * TAU / nn + k; ctx.fillRect(Math.round((px + Math.cos(an) * r) / pq) * pq, Math.round((py + Math.sin(an) * r) / pq) * pq, sq, sq); } }
      if (bm.ice) for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * r * 0.5, py + Math.sin(a) * r * 0.5); ctx.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); ctx.stroke(); }
    }
    booms = booms.filter(b => !b.dead);
    const f = game.flyer; // tap cue
    if (play && f && !f.dead && !game.used && (!f.touched || f.comet === 'nova' || f.comet === 'golem') && game.flyT > 0.15) { const k = (T * 1.8) % 1; ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.arc(X(f.x), Y(f.y), f.r * S * (1.3 + k * 1.3), 0, TAU); ctx.stroke(); }
    for (const g of glows) glowAt(X(g.x), Y(g.y), g.r * S, g.rgb, g.a);
  }
  glows.length = 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // ---- glyphs: sparks, dust and debris ----
  for (const p of parts) {
    p.life -= dt; if (p.life <= 0) continue; p.vy += GRAV * 0.6 * p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.bounce && p.y < 0.2 && p.vy < 0) { p.y = 0.2; p.vy *= -0.4; p.vx *= 0.6; p.vr *= 0.5; }
    const a = Math.min(1, p.life / p.max * 2);
    if (p.ch === 'px') { const pq = Math.max(1, S * 0.15), sz = pq * p.size; ctx.globalAlpha = a > 0.5 ? 1 : (Math.floor(T * 20) % 2 ? 1 : 0.35); ctx.fillStyle = p.col; ctx.fillRect(Math.round(X(p.x) / pq) * pq, Math.round(Y(p.y) / pq) * pq, sz, sz); continue; }
    if (p.kind === 'smoke') { ctx.globalAlpha = a * 0.35; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.size * S * (1.3 - a * 0.5) * 0.5, 0, TAU); ctx.fill(); }
    else if (showWorld) drawGlyph(p.ch, p.col, X(p.x), Y(p.y), p.size * cam.z, a, p.rot);
  }
  parts = parts.filter(p => p.life > 0); ctx.globalAlpha = 1;
  if (showWorld) { drawFreed(dt); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); drawMotes(dt);
  if (showWorld) {
    // hexling chatter
    for (const s of says) {
      s.life -= dt; if (s.b.dead) s.life = 0; if (s.life <= 0) continue; const k = outBack(Math.min(1, (s.max - s.life) * 5)) * Math.min(1, s.life * 4), px = X(s.b.x), py = Y(s.b.maxY) - U * 3.2 - (s.b.hk === 'king' ? U * 3 : 0), fs = U * 1.9, tw = textW(s.text, fs) + U * 2.2, th = U * 3.2;
      ctx.save(); ctx.translate(px, py); ctx.scale(k, k); ctx.fillStyle = 'rgba(244,238,255,0.96)'; ctx.strokeStyle = INK; ctx.lineWidth = DPR * 2; rr(ctx, -tw / 2, -th / 2, tw, th, U * 1.2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-U * 0.7, th / 2 - 1); ctx.lineTo(0, th / 2 + U * 1.1); ctx.lineTo(U * 0.7, th / 2 - 1); ctx.fill(); ctx.stroke(); ctx.fillRect(-U * 0.62, th / 2 - DPR * 2.5, U * 1.24, DPR * 3);
      text(s.text, 0, 0, fs, '#3a1a5a', 'center', { outline: false }); ctx.restore();
    }
    says = says.filter(s => s.life > 0);
    // floating words and scores
    for (const p of pops) {
      p.life -= dt; if (p.life <= 0) continue; const age = p.max - p.life, k = outBack(Math.min(1, age * 5)), fs = U * (p.big ? 3.6 : 2.3) * k;
      ctx.globalAlpha = Math.min(1, p.life * 2); text(p.text, clamp(X(p.x), U * 8, W - U * 8), Y(p.y + age * 1.6), fs, p.col, 'center', { w: '800' });
    }
    pops = pops.filter(p => p.life > 0); ctx.globalAlpha = 1;
  }
  if (game.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(' + game.flashCol + ',' + (game.flash * 0.4) + ')'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (vignette) ctx.drawImage(vignette, 0, 0, W, H); if (scanCv) ctx.drawImage(scanCv, 0, 0, W, H);
  // a hard hit tears the picture for a frame or two, like a bad signal
  if (game.shake > 0.3) for (let i = 0; i < 3; i++) { const gh = Math.round(H * rnd(0.015, 0.06)), gy = Math.round(rnd(H - gh)), dx = Math.round(rnd(-1, 1) * U * 2.5 * game.shake); ctx.drawImage(cv, 0, gy, cv.width, gh, dx, gy, cv.width, gh); }
}

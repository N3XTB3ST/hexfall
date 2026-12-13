// =====================================================================
//  EFFECTS - everything loose in the air is a glyph: sparks, dust, words
// =====================================================================
let says = [];
function part(x, y, vx, vy, life, ch, col, o) {
  if (parts.length > 700) parts.shift();
  const p = { x, y, vx, vy, life, max: life, ch, col, g: 1, size: 1, rot: 0, vr: 0, bounce: false };
  if (o) Object.assign(p, o); parts.push(p);
}
function pop(x, y, text, col, big) { pops.push({ x, y, text, col, life: 1.7, max: 1.7, big: !!big }); }
function say(b, text, col) { for (const s of says) if (s.b === b) return; if (says.length < 3) says.push({ b, text, col: col || PAPER, life: 1.9, max: 1.9 }); }
function addLight(x, y, r, rgb, a) { if (glows.length < 90) glows.push({ x, y, r, rgb, a }); }
function sparkle(x, y, cols, n, spd) {
  for (let i = 0; i < n; i++) { const a = rnd(TAU), sp = rnd(spd); part(x, y, Math.cos(a) * sp, Math.sin(a) * sp, rnd(0.4, 1), pick(['*', '+', '.', "'"]), pick(cols), { g: 0.2 }); }
}
const WORDS = { wood: ['KRAK!', 'SNAP!', 'CRUNCH!'], stone: ['KRUNK!', 'THOOM!', 'SMASH!'], ice: ['TINK!', 'SHATTER!', 'KSSH!'] };
function burstDebris(b) {
  const m = MATS[b.mat] || MATS.timber; const area = b.shape === 'box' ? 4 * b.hw * b.hh : Math.PI * b.r * b.r; const n = clamp(Math.round(area * 2.2), 6, 20);
  const hw = b.shape === 'box' ? b.hw : b.r, hh = b.shape === 'box' ? b.hh : b.r;
  for (let i = 0; i < n; i++) {
    const a = rnd(TAU), sp = rnd(3, 15);
    part(b.x + rnd(-hw, hw), b.y + rnd(-hh, hh), Math.cos(a) * sp + b.vx * 0.3, Math.sin(a) * sp + 6 + b.vy * 0.3, rnd(1.0, 2.2), pick(m.deb), pick([m.a, m.b, m.hi]), { bounce: true, vr: rnd(-8, 8), size: rnd(0.8, 1.4) });
  }
  if (Math.random() < 0.4) pop(b.x, b.y + 1, pick(WORDS[b.frozen ? 'ice' : m.snd] || WORDS.wood), m.hi);
}
function spawnFrags(b) {
  const m = MATS[b.mat]; if (!m || b.shape !== 'box' || bodies.filter(x => x.kind === 'frag').length > 24) return;
  const n = clamp(Math.round(b.hw * b.hh * 1.5), 1, 3);
  for (let i = 0; i < n; i++) {
    const f = mkBody({ shape: 'box', kind: 'frag', x: b.x + rnd(-0.5, 0.5) * b.hw, y: b.y + rnd(-0.5, 0.5) * b.hh, hw: rnd(0.3, 0.65), hh: rnd(0.22, 0.42), a: rnd(3), mat: b.mat, d: m.d, f: m.f, e: 0.15, awake: true });
    f.vx = b.vx * 0.5 + rnd(-5, 5); f.vy = b.vy * 0.5 + rnd(8); f.w = rnd(-7, 7); f.life = rnd(2.2, 3.2); f.frozen = b.frozen;
  }
}
function explode(x, y, R, power, dmg, col) {
  for (const b of bodies) {
    if (b.isStatic || b.dead) continue; const dx = b.x - x, dy = b.y - y; const d = Math.hypot(dx, dy); if (d > R) continue;
    const f = 1 - d / R; wake(b); if (b.hk === 'flyer') b.gs = 1;
    const nx = d > 0.01 ? dx / d : 0, ny = d > 0.01 ? dy / d : 1; let dv = power * f * b.invMass; if (dv > 38) dv = 38;
    b.vx += nx * dv; b.vy += ny * dv + dv * 0.25; b.w += rnd(-0.2, 0.2) * dv;
    if (b.kind !== 'comet') damage(b, dmg * f, null);
  }
  for (const rp of ropes) if (!rp.cut && segDist(x, y, rp.ax, rp.ay, rp.b.x, rp.b.y) < R * 0.7) cutRope(rp);
  booms.push({ x, y, R, t: 0, rgb: col || '255,180,90' });
  game.shake = Math.max(game.shake, 0.55); game.flash = 0.5; game.flashCol = col || '255,180,90'; cam.z += 0.04;
  const C1 = ['#ffffff', '#fff1a8', '#ffb13b', '#ff6a1f', '#ff5f9d'];
  for (let i = 0; i < 40; i++) { const a = rnd(TAU), sp = rnd(8, 34); part(x, y, Math.cos(a) * sp, Math.sin(a) * sp, rnd(0.4, 1.2), pick(['@', '#', '*', '+', '.']), pick(C1), { g: 0.3, size: rnd(0.9, 1.6) }); }
  for (let i = 0; i < 14; i++) { const a = rnd(TAU), sp = rnd(2, 6); part(x, y, Math.cos(a) * sp, Math.sin(a) * sp + 2, rnd(1.4, 2.4), 'o', '#5a4a78', { g: -0.15, kind: 'smoke', size: rnd(1.5, 3) }); }
  SFX.boom(); buzz(60);
}
function damage(Xb, amt, by) {
  if (Xb.isStatic || Xb.dead || Xb.hp === Infinity || amt <= 0 || Xb.kind === 'frag') return;
  let m = 1; if (by && by.kind === 'comet') { const t = MULT[by.comet]; if (t && t[Xb.mat]) m = t[Xb.mat]; } if (Xb.frozen) m *= 2.5;
  Xb.hp -= amt * m; Xb.flash = 0.14; if (Xb.kind === 'hex') { Xb.hpShow = 2.2; Xb.hurtT = 0.6; } if (Xb.hk === 'flyer') { Xb.gs = 1; wake(Xb); }
  if (Xb.hp <= 0) kill(Xb);
}
const COMBO = ['', '', 'DOUBLE!', 'TRIPLE!', 'MEGA COMBO!', 'HEXFALL!!'];
function kill(Xb) {
  if (Xb.dead) return; Xb.dead = true; wakeAround(Xb.minX - 0.6, Xb.minY - 0.6, Xb.maxX + 0.6, Xb.maxY + 1.2);
  for (const rp of ropes) if (rp.b === Xb) rp.cut = true;
  if (Xb.kind === 'hex') {
    game.shotKills = (game.shotKills || 0) + 1; const k = HEXK[Xb.hk]; let pts = k.score;
    if (SIMT - game.lastKill < 1.6) game.combo++; else game.combo = 1; game.lastKill = SIMT;
    if (game.combo >= 2) { pts += 1000 * (game.combo - 1); pop(Xb.x, Xb.y + 4.5, COMBO[Math.min(5, game.combo)] + ' x' + game.combo, MOON, true); SFX.combo(game.combo); }
    game.score += pts; pop(Xb.x, Xb.y + 2, '' + pts, '#e9a6ff', Xb.hk === 'king');
    for (let i = 0; i < 16; i++) { const a = rnd(TAU), sp = rnd(2, 9); part(Xb.x, Xb.y, Math.cos(a) * sp, Math.sin(a) * sp, rnd(0.6, 1.4), pick(['@', 'o', '*', '.']), i % 3 ? HEXC : GOLD, { g: -0.1 }); }
    for (let i = 0; i < 26; i++) { const a = rnd(TAU), sp = rnd(3, 13); part(Xb.x + Math.cos(a) * Xb.r * 0.6, Xb.y + Math.sin(a) * Xb.r * 0.6, Math.cos(a) * sp, Math.sin(a) * sp + 4, rnd(0.7, 1.6), 'px', pick([HEXC, HEXC, '#5a2a9a', '#e3b8ff', '#ffc93a', '#fffbe8']), { bounce: true, size: i % 4 ? 1 : 2 }); }
    addLight(Xb.x, Xb.y, 6, '200,110,255', 0.7); booms.push({ x: Xb.x, y: Xb.y, R: Xb.r * 2.6, t: 0, rgb: '200,120,255', puff: true });
    // the starlight it stole goes home
    const n = Xb.hk === 'king' ? 5 : 1; for (let i = 0; i < n; i++) freed.push({ x: Xb.x + rnd(-1, 1) * i, y: Xb.y, t: -i * 0.12, fx: rnd(0.2, 0.95), fy: rnd(0.06, 0.4), s: Xb.hk === 'king' && i === 0 ? 1.8 : rnd(0.8, 1.2) });
    SFX.pop();
    if (!bodies.some(b => b.kind === 'hex' && !b.dead)) { game.killCam = { x: Xb.x, y: Xb.y, t: 1.5 }; game.slow = Math.max(game.slow, 1.0); game.shake = Math.max(game.shake, 0.5); pop(Xb.x, Xb.y + 6.5, 'LAST ONE!', GOLD, true); buzz(40); }
    if (Xb.hk === 'king') { game.slow = 1.3; game.shake = 0.9; } else if (Math.random() < 0.35) game.slow = Math.max(game.slow, 0.3);
  } else if (Xb.kind === 'block') {
    const m = MATS[Xb.mat]; game.score += m.score; pop(Xb.x, Xb.y, '' + m.score, m.hi); burstDebris(Xb); spawnFrags(Xb); SFX.brk(Xb.frozen ? 'ice' : m.snd);
    if (Xb.mat === 'volt') explode(Xb.x, Xb.y, 9, 520, 140, '255,90,140');
  }
}
function ignite(b) { if (b.dead || b.isStatic) return; const m = MATS[b.mat]; if ((m && m.burns) || b.kind === 'hex') { if (b.burn <= 0) SFX.fire(); b.burn = Math.max(b.burn, 6); b.frozen = false; wake(b); } }
function freeze(b) { if (b.dead || b.isStatic || b.kind === 'comet') return; b.frozen = true; b.burn = 0; b.flash = 0.2; }
function handleImpacts() {
  const L = impacts; impacts = [];
  for (let i = 0; i < L.length; i += 5) {
    const A = L[i], Bb = L[i + 1], sp = L[i + 2], px = L[i + 3], py = L[i + 4];
    for (const Xb of [A, Bb]) { if (Xb.kind === 'comet' && !Xb.touched && sp > 1) Xb.touched = true; if (sp > 3 && (Xb.kind === 'hex' || Xb.kind === 'comet')) Xb.sq = Math.max(Xb.sq, Math.min(1, sp / 16)); }
    if (A.hk === 'flyer' && sp > 1) A.gs = 1; if (Bb.hk === 'flyer' && sp > 1) Bb.gs = 1;
    const com = A.kind === 'comet' ? A : Bb.kind === 'comet' ? Bb : null; const oth = com === A ? Bb : A;
    if (com && com.comet === 'ember' && (sp > 3 || com.blaze)) ignite(oth);
    if (A.burn > 0 && sp > 2) ignite(Bb); if (Bb.burn > 0 && sp > 2) ignite(A);
    if ((A.mat === 'moss' || Bb.mat === 'moss') && sp > 3) { SFX.spring(); const o = A.mat === 'moss' ? Bb : A; const ms = A.mat === 'moss' ? A : Bb; ms.sq = 1; sparkle(px, py, [MINT, '#ffffff'], 6, 6); if (o.kind === 'comet') o.touched = false; }
    if (sp < 4) continue;
    const mA = A.mass, mB = Bb.mass; const mu = !isFinite(mA) ? mB : !isFinite(mB) ? mA : mA * mB / (mA + mB); const base = mu * (sp - 4); damage(A, base, Bb); damage(Bb, base, A);
    const v = Math.min(1, sp / 22); const mat = (A.kind === 'comet' || A.kind === 'ground') ? Bb : A; const snd = mat.frozen ? 'ice' : ((MATS[mat.mat] || {}).snd || 'wood'); SFX.hit(snd, v);
    if (sp > 9) {
      if (com) {
        const d = COMETS[com.comet]; for (let k = 0; k < 9; k++) { const a = rnd(TAU), s2 = rnd(2, 10); part(px, py, Math.cos(a) * s2, Math.sin(a) * s2, rnd(0.4, 0.9), pick(d.trail), pick([d.col, d.hi, '#ffffff']), { g: 0.4 }); }
        booms.push({ x: px, y: py, R: 1.5 + sp * 0.06, t: 0, rgb: d.light, puff: true });
        game.shake = Math.max(game.shake, Math.min(0.35, sp / 80)); if (sp > 16) game.slow = Math.max(game.slow, 0.06);
      } else for (let k = 0; k < 3; k++) part(px, py, rnd(-3, 3), rnd(4), 0.6, pick(['.', "'", ',']), '#9a96b8');
    }
  }
}
function cutRope(rp) {
  if (rp.cut) return; rp.cut = true; wake(rp.b); SFX.snap(); const mx = (rp.ax + rp.b.x) / 2, my = (rp.ay + rp.b.y) / 2;
  sparkle(mx, my, ['#e8c890', '#ffffff'], 10, 6); pop(mx, my, 'SNAP!', '#e8c890');
  for (let i = 0; i < 6; i++) part(lerp(rp.ax, rp.b.x, i / 6), lerp(rp.ay, rp.b.y, i / 6), rnd(-1, 1), 0, 0.9, pick(['|', "'", '.']), '#c9a46a', { g: 0.3 });
}
function singPull(sg, h) {
  for (const b of bodies) {
    if (b.isStatic || b.dead || b.kind === 'comet') continue; const dx = sg.x - b.x, dy = sg.y - b.y; const d = Math.hypot(dx, dy);
    if (d > 14 || d < 0.3) continue; wake(b); if (b.hk === 'flyer') b.gs = 1; const f = (1 - d / 14) * 60 * h; b.vx += dx / d * f; b.vy += dy / d * f - GRAV * h * 0.6 * (1 - d / 14);
  }
}

// =====================================================================
//  COMET POWERS
// =====================================================================
function useAbility() {
  const b = game.flyer; if (!b || b.dead || game.used) return false; const t = b.comet;
  if (t === 'nova') { game.used = true; b.dead = true; explode(b.x, b.y, 9, 560, 170, '210,150,255'); return true; }
  if (b.touched && t !== 'golem') return false; game.used = true; b.sq = 0.8;
  if (t === 'prism') {
    const sp = Math.hypot(b.vx, b.vy), a0 = Math.atan2(b.vy, b.vx);
    for (const da of [-0.2, 0.2]) { const c = mkBody({ shape: 'circle', x: b.x, y: b.y, r: b.r, d: 3.6, kind: 'comet', f: 0.5, e: 0.25, awake: true }); c.comet = 'prism'; c.vx = Math.cos(a0 + da) * sp; c.vy = Math.sin(a0 + da) * sp; c.tr = []; game.active.push(c); }
    sparkle(b.x, b.y, ['#ffffff', '#56e0ff'], 20, 10); SFX.ability(1.4);
  } else if (t === 'bolt') {
    const sp = Math.hypot(b.vx, b.vy) || 1; const ns = Math.min(66, Math.max(sp * 2.2, 44)); b.vx = b.vx / sp * ns; b.vy = b.vy / sp * ns;
    for (let i = 0; i < 14; i++) part(b.x, b.y, -b.vx * 0.1 + rnd(-2, 2), -b.vy * 0.1 + rnd(-2, 2), 0.4, pick(['=', '-', '~']), '#fff07a', { g: 0 });
    SFX.ability(2); game.shake = 0.15; booms.push({ x: b.x, y: b.y, R: 3, t: 0, rgb: '255,230,80', puff: true });
  } else if (t === 'ember') {
    b.blaze = true; b.vx *= 1.25; b.vy *= 1.25; for (const o of bodies) if (Math.hypot(o.x - b.x, o.y - b.y) < 6) ignite(o);
    for (let i = 0; i < 24; i++) { const a = rnd(TAU); part(b.x, b.y, Math.cos(a) * 9, Math.sin(a) * 9, 0.6, pick(['^', '*', "'"]), '#ffb13b', { g: -0.3 }); }
    booms.push({ x: b.x, y: b.y, R: 6, t: 0, rgb: '255,140,50', puff: true }); SFX.fire(); SFX.ability(0.7);
  } else if (t === 'void') { b.dead = true; sings.push({ x: b.x, y: b.y, t: 0 }); SFX.voidOpen(); }
  else if (t === 'frost') {
    for (const o of bodies) { if (o.isStatic || o.kind === 'comet') continue; if (Math.hypot(o.x - b.x, o.y - b.y) < 8) freeze(o); }
    booms.push({ x: b.x, y: b.y, R: 8, t: 0, rgb: '170,235,255', ice: true });
    for (let i = 0; i < 34; i++) { const a = rnd(TAU), sp = rnd(4, 16); part(b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp, 0.8, pick(['*', '+', '.']), '#cdf6ff', { g: 0.1 }); }
    addLight(b.x, b.y, 10, '150,230,255', 0.6); SFX.freeze(); pop(b.x, b.y + 3, 'FROZEN!', '#9fe8ff');
  } else if (t === 'golem') { b.r *= 1.75; setMass(b, 3.4 * 4.5); b.swollen = true; b.vy = Math.min(b.vy, -6); updGeom(b); SFX.swell(); game.shake = 0.3; sparkle(b.x, b.y, ['#e8d8b8', '#b8a07a'], 20, 8); }
  else if (t === 'wisp') { b.vx = -b.vx * 1.05; b.vy = Math.max(b.vy, 4) + 6; sparkle(b.x, b.y, [MINT, '#ffffff'], 16, 8); SFX.wisp(); }
  return true;
}
function updSings(dt) {
  for (const sg of sings) {
    sg.t += dt; addLight(sg.x, sg.y, 8, '120,90,255', 0.45 + 0.2 * Math.sin(T * 20));
    for (let k = 0; k < 2; k++) { const a = rnd(TAU), r = rnd(6, 13); part(sg.x + Math.cos(a) * r, sg.y + Math.sin(a) * r, -Math.cos(a) * r * 2.2 - Math.sin(a) * 8, -Math.sin(a) * r * 2.2 + Math.cos(a) * 8, 0.45, pick(['.', "'", '`', '*']), k ? '#8a6cff' : '#e0d0ff', { g: 0 }); }
    if (sg.t > 1.4) { sg.done = true; explode(sg.x, sg.y, 9, 420, 110, '140,110,255'); }
  }
  sings = sings.filter(s => !s.done);
}

// =====================================================================
//  GAME FLOW
// =====================================================================
function aimVel() { const L = Math.hypot(game.drag.x, game.drag.y) || 1; const k = Math.min(L, MAX_DRAG) / MAX_DRAG; return { vx: -game.drag.x / L * MAXV * k, vy: -game.drag.y / L * MAXV * k }; }
function launch() {
  const def = COMETS[game.cur.type]; const v = aimVel();
  const b = mkBody({ shape: 'circle', x: SLING_X + game.drag.x, y: POUCH_Y + game.drag.y, r: def.r, d: def.d, kind: 'comet', f: 0.5, e: 0.25, awake: true });
  b.comet = game.cur.type; b.vx = v.vx; b.vy = v.vy; b.tr = [];
  for (const o of bodies) o.eek = 0; game.shotKills = 0; game.shots++; game.labels = []; game.active = [b]; game.flyer = b; game.cur = null; game.phase = 'fly'; game.flyT = 0; game.used = false;
  game.prevTrail = game.trail; game.trail = []; game.trailT = 0; game.fuseT = 0; game.drag = null; game.dragStart = null; game.snap = 1;
  if (game.tut === 'drag') { game.tut = 'tap'; game.tutT = 0; }
  sparkle(SLING_X, POUCH_Y, ['#fff1a8', MOON], 14, 8); SFX.launch(); buzz(15);
}
function updateWorld(dt) {
  for (const b of bodies) {
    if (b.dead) continue;
    if (b.kind === 'frag') { b.life -= dt; if (b.life < 0) b.dead = true; continue; }
    if (b.burn > 0) {
      b.burn -= dt; damage(b, (b.kind === 'hex' ? 9 : 13) * dt, null);
      if (Math.random() < dt * 2.2) for (const o of bodies) { if (o === b || o.burn > 0 || o.dead) continue; if (o.maxX >= b.minX - 0.4 && o.minX <= b.maxX + 0.4 && o.maxY >= b.minY - 0.4 && o.minY <= b.maxY + 0.6) ignite(o); }
      if (Math.random() < dt * 14) part(rnd(b.minX, b.maxX), rnd(b.y, b.maxY), rnd(-1, 1), rnd(3, 7), rnd(0.4, 0.9), pick(['^', '*', "'", '.']), pick(['#fff1a8', '#ffb13b', '#ff6a1f']), { g: -0.25 });
      if (Math.random() < dt * 5) addLight(b.x, b.y, 4.5, '255,140,50', 0.35);
    }
  }
  for (const rp of ropes) {
    if (rp.cut || rp.b.dead) continue;
    for (const c of game.active) { if (c.dead) continue; if (segDist(c.x, c.y, rp.ax, rp.ay, rp.b.x, rp.b.y) < c.r + 0.25 && Math.hypot(c.x - rp.b.x, c.y - rp.b.y) > (rp.b.r || 1.2) + c.r) cutRope(rp); }
    if (rp.b.burn > 0 && Math.random() < dt * 0.5) cutRope(rp);
  }
  for (const c of game.active) {
    if (c.dead) continue; c.pcd -= dt; if (c.pcd > 0) continue;
    for (const p of portals) {
      let tx = null, ty; if (Math.hypot(c.x - p.ax, c.y - p.ay) < 2.0) { tx = p.bx; ty = p.by; } else if (Math.hypot(c.x - p.bx, c.y - p.by) < 2.0) { tx = p.ax; ty = p.ay; }
      if (tx !== null) {
        const sp = Math.hypot(c.vx, c.vy) || 1; sparkle(c.x, c.y, ['#c8b8ff', MOON], 14, 8); c.x = tx + c.vx / sp * 2.4; c.y = ty + c.vy / sp * 2.4; c.pcd = 0.6; updGeom(c); c.tr = [];
        if (c === game.flyer) game.trail.push(null); sparkle(c.x, c.y, ['#c8b8ff', MOON], 14, 8); SFX.warp(); break;
      }
    }
  }
  for (const s of shards) {
    if (s.got) continue;
    for (const c of game.active) if (!c.dead && Math.hypot(c.x - s.x, c.y - s.y) < c.r + 1.4) {
      s.got = true; game.score += 2000; pop(s.x, s.y + 1.5, '+2000', GOLD); sparkle(s.x, s.y, [GOLD, '#ffffff'], 22, 10); SFX.shard();
      freed.push({ x: s.x, y: s.y, t: 0, fx: rnd(0.2, 0.95), fy: rnd(0.06, 0.4), s: 1.3 }); break;
    }
  }
  ropes = ropes.filter(r => !r.cut && !r.b.dead);
}
// the Hexlings have opinions
const CHAT = ['nyeh nyeh!', "can't hit me", 'la la la~', 'yawn...', 'boo!', 'zzz', 'is that all?', 'try harder!', 'my stars now', 'shiny...'], EEK = ['EEK!', 'UH OH', 'INCOMING!', 'NOPE NOPE'], HAHA = ['HEE HEE!', 'MISSED!', 'HA HA!'];
function chatter(dt) {
  if (game.tut || game.overlay) return;
  if (game.phase === 'aim') { game.chatT -= dt; if (game.chatT < 0) { game.chatT = rnd(4, 10); const hx = bodies.filter(b => b.kind === 'hex'); if (hx.length) say(pick(hx), pick(CHAT), '#e6c8ff'); } }
  const f = game.flyer; if (f && !f.dead) for (const b of bodies) if (b.kind === 'hex' && !b.eek && Math.hypot(b.x - f.x, b.y - f.y) < 9) { b.eek = 1; if (Math.random() < 0.5) say(b, pick(EEK), GOLD); }
}
function updatePlay(dt) {
  SIMT += dt; chatter(dt);
  game.hexAlive = 0; for (const b of bodies) if (b.kind === 'hex') game.hexAlive++;
  if (game.laughT > 0) game.laughT -= dt; if (game.labelT > 0) game.labelT -= dt;
  if (game.phase === 'aim' && !game.drag) game.idleT += dt; else game.idleT = 0;
  if (game.cur && game.hop < 1) game.hop = Math.min(1, game.hop + dt * 2.6);
  updateWorld(dt);
  if (game.phase === 'fly') {
    game.flyT += dt; const f = game.flyer;
    if (f && !f.dead && !f.touched) { game.trailT += dt; if (game.trailT > 0.03) { game.trailT = 0; game.trail.push({ x: f.x, y: f.y }); } }
    if (f && !f.dead && f.comet === 'nova' && f.touched && !game.used) { game.fuseT += dt; if (game.fuseT > 1.6) { game.used = true; f.dead = true; explode(f.x, f.y, 9, 560, 170, '210,150,255'); } }
    for (const b of game.active) {
      if (b.dead) continue; const d = COMETS[b.comet]; const sp = Math.hypot(b.vx, b.vy);
      if (!b.touched || sp > 3) {
        b.tr.push(b.x, b.y); if (b.tr.length > 36) b.tr.splice(0, 2);
        if (Math.random() < dt * (b.blaze ? 60 : 26)) part(b.x + rnd(-b.r, b.r) * 0.6, b.y + rnd(-b.r, b.r) * 0.6, -b.vx * 0.05 + rnd(-1, 1), -b.vy * 0.05 + rnd(-1, 1), rnd(0.35, 0.7), b.blaze ? pick(['^', '*', "'"]) : pick(d.trail), pick([d.col, d.hi]), { g: -0.05 });
      } else if (b.tr.length) b.tr.splice(0, 2);
      if (b.touched && sp < 0.9) { b.restT += dt; if (b.restT > 0.9) { b.dead = true; sparkle(b.x, b.y, [d.col, d.hi], 16, 6); SFX.fizz(); } }
    }
    game.active = game.active.filter(b => !b.dead && bodies.includes(b));
    if ((game.active.length === 0 && sings.length === 0) || game.flyT > 13) { for (const b of game.active) b.dead = true; game.active = []; game.phase = 'settle'; game.settleT = 0; }
  } else if (game.phase === 'settle') {
    game.settleT += dt; let quiet = true;
    for (const b of bodies) if (b.awake && !b.isStatic && b.kind !== 'frag' && (b.vx * b.vx + b.vy * b.vy > 0.6 || b.burn > 0)) quiet = false;
    const burning = bodies.some(b => b.kind === 'hex' && !b.dead && b.burn > 0);
    if ((quiet && game.settleT > 0.7) || (game.settleT > 5 && !burning) || game.settleT > 12) {
      if (game.winPend < 0) {
        if (game.hexAlive === 0) game.winPend = 0.3;
        else {
          if (!game.shotKills) { game.laughT = 1.8; SFX.taunt(); const hx = bodies.filter(b => b.kind === 'hex'); if (hx.length) say(pick(hx), pick(HAHA), '#e6c8ff'); }
          if (!nextComet()) { game.phase = 'done'; game.loseT = 1.0; }
        }
      }
    }
  }
  if (game.hexAlive === 0 && game.winPend < 0 && !game.overlay && game.phase !== 'done') game.winPend = 2.0;
  if (game.winPend >= 0) { game.winPend -= dt; if (game.winPend < 0) finishWin(); }
  if (game.loseT >= 0) { game.loseT -= dt; if (game.loseT < 0) { if (game.hexAlive === 0) { game.phase = 'settle'; finishWin(); return; } openOverlay(game.level === RIFT_I ? 'rlose' : 'lose'); SFX.lose(); if (game.level === RIFT_I) riftRecord(game.rift.total); } }
  // camera
  if (game.phase === 'fly' && game.flyer && !game.flyer.dead) {
    const f = game.flyer; const z = 1.2; const visW = W / (S0 * z), visH = groundY / (S0 * z);
    camT.z = z; camT.x = clamp(f.x + visW * 0.12, visW / 2 - 6, Math.max(visW / 2 - 6, VIEW_W + 6 - visW / 2)); camT.y = Math.max(0, f.y - visH * 0.62);
  } else if (game.killCam && game.killCam.t > 0) {
    const k = game.killCam; k.t -= dt; const z = 1.35; const visW = W / (S0 * z), visH = groundY / (S0 * z);
    camT.z = z; camT.x = clamp(k.x, visW / 2 - 6, Math.max(visW / 2 - 6, VIEW_W + 6 - visW / 2)); camT.y = Math.max(0, k.y - visH * 0.5);
  } else { camT.z = 1; camT.x = VIEW_W / 2; camT.y = 0; }
}
const CONF = [GOLD, ROSE, MOON, MINT, HEXC, '#ff9a3b'];
function confetti() { for (let i = 0; i < 90; i++) part(rnd(12, 104), rnd(24, 42), rnd(-4, 4), rnd(-4, 0), rnd(2.6, 5), pick(['*', '+', '.', '~', 'o']), CONF[i % CONF.length], { g: 0.1, vr: rnd(-4, 4) }); }
function finishWin() {
  game.phase = 'done'; confetti(); const list = game.queue.slice(); if (game.cur) list.unshift(game.cur.type);
  list.forEach((t, i) => { game.score += 10000; const p = i === 0 && game.cur ? { x: SLING_X, y: POUCH_Y } : queuePos(i - (game.cur ? 1 : 0)); pop(p.x, p.y + 2.5 + (i % 2), '+10000', GOLD, true); sparkle(p.x, p.y, [GOLD, '#ffffff'], 10, 6); });
  const bonus = list.length; game.final = game.score; game.spared = list; game.queue = []; game.cur = null; game.drag = null; game.dragStart = null; const L = game.level; const wait = bonus ? 1500 : 800; const tag = ++game.winTag || (game.winTag = 1);
  if (L === RIFT_I) {
    game.rift.total += game.score; game.rift.cleared = game.rift.wave; riftRecord(game.rift.total);
    setTimeout(() => { if (game.scene === 'play' && game.phase === 'done' && game.winTag === tag) { openOverlay('rwin'); SFX.win(); } }, wait); return;
  }
  const s = game.score >= game.th[1] ? 3 : game.score >= game.th[0] ? 2 : 1; game.stars = s;
  const firstClear = !save.stars[L]; game.finale = L === LEVELS.length - 1 && !save.ended;
  save.stars[L] = Math.max(save.stars[L] || 0, s); if (!save.best[L] || game.score > save.best[L]) { save.best[L] = game.score; game.newBest = true; }
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, L + 2)); persist();
  setTimeout(() => { if (game.scene === 'play' && game.phase === 'done' && game.winTag === tag) { openOverlay('win'); SFX.win(); } }, wait);
}

// =====================================================================
//  MAIN - sizing, input, the frame loop
// =====================================================================
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, LOWRES ? 1 : 2);
  W = Math.max(320, Math.round(window.innerWidth * DPR)); H = Math.max(200, Math.round(window.innerHeight * DPR));
  cv.width = W; cv.height = H;
  const floor = Math.round(H * 0.13); groundY = H - floor;
  S0 = Math.min(W / VIEW_W, groundY / MIN_VIEW_H); S = S0 * cam.z; U = Math.min(H / 46, W / 84);
  resetArt(); bakeBackdrop(); bakeVignette();
}
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------------- input ----------------
function evPos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
function hitBtn(p) { for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b; } return null; }
function setDrag(p) {
  const w = toWorld(p.x, p.y); let dx = w.x - game.dragStart.x, dy = w.y - game.dragStart.y; const L = Math.hypot(dx, dy);
  if (L > MAX_DRAG) { dx *= MAX_DRAG / L; dy *= MAX_DRAG / L; } if (POUCH_Y + dy < 0.9) dy = 0.9 - POUCH_Y;
  const was = game.drag ? Math.hypot(game.drag.x, game.drag.y) : 0, now = Math.hypot(dx, dy); if (Math.abs(now - (game.stretchL || 0)) > 0.4) { game.stretchL = now; SFX.stretch(now / MAX_DRAG); }
  game.drag = { x: dx, y: dy };
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit(); if (ptr.pid != null && ptr.down) return; ptr.pid = e.pointerId; const p = evPos(e); ptr.x = p.x; ptr.y = p.y; ptr.down = true; ptr.id = null; ptr.touch = e.pointerType !== 'mouse';
  try { cv.setPointerCapture(e.pointerId); } catch (err) { }
  const b = hitBtn(p); if (b) { ptr.id = b.id; return; }
  if (game.scene === 'story') { storyTap(); return; }
  if (game.scene !== 'play' || game.overlay) return;
  if (game.phase === 'aim' && game.cur && game.hop >= 1) { S = S0 * cam.z; game.dragStart = toWorld(p.x, p.y); game.drag = { x: 0, y: 0 }; game.stretchL = 0; }
  else if (game.phase === 'fly') { if (useAbility() && game.tut === 'tap') game.tut = null; }
});
cv.addEventListener('pointermove', e => { if (ptr.down && e.pointerId !== ptr.pid) return; const p = evPos(e); ptr.x = p.x; ptr.y = p.y; if (game.dragStart && game.drag) { S = S0 * cam.z; setDrag(p); } });
function pointerEnd(e, cancel) {
  if (ptr.pid != null && e.pointerId !== ptr.pid) return; ptr.pid = null;
  const p = evPos(e); ptr.down = false;
  if (ptr.id) { const b = hitBtn(p); const id = ptr.id; ptr.id = null; if (!cancel && b && b.id === id) { SFX.click(); buzz(8); b.fn(); } }
  else if (game.dragStart && game.drag) {
    if (!cancel && game.scene === 'play' && !game.overlay && game.phase === 'aim' && game.cur && Math.hypot(game.drag.x, game.drag.y) > 1.0) launch(); else game.drag = null;
    game.dragStart = null;
  }
  if (ptr.touch) { ptr.x = -1; ptr.y = -1; }
}
cv.addEventListener('pointerup', e => pointerEnd(e, false)); cv.addEventListener('pointercancel', e => pointerEnd(e, true));
cv.addEventListener('contextmenu', e => e.preventDefault());
function togglePause() { if (game.scene !== 'play') return; if (game.overlay === 'pause') game.overlay = null; else if (!game.overlay && game.phase !== 'done') { openOverlay('pause'); game.dragStart = null; } }
window.addEventListener('keydown', e => {
  if (e.repeat) return; audioInit(); const k = e.key;
  if (k === 'Escape' || k === 'p' || k === 'P') { if (game.scene === 'play') togglePause(); else if (game.scene === 'map' || game.scene === 'guide') goTitle(); }
  else if (k === ' ') { e.preventDefault(); if (game.scene === 'story') storyTap(); else if (game.scene === 'play' && !game.overlay && game.phase === 'fly') useAbility(); }
  else if ((k === 'r' || k === 'R') && game.scene === 'play' && game.level !== RIFT_I && game.overlay !== 'win' && game.phase !== 'done') loadLevel(game.level);
});
// Android wrapper hooks
window.onBack = () => {
  const s = game.scene;
  if (s === 'play') { if (game.overlay === 'pause') game.overlay = null; else if (game.overlay === 'win' || game.overlay === 'lose') goMap(); else if (game.overlay) goTitle(); else togglePause(); return true; }
  if (s === 'map' || s === 'guide' || s === 'ending') { goTitle(); return true; }
  if (s === 'story') { endStory(); return true; }
  return false;
};
window.onAppPause = () => { if (game.scene === 'play' && !game.overlay && game.phase !== 'done') openOverlay('pause'); game.dragStart = null; game.drag = null; ptr.pid = null; ptr.down = false; if (AC) AC.suspend(); };
window.onAppResume = () => { if (AC && AC.state !== 'running') AC.resume(); last = 0; };
document.addEventListener('visibilitychange', () => { if (document.hidden) window.onAppPause(); else window.onAppResume(); });

// ---------------- the loop ----------------
let workW = 0, workU = 0, last = 0, acc = 0, ftAvg = 16.7, slowFor = 0, titleChat = 3;
const STEP = 1 / 60;
function simulate(sdt) {
  acc += sdt; let n = 0; while (acc >= STEP && n < 4) { physStep(STEP); acc -= STEP; n++; } if (acc > STEP) acc = 0;
  updSings(sdt); updatePlay(sdt);
}
function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now; const raw = now - last; last = now; const dt = Math.min(0.05, raw / 1000); T += dt; game.sceneT += dt;
  ftAvg += (Math.min(raw, 100) - ftAvg) * 0.05;
  if (ftAvg > 24 && T > 3) { slowFor += dt; if (slowFor > 2.5) { slowFor = 0; if (QUALITY > 0) QUALITY = 0; else if (!LOWRES && (window.devicePixelRatio || 1) > 1) { LOWRES = true; resize(); } } } else slowFor = 0;
  const sc = game.scene;
  if (sc === 'play' && !game.overlay) {
    if (game.tut === 'tap') { const f = game.flyer; if (game.phase !== 'fly') game.tut = null; else if (f && !f.touched && !game.used && game.flyT > 0.42 && game.flyT < 0.8) game.slow = Math.max(game.slow, 0.05); }
    const ff = game.phase === 'settle' && game.settleT > 0.8 && game.winPend < 0 && ftAvg < 19;
    simulate(dt * (game.slow > 0 ? 0.3 : 1) * (ff ? 2 : 1));
    for (const b of bodies) { if (b.flash > 0) b.flash -= dt; if (b.sq > 0) b.sq = Math.max(0, b.sq - dt * 4); }
    if (game.slow > 0) game.slow -= dt; if (game.banner > 0) game.banner -= dt * (game.phase === 'aim' && !game.drag ? 1 : 4);
  } else if (sc === 'title') {
    acc += dt; let n = 0; while (acc >= STEP && n < 3) { physStep(STEP); acc -= STEP; n++; } if (acc > STEP) acc = 0;
    titleChat -= dt; if (titleChat < 0) { titleChat = rnd(3, 7); const hx = bodies.filter(b => b.kind === 'hex'); if (hx.length) say(pick(hx), pick(CHAT), '#e6c8ff'); }
    for (const b of bodies) { if (b.flash > 0) b.flash -= dt; if (b.sq > 0) b.sq = Math.max(0, b.sq - dt * 4); }
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 1.8); if (game.flash > 0) game.flash = Math.max(0, game.flash - dt * 2.2); if (game.snap > 0) game.snap = Math.max(0, game.snap - dt * 3);
  const k = Math.min(1, dt * (game.phase === 'fly' ? 3.2 : 2.2)); cam.x += (camT.x - cam.x) * k; cam.y += (camT.y - cam.y) * k; cam.z += (camT.z - cam.z) * k;
  const t0 = performance.now(); drawWorld(sc === 'play' && game.overlay === 'pause' ? 0 : dt); const t1 = performance.now(); drawUI(dt); musicTick(); const t2 = performance.now(); workW += (t1 - t0 - workW) * 0.05; workU += (t2 - t1 - workU) * 0.05;
}

// test hooks: drive the game from the console
window.__g = game; window.__load = i => loadLevel(i); window.__ab = () => useAbility(); window.__bodies = () => bodies; window.__btns = () => btns; window.__save = () => save;
window.__fire = (dx, dy) => { if (game.phase !== 'aim' || !game.cur) return false; game.hop = 1; game.drag = { x: dx, y: dy }; launch(); return true; };
window.__live = n => { for (let i = 0; i < n; i++) simulate(STEP); return { phase: game.phase, score: game.score, hex: game.hexAlive, overlay: game.overlay }; };
window.__perf = () => ({ ftAvg, workW, workU, QUALITY, LOWRES, W, H, S0, U, bodies: bodies.length, parts: parts.length });

resize(); goTitle(); requestAnimationFrame(frame);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { resetArt(); });
window.__bench = n => { const t = performance.now(); for (let i = 0; i < n; i++) { T += STEP; drawWorld(STEP); drawUI(STEP); } ctx.getImageData(0, 0, 1, 1); return (performance.now() - t) / n; };
window.__clear = () => { for (const b of bodies.slice()) if (b.kind === 'hex' && !b.dead) kill(b); };

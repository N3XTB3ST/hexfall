// =====================================================================
//  PHYSICS - boxes and circles, sequential impulses, sleeping, ropes
// =====================================================================
let bodies = [], nextId = 1, ropes = [], portals = [], shards = [], impacts = [], sings = [];

function mkBody(o) {
  const b = {
    id: nextId++, kind: o.kind || 'block', shape: o.shape, x: o.x, y: o.y, a: o.a || 0, vx: 0, vy: 0, w: 0,
    hw: o.hw || 0, hh: o.hh || 0, r: o.r || 0, f: o.f !== undefined ? o.f : 0.5, e: o.e !== undefined ? o.e : 0.1,
    mat: o.mat, hp: o.hp !== undefined ? o.hp : Infinity, awake: !!o.awake, sleepT: 0, dead: false, isStatic: !!o.isStatic,
    flash: 0, touched: false, restT: 0, burn: 0, frozen: false, gs: o.gs !== undefined ? o.gs : 1, pcd: 0,
    sq: 0, seed: Math.random() * 100
  };
  b.maxhp = b.hp; setMass(b, o.d || 1);
  b.wv = new Float64Array(8); b.wn = new Float64Array(8);
  updGeom(b); bodies.push(b); return b;
}
function setMass(b, d) {
  if (b.isStatic) { b.mass = Infinity; b.invMass = 0; b.invI = 0; return; }
  const area = b.shape === 'box' ? 4 * b.hw * b.hh : Math.PI * b.r * b.r;
  b.mass = area * d; b.invMass = 1 / b.mass;
  const I = b.shape === 'box' ? b.mass * (4 * b.hw * b.hw + 4 * b.hh * b.hh) / 12 : 0.5 * b.mass * b.r * b.r;
  b.invI = 1 / I;
}
function updGeom(b) {
  const cs = Math.cos(b.a), sn = Math.sin(b.a); b.cs = cs; b.sn = sn;
  if (b.shape === 'box') {
    const hw = b.hw, hh = b.hh, L = [-hw, -hh, hw, -hh, hw, hh, -hw, hh], N = [0, -1, 1, 0, 0, 1, -1, 0];
    for (let i = 0; i < 4; i++) {
      const lx = L[2 * i], ly = L[2 * i + 1];
      b.wv[2 * i] = b.x + cs * lx - sn * ly; b.wv[2 * i + 1] = b.y + sn * lx + cs * ly;
      const nx = N[2 * i], ny = N[2 * i + 1];
      b.wn[2 * i] = cs * nx - sn * ny; b.wn[2 * i + 1] = sn * nx + cs * ny;
    }
    const ex = Math.abs(cs) * hw + Math.abs(sn) * hh, ey = Math.abs(sn) * hw + Math.abs(cs) * hh;
    b.minX = b.x - ex; b.maxX = b.x + ex; b.minY = b.y - ey; b.maxY = b.y + ey;
  } else { b.minX = b.x - b.r; b.maxX = b.x + b.r; b.minY = b.y - b.r; b.maxY = b.y + b.r; }
}
let sepRes = 0;
function maxSep(A, B) {
  let best = -Infinity, bi = 0;
  for (let i = 0; i < 4; i++) {
    const nx = A.wn[2 * i], ny = A.wn[2 * i + 1], vx = A.wv[2 * i], vy = A.wv[2 * i + 1]; let mn = Infinity;
    for (let j = 0; j < 4; j++) { const d = nx * (B.wv[2 * j] - vx) + ny * (B.wv[2 * j + 1] - vy); if (d < mn) mn = d; }
    if (mn > best) { best = mn; bi = i; }
  }
  sepRes = best; return bi;
}
function clipSeg(ax, ay, bx, by, nx, ny, off) {
  const da = nx * ax + ny * ay - off, db = nx * bx + ny * by - off; const o = [];
  if (da <= 0) o.push(ax, ay); if (db <= 0) o.push(bx, by);
  if (da * db < 0) { const t = da / (da - db); o.push(ax + t * (bx - ax), ay + t * (by - ay)); }
  return o.length >= 4 ? o : null;
}
function polyPoly(A, B, out) {
  const ea = maxSep(A, B), sa = sepRes; if (sa > 0) return;
  const eb = maxSep(B, A), sb = sepRes; if (sb > 0) return;
  let R, I, e, flip;
  if (sb > 0.98 * sa + 0.001) { R = B; I = A; e = eb; flip = true; } else { R = A; I = B; e = ea; flip = false; }
  const nx = R.wn[2 * e], ny = R.wn[2 * e + 1]; let ie = 0, md = Infinity;
  for (let i = 0; i < 4; i++) { const d = nx * I.wn[2 * i] + ny * I.wn[2 * i + 1]; if (d < md) { md = d; ie = i; } }
  const i2 = (ie + 1) & 3, e2 = (e + 1) & 3;
  const v1x = R.wv[2 * e], v1y = R.wv[2 * e + 1], v2x = R.wv[2 * e2], v2y = R.wv[2 * e2 + 1];
  let tx = v2x - v1x, ty = v2y - v1y; const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
  let cp = clipSeg(I.wv[2 * ie], I.wv[2 * ie + 1], I.wv[2 * i2], I.wv[2 * i2 + 1], -tx, -ty, -(tx * v1x + ty * v1y)); if (!cp) return;
  cp = clipSeg(cp[0], cp[1], cp[2], cp[3], tx, ty, tx * v2x + ty * v2y); if (!cp) return;
  const fo = nx * v1x + ny * v1y; const onx = flip ? -nx : nx, ony = flip ? -ny : ny;
  for (let k = 0; k < 2; k++) {
    const px = cp[2 * k], py = cp[2 * k + 1]; const sep = nx * px + ny * py - fo;
    if (sep <= 0) out.push({ a: A, b: B, px, py, nx: onx, ny: ony, pen: -sep });
  }
}
function circBox(Cb, Bb, out, cFirst) {
  const dx = Cb.x - Bb.x, dy = Cb.y - Bb.y; const lx = dx * Bb.cs + dy * Bb.sn, ly = -dx * Bb.sn + dy * Bb.cs;
  let cx = Math.max(-Bb.hw, Math.min(Bb.hw, lx)), cy = Math.max(-Bb.hh, Math.min(Bb.hh, ly)); let nlx, nly, pen;
  if (cx !== lx || cy !== ly) {
    const ddx = lx - cx, ddy = ly - cy; const d2 = ddx * ddx + ddy * ddy; if (d2 > Cb.r * Cb.r) return;
    const d = Math.sqrt(d2) || 1e-6; nlx = ddx / d; nly = ddy / d; pen = Cb.r - d;
  } else {
    const px = Bb.hw - Math.abs(lx), py = Bb.hh - Math.abs(ly);
    if (px < py) { nlx = lx < 0 ? -1 : 1; nly = 0; cx = nlx * Bb.hw; pen = Cb.r + px; } else { nly = ly < 0 ? -1 : 1; nlx = 0; cy = nly * Bb.hh; pen = Cb.r + py; }
  }
  const nx = nlx * Bb.cs - nly * Bb.sn, ny = nlx * Bb.sn + nly * Bb.cs;
  const px = Bb.x + cx * Bb.cs - cy * Bb.sn, py = Bb.y + cx * Bb.sn + cy * Bb.cs;
  if (cFirst) out.push({ a: Cb, b: Bb, px, py, nx: -nx, ny: -ny, pen }); else out.push({ a: Bb, b: Cb, px, py, nx, ny, pen });
}
function circCirc(A, B, out) {
  const dx = B.x - A.x, dy = B.y - A.y, rr = A.r + B.r; const d2 = dx * dx + dy * dy; if (d2 > rr * rr) return;
  const d = Math.sqrt(d2) || 1e-6; const nx = dx / d, ny = dy / d;
  out.push({ a: A, b: B, px: A.x + nx * A.r, py: A.y + ny * A.r, nx, ny, pen: rr - d });
}
function collide(A, B, out) {
  if (A.shape === 'box') { if (B.shape === 'box') polyPoly(A, B, out); else circBox(B, A, out, false); }
  else { if (B.shape === 'box') circBox(A, B, out, true); else circCirc(A, B, out); }
}
const isDyn = b => !b.isStatic && b.awake;
function wake(b) { if (b.isStatic || b.dead) return; b.awake = true; b.sleepT = 0; if (b.hk === 'flyer' && b.touchedOnce) b.gs = 1; }

function physStep(dt) {
  const SUB = 3, h = dt / SUB, inv = 1 / h;
  for (let s = 0; s < SUB; s++) {
    for (const b of bodies) {
      if (!isDyn(b) || b.dead) continue;
      b.vy += GRAV * h * b.gs;
      if (WIND && b.kind === 'comet' && !b.touched) b.vx += WIND * h;
      if (b.shape === 'circle') b.w *= 1 / (1 + h * (b.mat === 'boulder' ? 0.4 : 1.6)); else b.w *= 1 / (1 + h * 0.15);
      b.vx *= 1 / (1 + h * 0.03);
      if (b.gs === 0) { b.vx *= 1 / (1 + h * 2); b.vy *= 1 / (1 + h * 2); }
    }
    for (const sg of sings) singPull(sg, h);
    const cs = []; const ord = bodies.slice().sort((p, q) => p.minX - q.minX); const n = ord.length;
    for (let i = 0; i < n; i++) {
      const A = ord[i]; if (A.dead) continue; const aD = isDyn(A);
      for (let j = i + 1; j < n; j++) {
        const B = ord[j]; if (B.minX > A.maxX) break; if (B.dead) continue; const bD = isDyn(B); if (!aD && !bD) continue;
        if (A.maxY < B.minY || B.maxY < A.minY) continue;
        if (A.kind === 'comet' && B.kind === 'comet') continue; if (A.kind === 'frag' && B.kind === 'frag') continue;
        const before = cs.length; collide(A, B, cs);
        if (cs.length > before) {
          if (aD && !bD && !B.isStatic) { const sp = Math.hypot(A.vx, A.vy) + Math.abs(A.w) * 2; if (sp > 0.35 || A.kind === 'comet') { B.touchedOnce = true; wake(B); } }
          else if (bD && !aD && !A.isStatic) { const sp = Math.hypot(B.vx, B.vy) + Math.abs(B.w) * 2; if (sp > 0.35 || B.kind === 'comet') { A.touchedOnce = true; wake(A); } }
        }
      }
    }
    for (const c of cs) {
      const A = c.a, B = c.b;
      c.mA = isDyn(A) ? A.invMass : 0; c.iA = isDyn(A) ? A.invI : 0; c.mB = isDyn(B) ? B.invMass : 0; c.iB = isDyn(B) ? B.invI : 0;
      c.rax = c.px - A.x; c.ray = c.py - A.y; c.rbx = c.px - B.x; c.rby = c.py - B.y;
      const rnA = c.rax * c.ny - c.ray * c.nx, rnB = c.rbx * c.ny - c.rby * c.nx;
      const kn = c.mA + c.mB + c.iA * rnA * rnA + c.iB * rnB * rnB; c.mn = kn > 0 ? 1 / kn : 0;
      const tx = c.ny, ty = -c.nx; const rtA = c.rax * ty - c.ray * tx, rtB = c.rbx * ty - c.rby * tx;
      const kt = c.mA + c.mB + c.iA * rtA * rtA + c.iB * rtB * rtB; c.mt = kt > 0 ? 1 / kt : 0;
      const dvx = B.vx - B.w * c.rby - A.vx + A.w * c.ray, dvy = B.vy + B.w * c.rbx - A.vy - A.w * c.rax; const vn = dvx * c.nx + dvy * c.ny;
      const bias = 0.2 * inv * Math.max(0, c.pen - 0.02); const e = Math.max(A.e, B.e); const bounce = vn < -2 ? -e * vn : 0;
      c.tgt = Math.max(bias, bounce); c.fr = Math.sqrt(A.f * B.f); c.pn = 0; c.pt = 0;
      if (vn < -1) impacts.push(A, B, -vn, c.px, c.py);
    }
    for (let it = 0; it < 9; it++) {
      for (const c of cs) {
        const A = c.a, B = c.b;
        let dvx = B.vx - B.w * c.rby - A.vx + A.w * c.ray, dvy = B.vy + B.w * c.rbx - A.vy - A.w * c.rax;
        const vn = dvx * c.nx + dvy * c.ny; let dp = c.mn * (-vn + c.tgt); const p0 = c.pn; c.pn = Math.max(p0 + dp, 0); dp = c.pn - p0;
        let px = dp * c.nx, py = dp * c.ny;
        A.vx -= c.mA * px; A.vy -= c.mA * py; A.w -= c.iA * (c.rax * py - c.ray * px);
        B.vx += c.mB * px; B.vy += c.mB * py; B.w += c.iB * (c.rbx * py - c.rby * px);
        dvx = B.vx - B.w * c.rby - A.vx + A.w * c.ray; dvy = B.vy + B.w * c.rbx - A.vy - A.w * c.rax;
        const tx = c.ny, ty = -c.nx; const vt = dvx * tx + dvy * ty; let dt2 = c.mt * (-vt);
        const mx = c.fr * c.pn; const t0 = c.pt; c.pt = Math.max(-mx, Math.min(mx, t0 + dt2)); dt2 = c.pt - t0; px = dt2 * tx; py = dt2 * ty;
        A.vx -= c.mA * px; A.vy -= c.mA * py; A.w -= c.iA * (c.rax * py - c.ray * px);
        B.vx += c.mB * px; B.vy += c.mB * py; B.w += c.iB * (c.rbx * py - c.rby * px);
      }
      for (const rp of ropes) {
        if (rp.cut) continue; const b = rp.b; if (!isDyn(b)) continue;
        const dx = b.x - rp.ax, dy = b.y - rp.ay; const d = Math.hypot(dx, dy); if (d <= rp.len) continue;
        const nx = dx / d, ny = dy / d; const vn = b.vx * nx + b.vy * ny; const dv = -vn - 0.2 * inv * (d - rp.len) / 9;
        if (dv < 0) { b.vx += nx * dv; b.vy += ny * dv; }
      }
    }
    for (const b of bodies) {
      if (!isDyn(b) || b.dead) continue;
      const sp = Math.hypot(b.vx, b.vy); if (sp > 90) { b.vx *= 90 / sp; b.vy *= 90 / sp; }
      b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; updGeom(b);
    }
    handleImpacts();
  }
  for (const b of bodies) {
    if (b.isStatic || b.dead) continue;
    if (b.awake) {
      if (b.vx * b.vx + b.vy * b.vy < 0.05 && Math.abs(b.w) < 0.2) {
        b.sleepT += dt;
        if (b.sleepT > 0.7 && b.kind !== 'comet' && b.burn <= 0) { b.awake = false; b.vx = b.vy = b.w = 0; }
      } else b.sleepT = 0;
    }
    if (b.x < -25 || b.x > VIEW_W + 25 || b.y < -30 || b.y > 120) b.dead = true;
  }
  bodies = bodies.filter(b => !b.dead);
}
function wakeAround(x0, y0, x1, y1) {
  for (const b of bodies) { if (b.isStatic || b.dead) continue; if (b.maxX >= x0 && b.minX <= x1 && b.maxY >= y0 && b.minY <= y1) wake(b); }
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay; const L2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / L2; t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

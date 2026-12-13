// =====================================================================
//  THE CAST - comets, hexlings, materials
// =====================================================================
// Comets are the last free stars. Each has one trick, used with a tap in flight.
const COMETS = {
  ember: { name: 'EMBER', verb: 'IGNITE', power: 'Sets timber ablaze', bio: 'Hot-headed. Burns to help.', r: 1.1, d: 3.2, col: '#ff8a3d', hi: '#ffd34d', lo: '#b8401a', light: '255,130,40', trail: ['*', '^', "'", '.'] },
  prism: { name: 'PRISM', verb: 'SPLIT', power: 'Splits in three, shatters crystal', bio: 'Never travels alone for long.', r: 0.8, d: 3.6, col: '#56e0ff', hi: '#ffffff', lo: '#1f6f9a', light: '90,220,255', trail: ['+', '.', "'", '.'] },
  bolt: { name: 'BOLT', verb: 'DASH', power: 'Dashes forward, splits timber', bio: 'Has never once slowed down.', r: 1.0, d: 3.0, col: '#ffe14d', hi: '#ffffff', lo: '#b8860b', light: '255,230,80', trail: ['=', '-', '~', '.'] },
  nova: { name: 'NOVA', verb: 'DETONATE', power: 'Explodes. Goes off after a hit too', bio: 'Counts to three. Badly.', r: 1.3, d: 3.4, col: '#c58cff', hi: '#f3e4ff', lo: '#5a2a9a', light: '200,140,255', trail: ['*', '+', '.', '.'] },
  wisp: { name: 'WISP', verb: 'SWING BACK', power: 'Turns round like a boomerang', bio: 'Always changing its mind.', r: 0.95, d: 2.8, col: '#7dffb0', hi: '#ffffff', lo: '#1f8a56', light: '120,255,170', trail: ['~', '-', '.', '.'] },
  golem: { name: 'GOLEM', verb: 'SWELL', power: 'Grows huge and heavy', bio: 'Big-boned. Gentle. Mostly.', r: 1.2, d: 3.4, col: '#c9b48f', hi: '#f3e6c8', lo: '#6a5638', light: '200,180,150', trail: ['.', ':', '.', '.'] },
  frost: { name: 'FROST', verb: 'FREEZE', power: 'Freezes nearby things brittle', bio: 'Gives everyone the cold shoulder.', r: 1.05, d: 3.0, col: '#9fe8ff', hi: '#ffffff', lo: '#2a7a9a', light: '150,230,255', trail: ['*', '+', '.', '.'] },
  void: { name: 'VOID', verb: 'COLLAPSE', power: 'Opens a hole that pulls all in', bio: 'Quiet. Very, very quiet.', r: 1.15, d: 3.0, col: '#8a6cff', hi: '#d8ccff', lo: '#2a1a70', light: '130,100,255', trail: ['o', '.', "'", '.'] }
};
const COMET_ORDER = ['ember', 'prism', 'bolt', 'nova', 'wisp', 'golem', 'frost', 'void'];
// what each comet is good (or bad) against
const MULT = { prism: { crystal: 3, timber: 0.6, rune: 0.4 }, bolt: { timber: 2.5, rune: 0.6, crystal: 1.2 }, nova: { rune: 1.4 }, golem: { rune: 2.0, boulder: 1.5, crystal: 1.5 }, ember: { timber: 1.3 }, wisp: { crystal: 1.5 } };

// Hexlings: small one-eyed thieves of starlight.
const HEXK = {
  mini: { r: 1.0, d: 0.8, hp: 28, score: 3000 }, hex: { r: 1.5, d: 0.8, hp: 40, score: 5000 }, helm: { r: 1.5, d: 0.9, hp: 95, score: 6000 },
  king: { r: 2.4, d: 0.9, hp: 240, score: 20000 }, flyer: { r: 1.3, d: 0.7, hp: 30, score: 5000 }
};

const MATS = {
  timber: { d: 1, hp: 70, f: 0.6, e: 0.08, a: '#f0b572', b: '#b8743a', edge: '#4a2710', hi: '#ffe0a8', score: 500, snd: 'wood', deb: ['=', '-', '/', '\\', '~'], burns: true },
  rune: { d: 2.4, hp: 230, f: 0.7, e: 0.04, a: '#b9c3e0', b: '#6c779e', edge: '#252b48', hi: '#e6ecff', score: 1000, snd: 'stone', deb: ['#', 'o', '.', '*'] },
  crystal: { d: 0.8, hp: 28, f: 0.12, e: 0.1, a: '#d4f9ff', b: '#58c8f0', edge: '#1a5878', hi: '#ffffff', score: 300, snd: 'ice', deb: ['*', '.', "'", '+', '`'] },
  volt: { d: 1, hp: 12, f: 0.6, e: 0.08, a: '#ffe14d', b: '#ff3b6b', edge: '#4a0c24', hi: '#fff8c0', score: 1000, snd: 'wood', deb: ['*', '!', '+'] },
  obsidian: { d: 0, hp: Infinity, f: 0.8, e: 0.04, a: '#4a3a80', b: '#241a48', edge: '#0e0a22', hi: '#8f74d8', score: 0, snd: 'stone', deb: ['%'] },
  moss: { d: 0, hp: Infinity, f: 0.5, e: 0.98, a: '#6dffad', b: '#1f8a56', edge: '#0c3a24', hi: '#d8ffe8', score: 0, snd: 'spring', deb: ['~'] },
  boulder: { d: 2.2, hp: 320, f: 0.8, e: 0.05, a: '#aab4d2', b: '#5e688c', edge: '#22283f', hi: '#dfe6ff', score: 800, snd: 'stone', deb: ['#', 'o', '@', '.'] },
  ground: { d: 0, f: 0.85, e: 0.05, snd: 'stone' }
};

// =====================================================================
//  LEVEL BUILDERS
// =====================================================================
function B(cx, by, w, h, mat, ang) { const m = MATS[mat]; return mkBody({ shape: 'box', x: cx, y: by + h / 2, hw: w / 2, hh: h / 2, a: ang || 0, mat, d: m.d, hp: m.hp, f: m.f, e: m.e }); }
function OBS(cx, by, w, h, ang) { const m = MATS.obsidian; return mkBody({ shape: 'box', x: cx, y: by + h / 2, hw: w / 2, hh: h / 2, a: ang || 0, mat: 'obsidian', isStatic: true, f: m.f, e: m.e }); }
function SPRING(cx, by, w) { const m = MATS.moss; return mkBody({ shape: 'box', x: cx, y: by + 0.6, hw: w / 2, hh: 0.6, mat: 'moss', isStatic: true, f: m.f, e: m.e }); }
function BOULDER(cx, cy, r) { const m = MATS.boulder; return mkBody({ shape: 'circle', x: cx, y: cy, r: r || 1.8, mat: 'boulder', d: m.d, hp: m.hp, f: m.f, e: m.e }); }
function HX(cx, by, kind) {
  kind = kind || 'hex'; const k = HEXK[kind];
  const b = mkBody({ shape: 'circle', x: cx, y: by + k.r, r: k.r, kind: 'hex', d: k.d, hp: k.hp, f: 0.7, e: 0.15, gs: kind === 'flyer' ? 0 : 1 });
  b.hk = kind; b.mat = 'flesh'; b.blink = rnd(1, 5); b.ph = rnd(6); b.lookX = 0; b.lookY = 0; b.eek = 0; return b;
}
function FR(cx, by, w, h, mat, top) { B(cx - w / 2 + 0.5, by, 1, h, mat); B(cx + w / 2 - 0.5, by, 1, h, mat); B(cx, by + h, w, 1, top || mat); return by + h + 1; }
function ROPE(ax, ay, b) { ropes.push({ ax, ay, b, len: Math.hypot(b.x - ax, b.y - ay), cut: false }); }
function PORTAL(ax, ay, bx, by) { portals.push({ ax, ay, bx, by }); }
function SHARD(x, y) { shards.push({ x, y, got: false, ph: rnd(6) }); }
function rampPos(cx, cy, ang, lx, r) { const hh = 0.75, c = Math.cos(ang), s = Math.sin(ang); const sx = cx + c * lx - s * hh, sy = cy + s * lx + c * hh; return { x: sx - s * (r + 0.02), y: sy + c * (r + 0.02) }; }

// Four constellations, four nights each. Clearing a night relights its star.
const CHAPTERS = [
  { name: 'EMBERWOOD', sign: 'THE LANTERN', line: 'Where the first stars fell.', col: '#ffb13b' },
  { name: 'THE HOLLOWS', sign: 'THE ANVIL', line: 'Storm country. Mind the volt cells.', col: '#ff5f9d' },
  { name: 'FROSTREACH', sign: 'THE GATE', line: 'Cold, quiet, full of tricks.', col: '#8ff0ff' },
  { name: 'HEXMOON', sign: 'THE CROWN', line: 'The King sits under a stolen moon.', col: '#c58cff' }
];
const LEVELS = [
  { name: 'FIRST SPARK', wx: 'clear', c: ['ember', 'ember', 'ember'], tip: 'Drag back anywhere, let go to fling', th: [16000, 25500], b() {
    let t = FR(72, 0, 8, 6, 'timber'); HX(72, 0); HX(72, t); t = FR(88, 0, 6, 5, 'timber'); HX(88, 0, 'mini'); HX(88, t, 'mini'); } },
  { name: 'TWO STOREYS', wx: 'dusk', c: ['ember', 'ember', 'prism'], tip: 'PRISM splits in three and shatters crystal', th: [20000, 32000], b() {
    let t = FR(70, 0, 8, 6, 'timber'); HX(70, 0); t = FR(70, t, 8, 6, 'timber'); HX(70, 7); HX(70, t, 'mini');
    t = FR(87, 0, 8, 6, 'timber'); HX(87, 0); t = FR(87, t, 6, 4, 'crystal'); HX(87, 7, 'mini'); B(78.5, 0, 2, 2, 'timber'); B(78.5, 2, 2, 2, 'crystal'); SHARD(55, 20); } },
  { name: 'GLASS LANTERNS', wx: 'dusk', wind: -0.6, c: ['prism', 'prism', 'ember'], tip: 'Fly through star shards to take them home', th: [25000, 40500], b() {
    for (const x of [66, 80, 94]) { let t = FR(x, 0, 6, 5, 'crystal'); HX(x, 0, 'mini'); t = FR(x, t, 6, 5, 'crystal'); HX(x, 6, 'mini'); HX(x, t); } SHARD(73, 22); SHARD(87, 24); } },
  { name: 'RUNE CAPS', wx: 'dawn', c: ['ember', 'bolt', 'bolt', 'ember'], tip: 'BOLT dashes forward and splits timber', th: [25000, 40000], b() {
    let t = FR(68, 0, 8, 7, 'timber', 'rune'); HX(68, 0, 'helm'); HX(68, t); t = FR(84, 0, 8, 7, 'timber', 'rune'); HX(84, 0); t = FR(84, t, 8, 5, 'timber'); HX(84, 8); HX(84, t, 'helm');
    B(96, 0, 2, 2, 'rune'); B(98, 0, 2, 2, 'rune'); B(100, 0, 2, 2, 'rune'); B(97, 2, 2, 2, 'rune'); B(99, 2, 2, 2, 'rune'); HX(98, 4, 'mini'); SHARD(60, 18); } },

  { name: 'KINDLING', wx: 'dusk', c: ['ember', 'ember', 'bolt'], tip: 'EMBER: tap to ignite. Fire spreads through timber', th: [27500, 44500], b() {
    FR(70, 0, 6, 5, 'timber'); FR(76, 0, 6, 5, 'timber'); FR(82, 0, 6, 5, 'timber'); HX(70, 0, 'mini'); HX(76, 0, 'mini'); HX(82, 0, 'mini');
    let t = FR(76, 6, 6, 5, 'timber'); HX(76, 6); HX(76, t); HX(70, 6, 'mini'); HX(82, 6, 'mini'); B(92, 0, 1, 8, 'timber'); HX(95, 0); SHARD(58, 16); } },
  { name: 'HANGING STONES', wx: 'fog', c: ['ember', 'prism', 'ember'], tip: 'Cut the ropes and let the boulders fall', th: [18500, 29500], b() {
    OBS(84, 24, 34, 1.4); FR(74, 0, 8, 5, 'timber'); HX(74, 0); FR(94, 0, 8, 5, 'timber'); HX(94, 0); HX(84, 0, 'helm');
    ROPE(74, 24, BOULDER(74, 14, 1.8)); ROPE(94, 24, BOULDER(94, 14, 1.8)); ROPE(84, 24, B(84, 12, 2, 2, 'volt')); HX(74, 6, 'mini'); HX(94, 6, 'mini'); } },
  { name: 'VOLT CELLS', wx: 'storm', wind: 2.0, c: ['ember', 'bolt', 'ember'], tip: 'Volt cells are unstable. Hit one and stand back', th: [20000, 31500], b() {
    let t = FR(70, 0, 6, 6, 'timber'); HX(70, 0, 'mini'); HX(70, t); t = FR(92, 0, 6, 6, 'timber'); HX(92, 0, 'mini'); HX(92, t);
    B(81, 0, 2, 2, 'volt'); B(81, 2, 2, 2, 'timber'); B(78.9, 0, 2, 2, 'timber'); B(83.1, 0, 2, 2, 'timber'); HX(81, 4); SHARD(66, 20); } },
  { name: 'THE BUNKER', wx: 'rain', wind: 0.8, c: ['nova', 'nova', 'ember'], tip: 'NOVA: tap to detonate, or it blows after a hit', th: [16000, 25500], b() {
    B(71, 0, 1.5, 8, 'rune'); B(89, 0, 1.5, 8, 'rune'); B(80, 8, 20, 1.5, 'rune'); HX(76, 0, 'helm'); HX(84, 0, 'helm'); B(80, 0, 1, 5, 'crystal');
    let t = FR(80, 9.5, 8, 5, 'timber'); HX(80, 9.5); HX(80, t); SHARD(62, 22); } },

  { name: 'BACKSTAB', wx: 'snow', c: ['wisp', 'prism', 'wisp', 'ember', 'wisp'], tip: 'WISP: tap to swing back and hit them from behind', th: [13000, 21000], b() {
    OBS(73, 0, 2, 8); let t = FR(84, 0, 8, 5, 'timber'); HX(84, 0); HX(84, t, 'mini'); t = FR(96, 0, 6, 5, 'crystal'); HX(96, 0, 'mini'); HX(96, t); B(90, 0, 1, 4, 'timber'); HX(102, 0, 'mini'); SHARD(73, 22); } },
  { name: 'RIFT GATES', wx: 'aurora', c: ['ember', 'prism', 'bolt'], tip: 'Rift gates carry comets through space', th: [17000, 27500], b() {
    OBS(83, 0, 1.5, 13); OBS(105, 0, 1.5, 13); OBS(94, 13, 23.5, 1.5);
    let t = FR(92, 0, 6, 5, 'timber'); HX(92, 0); HX(92, t, 'mini'); t = FR(100, 0, 5, 5, 'crystal'); HX(100, 0, 'mini'); HX(100, t, 'mini'); FR(74, 0, 6, 3.5, 'timber'); HX(74, 0);
    PORTAL(58, 20, 86.5, 6); SHARD(58, 25); } },
  { name: 'BOULDER RUN', wx: 'frost', c: ['golem', 'ember', 'bolt'], tip: 'GOLEM: tap to swell into a heavy giant', th: [19000, 30500], b() {
    const a = -0.38; OBS(66, 10, 18, 1.5, a); OBS(59, 0, 2, 13); const p = rampPos(66, 10.75, a, -6, 1.8); BOULDER(p.x, p.y, 1.8); const q = rampPos(66, 10.75, a, -2, 1.6); BOULDER(q.x, q.y, 1.6);
    let t = FR(84, 0, 8, 5, 'timber'); HX(84, 0); HX(84, t, 'mini'); t = FR(96, 0, 8, 5, 'rune'); HX(96, 0, 'helm'); HX(96, t); SHARD(80, 20); } },
  { name: 'DEEP FREEZE', wx: 'snow', wind: 0.6, c: ['frost', 'golem', 'ember'], tip: 'FROST: tap to freeze. Frozen stone shatters like glass', th: [21500, 34500], b() {
    let t = FR(76, 0, 8, 6, 'rune'); HX(76, 0, 'helm'); t = FR(76, t, 8, 5, 'rune'); HX(76, 7); HX(76, t, 'helm'); t = FR(92, 0, 8, 6, 'rune'); HX(92, 0, 'helm'); HX(92, t);
    B(84, 0, 2, 2, 'rune'); B(84, 2, 2, 2, 'rune'); B(84, 4, 2, 2, 'crystal'); SHARD(64, 20); } },

  { name: 'GRAVITY WELL', wx: 'eclipse', c: ['void', 'void', 'ember', 'prism'], tip: 'VOID: tap to open a hole in the night', th: [12500, 20000], b() {
    B(66, 0, 1, 8, 'timber'); FR(80, 0, 20, 6, 'rune'); HX(75, 0); HX(80, 0, 'helm'); HX(85, 0); B(74, 7, 2, 2, 'timber'); B(86, 7, 2, 2, 'timber'); B(80, 7, 2, 4, 'timber'); HX(80, 11, 'mini'); SHARD(80, 22); } },
  { name: 'SKY RAIDERS', wx: 'hexdusk', c: ['prism', 'bolt', 'prism', 'wisp', 'bolt'], tip: 'Winged Hexlings drop when hit. Spring moss bounces', th: [16500, 26500], b() {
    HX(68, 13, 'flyer'); HX(80, 19, 'flyer'); HX(93, 12, 'flyer'); HX(102, 20, 'flyer'); FR(86, 0, 6, 5, 'timber'); HX(86, 0, 'mini'); SPRING(60, 0, 6); SHARD(74, 24); SHARD(97, 26); } },
  { name: 'THE HEXLING KING', wx: 'blood', c: ['ember', 'prism', 'bolt', 'nova', 'void'], tip: 'He wears the North Star as a crown. Take it back', th: [37000, 59000], b() {
    let t = FR(64, 0, 6, 6, 'rune'); HX(64, 0, 'mini'); t = FR(64, t, 6, 6, 'timber'); HX(64, 7);
    FR(80, 0, 12, 7, 'timber', 'rune'); B(77, 0, 2, 2, 'volt'); B(83, 0, 2, 2, 'volt'); HX(80, 8, 'king'); B(75.5, 8, 1, 4, 'crystal'); B(84.5, 8, 1, 4, 'crystal');
    t = FR(96, 0, 6, 6, 'rune'); HX(96, 0, 'mini'); t = FR(96, t, 6, 6, 'timber'); HX(96, 7, 'helm'); OBS(80, 26, 12, 1); ROPE(80, 26, B(80, 19, 3, 2, 'rune')); SHARD(72, 24); } },
  { name: 'THE LAST TOWER', wx: 'storm', wind: 1.0, c: ['bolt', 'nova', 'frost', 'golem', 'void'], tip: 'The last stars are locked inside. Bring it all down', th: [38000, 61000], b() {
    B(66, 0, 1.5, 10, 'rune'); B(98, 0, 1.5, 10, 'rune'); FR(76, 0, 8, 5, 'timber'); HX(76, 0); FR(88, 0, 8, 5, 'timber'); HX(88, 0, 'helm');
    B(82, 6, 24, 1, 'timber'); FR(76, 7, 8, 5, 'crystal'); HX(76, 7); FR(88, 7, 8, 5, 'crystal'); HX(88, 7); B(82, 7, 2, 2, 'volt');
    B(82, 13, 16, 1, 'rune'); HX(82, 14, 'helm'); HX(77, 14, 'mini'); HX(87, 14, 'mini'); HX(104, 16, 'flyer'); PORTAL(46, 20, 82, 23); SHARD(60, 26); } }
];
const chapterOf = i => i >= LEVELS.length ? (game.rift ? game.rift.ch : 3) : (i / 4) | 0;

// ---------------- Rift Run: endless seeded towers ----------------
const RIFT_I = 16; let RIFT_L = null;
function genRift(wave, seed) {
  const R = rng(seed * 7919 + wave * 104729); const pk = a => a[(R() * a.length) | 0]; const lvl = Math.min(10, wave);
  const mats = lvl < 2 ? ['timber'] : lvl < 4 ? ['timber', 'timber', 'crystal'] : ['timber', 'crystal', 'rune', 'crystal'];
  const hexk = () => { const r = R(); return lvl >= 6 && r < 0.2 ? 'helm' : lvl >= 3 && r < 0.35 ? 'helm' : r < 0.6 ? 'hex' : 'mini'; };
  const pool = lvl < 2 ? ['ember', 'prism', 'bolt'] : lvl < 4 ? ['ember', 'prism', 'bolt', 'frost', 'wisp'] : ['ember', 'prism', 'bolt', 'nova', 'void', 'frost', 'golem', 'wisp'];
  const wxs = ['clear', 'snow', 'dusk', 'fog', 'rain', 'storm', 'aurora', 'dawn', 'eclipse', 'blood']; const wx = wave === 1 ? 'clear' : pk(wxs);
  const wind = (wx === 'storm' ? (R() < 0.5 ? -1 : 1) * (1 + R() * 1.2) : wx === 'rain' || wx === 'snow' ? (R() - 0.5) * 1.4 : 0);
  const nT = lvl < 2 ? 2 : lvl < 5 ? (R() < 0.5 ? 2 : 3) : 3; const slots = nT === 2 ? [pk([68, 72]), pk([86, 92])] : [66 + ((R() * 3) | 0), 80 + ((R() * 3) | 0), 94 + ((R() * 4) | 0)];
  game.rift.ch = wx === 'snow' || wx === 'aurora' ? 2 : wx === 'eclipse' || wx === 'blood' ? 3 : wx === 'storm' || wx === 'rain' || wx === 'fog' ? 1 : 0;
  RIFT_L = { name: (game.rift.daily ? 'DAILY RIFT' : 'RIFT RUN') + '  ·  WAVE ' + wave, wx, wind, tip: wave === 1 ? 'Endless towers. Clear a wave to keep your score' : '', c: [], b() {
    let hx = 0;
    for (const x of slots) {
      const mat = pk(mats); const w = pk([6, 8]); const fl = 1 + ((R() * Math.min(3, 1 + lvl / 2.5)) | 0); let t = 0;
      for (let f = 0; f < fl; f++) { const h = f === 0 ? pk([5, 6]) : pk([4, 5]); const top = lvl >= 4 && R() < 0.3 ? 'rune' : undefined; const y0 = t; t = FR(x, t, w, h, mat, top); HX(x, y0, f === 0 && w < 8 ? 'mini' : hexk()); hx++; }
      if (R() < 0.6) { HX(x, t, hexk()); hx++; }
      if (lvl >= 2 && R() < 0.35) { const vx = x + w / 2 + 2.2; if (vx < 99) B(vx, 0, 2, 2, 'volt'); }
    }
    if (lvl >= 3 && R() < 0.4) { const x = slots[(R() * slots.length) | 0]; OBS(x, 30, 8, 1.2); ROPE(x, 30, BOULDER(x, 23, 1.6)); }
    if (lvl >= 4 && R() < 0.35) { HX(46 + R() * 10, 14 + R() * 6, 'flyer'); hx++; }
    if (lvl >= 5 && R() < 0.25) { const x = 104; OBS(x, 0, 5, 3); HX(x, 3, R() < 0.5 ? 'king' : 'helm'); hx++; }
    if (R() < 0.6) SHARD(48 + R() * 20, 16 + R() * 8);
    const n = Math.min(6, 2 + Math.ceil(hx / 2.5)); for (let k = 0; k < n; k++) RIFT_L.c.push(k === 0 && wave < 3 ? 'ember' : pk(pool));
  } };
}
function dayKey() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function startRift(daily) { const k = daily ? dayKey() : 0; game.rift = { wave: 1, total: 0, seed: k || (Math.random() * 1e9) | 0, daily: k, ch: 0 }; loadLevel(RIFT_I); }
function riftRecord(total) {
  save.riftWave = Math.max(save.riftWave || 0, game.rift.wave); if (total > (save.riftBest || 0)) { save.riftBest = total; game.newBest = true; }
  const k = game.rift.daily; if (k) { if (!save.daily || save.daily.k !== k) save.daily = { k, b: 0 }; if (total > save.daily.b) save.daily.b = total; } persist();
}

// ---------------- loading ----------------
function clearWorld() {
  bodies = []; nextId = 1; parts = []; pops = []; booms = []; sings = []; impacts = []; ropes = []; portals = []; shards = []; freed = []; says = [];
  mkBody({ shape: 'box', x: VIEW_W / 2, y: -25, hw: VIEW_W + 40, hh: 25, isStatic: true, mat: 'ground', kind: 'ground', f: 0.85, e: 0.05 });
}
function curL() { return game.level === RIFT_I ? RIFT_L : LEVELS[game.level]; }
function loadLevel(i) {
  clearWorld(); game.level = i; game.killCam = null; const rift = i === RIFT_I;
  if (rift) genRift(game.rift.wave, game.rift.seed); else game.rift = null;
  const L = curL(); WIND = L.wind || 0; L.b();
  game.queue = L.c.slice(); game.score = 0; game.shown = 0; game.cur = null; game.active = []; game.flyer = null; game.trail = []; game.prevTrail = [];
  game.overlay = null; game.winPend = -1; game.loseT = -1; game.banner = 3.0; game.slow = 0; game.laughT = 0; game.shotKills = 0; game.shots = 0;
  game.newBest = false; game.combo = 0; game.lastKill = -9; game.phase = 'aim'; game.idleT = 0; game.chatT = 7; game.drag = null; game.dragStart = null;
  game.tut = (i === 0 && !save.stars[0]) ? 'drag' : null; game.tutT = 0;
  game.hexStart = bodies.filter(b => b.kind === 'hex').length; game.hexAlive = game.hexStart;
  game.th = rift ? [1, 2] : L.th;
  Object.assign(cam, { x: VIEW_W / 2, y: 0, z: 1 }); Object.assign(camT, { x: VIEW_W / 2, y: 0, z: 1 });
  setScene('play'); setBackdrop(L.wx, chapterOf(i), rift ? game.rift.seed + game.rift.wave : i + 1);
  nextComet(); SFX.taunt(); game.labels = game.tut ? [] : makeLabels(); game.labelT = 9.4;
}
// first-time name tags for new things in the world
const LBL = [['volt', 'VOLT CELL · explodes', '#ffe14d'], ['rope', 'ROPE · cut it', '#e8c890'], ['portal', 'RIFT GATE · teleports', '#c58cff'], ['boulder', 'BOULDER · rolls', '#c8cfe8'],
  ['moss', 'SPRING MOSS · bouncy', '#7dffb0'], ['flyer', 'WINGED · hit it to drop it', '#e0a0ff'], ['king', 'THE KING · very tough', '#ffe58a'], ['shard', 'STAR SHARD · +2000', '#ffe58a'],
  ['crystal', 'CRYSTAL · fragile', '#8ff0ff'], ['helm', 'HELMET · tougher', '#c8d0e8'], ['rune', 'RUNESTONE · heavy', '#c0c8e4'], ['obsidian', 'OBSIDIAN · unbreakable', '#a88cf0'], ['timber', 'TIMBER · burns', '#f0b572']];
function makeLabels() {
  if (!save.seen) save.seen = {}; const out = [];
  for (const [k, txt, col] of LBL) {
    if (out.length >= 3) break; if (save.seen[k]) continue; let pos = null;
    if (k === 'rope') { if (ropes.length) { const r = ropes[0]; pos = { x: (r.ax + r.b.x) / 2, y: (r.ay + r.b.y) / 2 + 1 }; } }
    else if (k === 'portal') { if (portals.length) pos = { x: portals[0].ax, y: portals[0].ay + 3.4 }; }
    else if (k === 'shard') { if (shards.length) pos = { x: shards[0].x, y: shards[0].y + 2 }; }
    else if (k === 'flyer' || k === 'king' || k === 'helm') { const b = bodies.find(b => b.hk === k); if (b) pos = { x: b.x, y: b.maxY + 2.4 }; }
    else { const b = bodies.find(b => b.mat === k && (b.kind === 'block' || k === 'boulder')); if (b) pos = { x: b.x, y: b.maxY + 1.4 }; }
    if (!pos) continue; for (const o of out) if (Math.abs(o.x - pos.x) < 20 && Math.abs(o.y - pos.y) < 3) pos.y = o.y + 3;
    out.push({ x: pos.x, y: pos.y, txt, col }); save.seen[k] = 1;
  }
  if (out.length) persist(); return out;
}
function queuePos(i) { return { x: SLING_X - 5 - i * 2.9, y: 1.1 }; }
function nextComet() { if (!game.queue.length) { game.cur = null; return false; } game.cur = { type: game.queue.shift() }; game.hop = 0; game.phase = 'aim'; game.drag = null; return true; }

// a little diorama behind the menus
function buildTitleWorld() {
  clearWorld(); WIND = 0; game.rift = null; game.queue = ['prism', 'bolt', 'nova']; game.cur = { type: 'ember' }; game.hop = 1; game.phase = 'aim'; game.drag = null;
  game.active = []; game.flyer = null; game.overlay = null; game.tut = null; game.labels = []; game.trail = []; game.prevTrail = []; game.laughT = 0;
  let t = FR(82, 0, 8, 6, 'timber'); HX(82, 0); t = FR(82, t, 6, 5, 'crystal'); HX(82, 7, 'mini'); HX(82, t, 'helm');
  FR(96, 0, 6, 5, 'rune'); HX(96, 0, 'mini'); HX(96, 6); B(89.5, 0, 2, 2, 'timber'); HX(103, 0, 'mini');
  Object.assign(cam, { x: VIEW_W / 2, y: 0, z: 1 }); Object.assign(camT, { x: VIEW_W / 2, y: 0, z: 1 });
  setBackdrop('clear', 0, 7);
}

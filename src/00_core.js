// =====================================================================
//  HEXFALL v4.1 - the night the stars fell
//  A slingshot destruction game. One file, no dependencies.
//  Source lives in src/*.js and is stitched into game/index.html by build.js
// =====================================================================
const cv = document.getElementById('c'); let ctx = cv.getContext('2d');
const VIEW_W = 112, MIN_VIEW_H = 34, SLING_X = 15, POUCH_Y = 8.2, MAX_DRAG = 5.5, MAXV = 46, GRAV = -22;
const TAU = Math.PI * 2;
const FONT = '"Roboto Mono","DejaVu Sans Mono","Cascadia Mono",ui-monospace,Menlo,Consolas,monospace';

let W = 0, H = 0, DPR = 1, S0 = 10, S = 10, groundY = 0, U = 8;
let T = 0, SIMT = 0, QUALITY = 1, LOWRES = false, WIND = 0;
const cam = { x: VIEW_W / 2, y: 0, z: 1 }, camT = { x: VIEW_W / 2, y: 0, z: 1 };

// ---------------- small helpers ----------------
const rnd = (a, b) => b === undefined ? Math.random() * (a === undefined ? 1 : a) : a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const outBack = t => { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const outCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function strSeed(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rgbOf(hex) { if (hex[0] !== '#') { const m = hex.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]]; } return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)]; }
function rgba(hex, a) { const c = rgbOf(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
function mix(h1, h2, t) { const a = rgbOf(h1), b = rgbOf(h2); return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')'; }

// world -> screen
const X = x => W / 2 + (x - cam.x) * S;
const Y = y => groundY - (y - cam.y) * S;
function toWorld(px, py) { return { x: (px - W / 2) / S + cam.x, y: (groundY - py) / S + cam.y }; }

// ---------------- the one palette ----------------
// Night ink for bodies and outlines, moonlight for the player's side,
// hex violet for the enemy, star gold for every reward.
const INK = '#0b0920', INK2 = '#15112f', PANEL = '#1b1640';
const MOON = '#8ff0ff', GOLD = '#ffe58a', HEXC = '#b96bff', ROSE = '#ff5f9d', MINT = '#7dffb0', PAPER = '#f2eeff', DIM = '#8f8ab8';

// ---------------- save ----------------
const SAVE_KEY = 'hexfall_save_v1';
let save = { unlocked: 1, stars: [], best: [], sound: true, music: true };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) Object.assign(save, s); } catch (e) { }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }

// ---------------- game state ----------------
const game = {
  scene: 'title', level: 0, score: 0, shown: 0, queue: [], cur: null, phase: 'aim', drag: null, dragStart: null,
  active: [], flyer: null, flyT: 0, used: false, trail: [], prevTrail: [], trailT: 0, settleT: 0,
  winPend: -1, loseT: -1, overlay: null, ovT: 0, banner: 0, hexAlive: 0, hexStart: 0, stars: 0,
  shake: 0, slow: 0, flash: 0, flashCol: '255,200,120', hop: 1, fuseT: 0, newBest: false, combo: 0, lastKill: -9,
  th: [0, 0], rift: null, sceneT: 0, fade: 1, story: null
};
let parts = [], pops = [], glows = [], booms = [], freed = [];

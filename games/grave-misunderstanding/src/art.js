// Every picture in the game is drawn here, once, into textures.
import { ITEMS } from './items.js';

export const C = {
  ink: '#2d1b20', bone: '#f7ecd4', boneShade: '#dcc9a3', grass: '#86ad57', grassDark: '#6f9748', soil: '#6d4433', soilDark: '#4e2f26', soilLight: '#875a42',
  coral: '#e8583a', mustard: '#f2b33d', teal: '#23756f', wall: '#8b2f3b', wallDark: '#6f2230', cream: '#fbf3df', sand: '#e6c48c', sandDark: '#cfa76b', ghost: '#e6f5ef',
};
const RES = 2;

function tex(scene, key, w, h, fn, pad = 6) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const cv = document.createElement('canvas');
  cv.width = Math.ceil((w + pad * 2) * RES); cv.height = Math.ceil((h + pad * 2) * RES);
  const c = cv.getContext('2d');
  c.scale(RES, RES); c.translate(w / 2 + pad, h / 2 + pad); c.lineJoin = 'round'; c.lineCap = 'round';
  fn(c, w, h);
  scene.textures.addCanvas(key, cv);
  return cv;
}
const S = (c, d, fill, lw = 3, stroke = C.ink) => {
  const p = d instanceof Path2D ? d : new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(p); }
  return p;
};
const O = (c, x, y, rx, ry, fill, lw = 3, stroke = C.ink, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, 7); return S(c, p, fill, lw, stroke); };
const B = (c, x, y, w, h, r, fill, lw = 3, stroke = C.ink) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return S(c, p, fill, lw, stroke); };
const inside = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
const L = (c, d, lw = 3, stroke = C.ink) => S(c, d, null, lw, stroke);
let seed = 5;
const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (a - b) * ((seed - 1) / 2147483646); };

const DRAW = {
  papercrown(c) {
    const p = S(c, 'M-44 26 L-44 -14 L-28 4 L-14 -26 L0 2 L14 -26 L28 4 L44 -14 L44 26 Q0 34 -44 26Z', '#9a6fd0');
    inside(c, p, () => { L(c, 'M-30 30L-30 2M-14 30L-14 -20M0 32L0 2M14 30L14 -20M30 30L30 2', 1.5, '#7a4fb2'); });
    S(c, p, null);
  },
  colander(c) {
    B(c, -54, 4, 18, 14, 6, '#8fa3a8'); B(c, 36, 4, 18, 14, 6, '#8fa3a8');
    const p = S(c, 'M-42 16 Q-42 -34 0 -34 Q42 -34 42 16Z', '#b9cacc');
    inside(c, p, () => { c.fillStyle = '#dbe6e6'; c.beginPath(); c.ellipse(-18, -18, 14, 9, -0.7, 0, 7); c.fill(); c.fillStyle = C.ink; for (const [x, y] of [[-26, 4], [-13, 4], [0, 4], [13, 4], [26, 4], [-20, -8], [-7, -8], [7, -8], [20, -8], [-11, -20], [2, -20], [14, -20]]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } });
    S(c, p, null); B(c, -48, 14, 96, 12, 6, '#8fa3a8');
    B(c, -16, 26, 32, 7, 3, '#8fa3a8');
  },
  stapler(c) {
    S(c, 'M-46 20 L46 20 L46 12 L-46 12Z', '#5b6470');
    S(c, 'M-44 -4 Q-46 -10 -38 -12 L34 -20 Q48 -20 48 -4 L48 10 L38 10 L-40 4Z', C.coral);
    L(c, 'M-34 -6 L30 -13', 3, '#ff9c7d'); S(c, 'M-40 4 L-36 11 L-30 5Z', '#dfe6e6', 2); O(c, 36, -4, 4, 4, '#5b6470', 2.5);
  },
  calculator(c) {
    B(c, -29, -41, 58, 82, 8, '#454f63'); B(c, -22, -34, 44, 18, 3, '#bcd3a5');
    c.fillStyle = C.ink; c.font = '700 13px monospace'; c.fillText('5026', -13, -20.5);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) B(c, -23 + q * 12, -9 + r * 12, 9, 9, 2, q === 3 ? C.coral : '#e8e2d0', 1.5);
  },
  banana(c) { S(c, 'M-42 -12 Q-20 22 16 14 Q34 8 40 -16 L36 -20 Q30 -6 12 -4 Q-14 0 -34 -18Z', C.mustard); L(c, 'M-32 -8 Q-10 12 18 5', 2, '#c98a1e'); S(c, 'M36 -20 L40 -16 L43 -24Z', '#6b4a22', 2); },
  bowlingball(c) { const p = O(c, 0, 0, 36, 36, '#2f5d9b'); inside(c, p, () => { O(c, -14, -16, 14, 9, '#6f9bd6', 0, '', -0.6); S(c, 'M-36 14 Q0 40 36 6 L36 40 L-36 40Z', '#234878', 0); }); O(c, 0, 0, 36, 36, null); O(c, 6, -10, 4.5, 4.5, C.ink, 0); O(c, 18, -6, 4.5, 4.5, C.ink, 0); O(c, 9, 4, 5.5, 5.5, C.ink, 0); },
  broom(c) {
    B(c, -4, -104, 8, 140, 4, '#c98f52');
    const p = S(c, 'M-14 34 L14 34 L28 100 Q0 106 -28 100Z', '#e7c36a'); inside(c, p, () => L(c, 'M-8 36L-16 102M0 36L0 102M8 36L16 102M-12 60L-24 100M12 60L24 100', 1.6, '#a9812f')); S(c, p, null); B(c, -16, 28, 32, 12, 4, C.coral);
  },
  whisk(c) {
    L(c, 'M0 0 Q-36 -58 0 -74 Q36 -58 0 0', 5); L(c, 'M0 0 Q-16 -56 0 -74 Q16 -56 0 0', 5); L(c, 'M0 0L0 -74', 5);
    for (const d of ['M0 0 Q-36 -58 0 -74 Q36 -58 0 0', 'M0 0 Q-16 -56 0 -74 Q16 -56 0 0', 'M0 0L0 -74']) L(c, d, 2.2, '#cfdcdd');
    B(c, -8, -4, 16, 78, 7, '#8fa3a8'); L(c, 'M-2 8L-2 62', 3, '#dbe6e6'); O(c, 0, 66, 2.6, 2.6, C.ink, 0);
  },
  flamingo(c) {
    L(c, 'M-4 14 L-4 88 M12 14 L12 88', 6); L(c, 'M-4 14 L-4 87 M12 14 L12 87', 2.6, '#cfdcdd');
    L(c, 'M-14 -4 Q-40 -30 -16 -52 Q4 -68 -10 -80', 19); L(c, 'M-14 -4 Q-40 -30 -16 -52 Q4 -68 -10 -80', 13, '#f47f9d');
    S(c, 'M-30 -8 Q-24 -26 6 -24 Q30 -22 38 -34 Q40 -4 20 14 Q-6 28 -24 12Z', '#f47f9d'); L(c, 'M-6 -10 Q10 4 26 -12 M-4 0 Q10 10 20 2', 2.5, '#c9466e');
    S(c, 'M-20 -84 Q-40 -82 -36 -64 L-29 -66 Q-28 -74 -16 -74Z', C.cream); S(c, 'M-36 -64 Q-38 -70 -36 -74 L-28 -70 L-29 -66Z', C.ink, 1); O(c, -11, -80, 11, 10, '#f47f9d'); O(c, -13, -82, 2.4, 2.4, C.ink, 0);
  },
  gnome(c) {
    S(c, 'M-26 46 Q-30 8 0 4 Q30 8 26 46Z', '#3f7fae'); S(c, 'M-24 52 Q-24 42 -4 44 L-4 52Z', C.ink, 2); S(c, 'M24 52 Q24 42 4 44 L4 52Z', C.ink, 2);
    B(c, -26, 24, 52, 8, 2, '#3b2a22'); B(c, -6, 22, 12, 12, 2, C.mustard, 2);
    O(c, 0, -8, 20, 17, '#f1b995'); S(c, 'M-22 -8 Q-20 26 0 28 Q20 26 22 -8 Q12 2 0 0 Q-12 2 -22 -8Z', C.cream); O(c, 0, -4, 6, 5, '#e58a6c', 2.5); O(c, -8, -11, 2.2, 2.6, C.ink, 0); O(c, 8, -11, 2.2, 2.6, C.ink, 0); L(c, 'M-5 7 Q0 11 5 7', 2);
    S(c, 'M-24 -14 Q-10 -26 -2 -53 Q14 -34 24 -14 Q0 -22 -24 -14Z', C.coral);
  },
  book(c) { c.save(); c.rotate(-0.1); B(c, -38, -28, 76, 56, 4, '#2f6a5c'); B(c, -32, 18, 68, 8, 1, C.cream, 2); B(c, -24, -18, 48, 18, 2, C.mustard, 2); L(c, 'M-16 -12L16 -12M-16 -6L6 -6', 2); c.restore(); },
  duck(c) {
    const p = S(c, 'M-38 4 Q-30 12 -14 6 Q-26 -30 6 -34 Q30 -34 28 -12 Q26 0 22 4 Q38 12 30 24 Q18 36 -8 34 Q-36 32 -38 4Z', '#ffcf3f'); inside(c, p, () => { O(c, 0, 40, 40, 12, '#e3a322', 0); O(c, 0, -26, 9, 5, '#ffe58a', 0, '', -0.5); }); S(c, p, null);
    L(c, 'M-18 16 Q-6 28 12 16', 2.5, '#b57a12'); S(c, 'M24 -16 Q42 -18 40 -8 Q34 0 24 -4Z', '#f08a24'); O(c, 13, -18, 3.4, 4, C.ink, 0); O(c, 14, -19.4, 1.2, 1.2, '#fff', 0);
  },
  tin(c) {
    B(c, -26, -26, 52, 54, 4, '#b9cacc'); B(c, -26, -16, 52, 34, 0, C.coral); O(c, 0, -26, 26, 6, '#dbe6e6'); O(c, 0, 1, 15, 12, C.cream, 2.5); S(c, 'M-9 6 Q-9 -6 0 -6 Q9 -6 9 6Z', '#8c5433', 2); S(c, 'M-8 0 Q-4 5 0 0 Q4 5 8 0 Q6 -7 0 -7 Q-6 -7 -8 0Z', C.mustard, 1.5);
  },
  cake(c) { S(c, 'M-42 0 L-42 28 Q0 44 42 28 L42 0Z', '#f3a7b4'); O(c, 0, 0, 42, 14, C.cream); L(c, 'M-42 14 Q-34 24 -28 16 Q-20 28 -14 19 Q-4 30 2 20 Q12 30 18 18 Q26 28 30 16 Q38 22 42 12', 3, C.cream); for (const x of [-20, 0, 20]) { B(c, x - 2.5, -22, 5, 20, 2, x ? C.teal : C.coral, 2); S(c, `M${x} -34 q6 7 0 11 q-6 -4 0 -11Z`, C.mustard, 2); } },
  bouquet(c) { L(c, 'M0 44L-16 -8M0 44L0 -10M0 44L16 -8', 4, '#4d7a3a'); for (const [x, y, f] of [[-20, -22, C.coral], [20, -22, '#9a6fd0'], [0, -34, C.mustard], [-9, -8, C.cream], [11, -6, C.coral]]) { for (let i = 0; i < 5; i++) O(c, x + Math.cos(i * 1.257) * 7, y + Math.sin(i * 1.257) * 7, 6, 6, f, 2); O(c, x, y, 4.5, 4.5, '#8c5433', 1.5); } S(c, 'M-24 4 Q0 14 24 4 L6 46 L-6 46Z', '#cfe3da'); },
  fish(c) {
    L(c, 'M0 -44L0 52', 9); for (let i = 0; i < 6; i++) { const w = 24 - i * 3.2, y = -32 + i * 14; L(c, `M${-w} ${y + 7} Q0 ${y - 7} ${w} ${y + 7}`, 8.5); }
    L(c, 'M0 -44L0 52', 4, C.bone); for (let i = 0; i < 6; i++) { const w = 24 - i * 3.2, y = -32 + i * 14; L(c, `M${-w} ${y + 7} Q0 ${y - 7} ${w} ${y + 7}`, 4, C.bone); }
    S(c, 'M0 48 Q-10 60 -32 72 Q-20 78 0 66 Q20 78 32 72 Q10 60 0 48Z', C.bone); S(c, 'M-20 -40 Q-22 -66 0 -78 Q22 -66 20 -40 Q0 -32 -20 -40Z', C.bone); O(c, 7, -56, 5.5, 5.5, C.ink, 0); L(c, 'M-12 -62L-4 -52M-4 -62L-12 -52', 3);
  },
  aerial(c) {
    const f = (lw, col) => { L(c, 'M0 40L0 0', lw, col); L(c, 'M0 4 Q-14 -10 -56 -14 M0 4 Q14 -10 56 -14', lw, col); for (const x of [-52, -36, -20, 20, 36, 52]) { const y = -14 + Math.max(0, (36 - Math.abs(x)) * 0.35); L(c, `M${x} ${y + 12}L${x} ${y - 24}`, lw, col); } };
    f(8, C.ink); f(3.4, '#c9d6d6'); B(c, -9, -4, 18, 14, 3, '#5b6470'); B(c, -6, 34, 12, 8, 2, '#5b6470');
  },
  arm(c) {
    S(c, 'M-15 74 Q0 80 15 74 L12 -18 Q12 -30 9 -34 L-9 -34 Q-12 -30 -12 -18Z', '#f3c6a4'); L(c, 'M-13 18 L13 18', 2.5); O(c, 0, 74, 15, 5, '#c98a6a');
    S(c, 'M-10 -32 Q-22 -44 -20 -56 Q-14 -60 -11 -48 L-11 -70 Q-7 -77 -4 -70 L-3 -74 Q1 -80 4 -73 L5 -71 Q10 -76 12 -68 L13 -62 Q18 -64 18 -56 L14 -38 Q12 -30 8 -32Z', '#f3c6a4'); L(c, 'M-3 -68L-3 -52M4 -70L4 -52M11 -64L10 -52', 2); L(c, 'M-6 -24 L-6 10', 3, '#fbe2cd');
  },
  dentures(c) {
    S(c, 'M-32 -4 Q-30 -24 0 -24 Q30 -24 32 -4 Q16 -10 0 -9 Q-16 -10 -32 -4Z', '#ef8190'); S(c, 'M-32 4 Q-30 24 0 24 Q30 24 32 4 Q16 10 0 9 Q-16 10 -32 4Z', '#ef8190');
    for (let i = -3; i < 3; i++) { const y = Math.abs(i + 0.5) * 1.4; B(c, i * 9, -13 + y, 9, 11, 3, '#fffdf4', 2); B(c, i * 9, 2 - y, 9, 11, 3, '#fffdf4', 2); }
  },
  teddy(c) {
    const f = '#b9814d'; O(c, -26, -40, 11, 11, f); O(c, 26, -40, 11, 11, f); O(c, -30, 12, 11, 18, f, 3, C.ink, 0.5); O(c, 30, 12, 11, 18, f, 3, C.ink, -0.5); O(c, -18, 42, 14, 11, f); O(c, 18, 42, 14, 11, f); O(c, 0, 18, 28, 30, f); O(c, 0, 22, 16, 18, '#e4bd8b', 0); O(c, 0, -24, 32, 27, f); O(c, 0, -14, 14, 11, '#e4bd8b', 2.5); O(c, 0, -19, 5, 4, C.ink, 0); L(c, 'M0 -14L0 -9 M-5 -7 Q0 -4 5 -7', 2); O(c, -13, -30, 5, 5, C.ink, 0); O(c, 13, -30, 5, 5, C.ink, 0); O(c, -14.5, -31.5, 1.6, 1.6, '#fff', 0); O(c, 11.5, -31.5, 1.6, 1.6, '#fff', 0);
  },
  eyes(c) { for (const x of [-13, 13]) { O(c, x, 0, 10, 10, C.ink); O(c, x, 0, 6.5, 6.5, null, 1.5, '#8b6d74'); O(c, x - 3, -4, 2.6, 2.6, '#fff', 0); } },
  hubcap(c) { O(c, 0, 0, 44, 44, '#b9cacc'); O(c, 0, 0, 34, 34, '#dbe6e6', 2.5); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.0472); S(c, 'M-6 -30 L6 -30 L3 -12 L-3 -12Z', '#5b6470', 2); c.restore(); } O(c, 0, 0, 10, 10, C.coral); },
  glass(c) { L(c, 'M0 6L0 34', 5); L(c, 'M0 6L0 34', 2, '#e6f5ef'); S(c, 'M-18 38 Q0 30 18 38Z', '#d4ebe6'); const p = S(c, 'M-28 -32 L28 -32 L0 10Z', '#d4ebe6'); inside(c, p, () => S(c, 'M-30 -22 L30 -22 L0 12Z', C.coral, 0)); S(c, p, null); L(c, 'M8 -12 L24 -40', 3); O(c, 13, -20, 5, 5, '#8fb04a', 2); L(c, 'M-18 -27L-10 -15', 2, '#fff'); },
  cone(c) { S(c, 'M-24 30 L-8 -40 Q0 -46 8 -40 L24 30Z', '#f27a2a'); S(c, 'M-18.5 6 L-13 -18 L13 -18 L18.5 6 Q0 11 -18.5 6Z', C.cream, 2.5); B(c, -35, 28, 70, 14, 5, '#f27a2a'); },
  disco(c) { const p = O(c, 0, 0, 39, 39, '#a9bfd8'); inside(c, p, () => { const cols = ['#e7f1fa', '#8aa6c8', '#f3b6cf', '#bcd3a5', '#6e8bb1', '#fbe08a']; for (let y = -4; y < 4; y++) for (let x = -5; x < 5; x++) { const w = 10 * Math.sqrt(Math.max(0.1, 1 - ((y + 0.5) * 10 / 40) ** 2)); B(c, x * w, y * 10, w, 10, 0, cols[Math.floor(rnd(cols.length))], 1.4, '#4d6485'); } }); O(c, 0, 0, 39, 39, null); B(c, -6, -44, 12, 8, 2, '#5b6470', 2.5); S(c, 'M22 -30 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3Z', '#fff', 0); },
  partyhat(c) { const p = S(c, 'M-26 32 L0 -30 L26 32 Q0 40 -26 32Z', C.teal); inside(c, p, () => { for (const [x, y, q] of [[-8, 18, C.mustard], [10, 24, C.coral], [2, 0, C.cream], [-16, 32, C.coral]]) O(c, x, y, 5, 5, q, 0); }); S(c, p, null); O(c, 0, -31, 7, 7, C.mustard); },
  cup(c) { O(c, 20, -4, 10, 10, null, 9); O(c, 20, -4, 10, 10, null, 4, '#e8eef2'); const p = S(c, 'M-26 -20 L18 -20 Q20 16 -4 18 Q-28 16 -26 -20Z', '#f4f8fa'); inside(c, p, () => { L(c, 'M-28 -6 Q-4 0 22 -6', 3, '#4d7fb5'); for (const x of [-16, -4, 8]) O(c, x, 3, 2.6, 2.6, '#4d7fb5', 0); }); S(c, p, null); O(c, -4, -20, 22, 4.5, '#a5683a', 2.5); S(c, 'M-18 20 Q-4 26 10 20 L6 17 L-14 17Z', '#dce6ec', 2.5); },
  teapot(c) {
    S(c, 'M28 -4 Q40 -4 40 -20 L50 -24 Q52 6 26 16Z', '#f4f8fa'); O(c, -36, 0, 13, 15, null, 10); O(c, -36, 0, 13, 15, null, 4.5, '#e8eef2');
    const p = S(c, 'M-32 2 Q-32 -22 0 -22 Q32 -22 32 2 Q32 28 0 28 Q-32 28 -32 2Z', '#f4f8fa'); inside(c, p, () => { L(c, 'M-34 14 Q0 22 34 14', 3, '#4d7fb5'); for (const x of [-18, 0, 18]) { O(c, x, 0, 4.5, 4.5, '#4d7fb5', 0); O(c, x, 0, 1.6, 1.6, C.mustard, 0); } }); S(c, p, null); S(c, 'M-18 -21 Q0 -36 18 -21Z', '#dce6ec'); O(c, 0, -32, 5, 5, '#4d7fb5', 2.5); B(c, -16, 27, 32, 6, 3, '#dce6ec', 2.5);
  },
  cardigan(c) {
    const f = '#5e8a6b'; S(c, 'M-34 -54 L-66 22 L-46 32 L-30 0Z', f); S(c, 'M34 -54 L66 22 L46 32 L30 0Z', f); const p = S(c, 'M-34 -56 Q-14 -62 -12 -60 L0 -14 L12 -60 Q14 -62 34 -56 L38 58 Q0 66 -38 58Z', f); inside(c, p, () => { for (let x = -36; x < 40; x += 9) L(c, `M${x} -60L${x} 66`, 1.4, '#48705a'); B(c, -40, 50, 80, 16, 0, '#48705a', 0); }); S(c, p, null); L(c, 'M0 -14L0 61', 2.5); for (let i = 0; i < 4; i++) O(c, 6, -2 + i * 17, 4.6, 4.6, '#d9b27a', 2); L(c, 'M-28 20L-12 20M-28 20L-28 38L-12 38L-12 20', 2);
  },
  buttons(c) { for (let i = 0; i < 4; i++) { const y = -37 + i * 25; O(c, i % 2 ? 2 : -2, y, 9, 9, '#d9b27a', 2.5); O(c, (i % 2 ? 2 : -2) - 3, y, 1.6, 1.6, C.ink, 0); O(c, (i % 2 ? 2 : -2) + 3, y, 1.6, 1.6, C.ink, 0); } },
  letters(c) { for (const [a, y] of [[0.12, 6], [-0.08, 2], [0.03, -3]]) { c.save(); c.rotate(a); B(c, -38, -22 + y, 76, 46, 2, C.cream, 2.5); L(c, `M-38 ${-22 + y}L0 ${4 + y}L38 ${-22 + y}`, 2); c.restore(); } L(c, 'M-40 0L40 0M0 -26L0 24', 4, C.coral); O(c, -5, -3, 6, 4, null, 3, C.coral, 0.5); O(c, 6, -3, 6, 4, null, 3, C.coral, -0.5); },
  photo(c) { c.save(); c.rotate(0.05); B(c, -30, -36, 60, 72, 2, '#fffaf0'); B(c, -24, -30, 48, 48, 1, '#c9b08c', 2); O(c, -9, -8, 7, 8, '#f1cfae', 2); O(c, 9, -5, 7, 8, '#f1cfae', 2); S(c, 'M-20 18 Q-20 2 -9 2 Q-1 2 0 18Z', C.ink, 1); S(c, 'M0 18 Q0 4 9 4 Q20 4 20 18Z', '#fffdf4', 2); c.restore(); },
  ring(c) { O(c, 0, 5, 15, 15, null, 9); O(c, 0, 5, 15, 15, null, 4.6, C.mustard); S(c, 'M-7 -18 L7 -18 L10 -12 L0 -4 L-10 -12Z', '#d9f0f7', 2.5); },
  clock(c) { L(c, 'M-20 32L-26 40M20 32L26 40', 6); O(c, -20, -32, 12, 9, C.mustard, 3, C.ink, -0.6); O(c, 20, -32, 12, 9, C.mustard, 3, C.ink, 0.6); L(c, 'M0 -30L0 -40', 5); O(c, 0, 4, 34, 34, C.teal); O(c, 0, 4, 26, 26, C.cream, 2.5); for (let i = 0; i < 12; i++) { const a = i * 0.5236; L(c, `M${Math.sin(a) * 20} ${4 - Math.cos(a) * 20}L${Math.sin(a) * 23} ${4 - Math.cos(a) * 23}`, 2); } L(c, 'M0 4L0 -13', 3.5); L(c, 'M0 4L11 10.5', 4.5); O(c, 0, 4, 3, 3, C.coral, 1.5); },
  toiletseat(c) { const p = new Path2D('M-34 -44 L34 -44 Q50 -34 48 6 Q46 54 0 56 Q-46 54 -48 6 Q-50 -34 -34 -44Z M0 -26 Q-28 -26 -28 4 Q-28 36 0 36 Q28 36 28 4 Q28 -26 0 -26Z'); c.fillStyle = '#f4f2ea'; c.fill(p, 'evenodd'); S(c, p, null); L(c, 'M-40 -10 Q-42 20 -30 36', 3, '#cfd8d8'); B(c, -26, -54, 14, 12, 3, '#b9cacc', 2.5); B(c, 12, -54, 14, 12, 3, '#b9cacc', 2.5); },
  remote(c) { B(c, -19, -54, 38, 108, 10, '#3c3a46'); O(c, 0, -41, 6, 6, C.coral, 2); for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) O(c, -10 + q * 10, -23 + r * 12, 3.6, 3.6, r === 2 ? C.mustard : '#d8d4c8', 1); },
  trophy(c) { O(c, -26, -24, 12, 14, null, 8); O(c, 26, -24, 12, 14, null, 8); O(c, -26, -24, 12, 14, null, 3.4, '#d08b4c'); O(c, 26, -24, 12, 14, null, 3.4, '#d08b4c'); S(c, 'M-26 -46 L26 -46 Q28 -4 6 4 L8 18 L-8 18 L-6 4 Q-28 -4 -26 -46Z', '#d08b4c'); L(c, 'M-16 -38 Q-16 -16 -8 -8', 3.5, '#f3c492'); B(c, -22, 18, 44, 30, 3, '#4a3026'); B(c, -14, 25, 28, 15, 2, C.mustard, 2); c.fillStyle = C.ink; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.fillText('3rd', 0, 37); },
};

export const HAIR = { comb: 1, bun: 1, curly: 1, bob: 1, bald: 1, wave: 1, tophat: 1 };

function drawGhost(c, k, mood, tint) {
  const col = '#' + tint.toString(16).padStart(6, '0');
  const body = 'M-66 100 Q-82 20 -58 -30 Q-46 -92 0 -92 Q46 -92 58 -30 Q82 20 66 100 Q50 124 36 100 Q20 126 0 102 Q-20 126 -36 100 Q-50 124 -66 100Z';
  if (k.hair === 'wave' || k.hair === 'bob') S(c, k.hair === 'bob' ? 'M-52 -14 Q-66 -100 0 -106 Q66 -100 52 -14 Q60 4 40 2 L-40 2 Q-60 4 -52 -14Z' : 'M-46 -28 Q-72 -62 -44 -86 Q-26 -116 2 -106 Q36 -116 50 -82 Q70 -58 46 -28Z', '#c4d8d4');
  if (k.hair === 'curly') for (const [x, y] of [[-46, -62], [-34, -84], [-12, -98], [12, -98], [34, -84], [46, -62]]) O(c, x, y, 17, 17, '#c4d8d4');
  if (k.hair === 'bun') O(c, 0, -108, 20, 18, '#c4d8d4');
  const p = S(c, body, col, 3.5); inside(c, p, () => { O(c, -46, 40, 22, 90, 'rgba(255,255,255,.55)', 0); O(c, 70, 60, 26, 100, 'rgba(90,140,140,.16)', 0); });
  if (k.hair === 'bun') S(c, 'M-47 -50 Q-44 -94 0 -94 Q44 -94 47 -50 Q30 -78 0 -78 Q-30 -78 -47 -50Z', '#c4d8d4');
  if (k.hair === 'wave') S(c, 'M-48 -46 Q-40 -96 4 -94 Q46 -92 48 -46 Q34 -74 12 -70 Q-10 -84 -22 -66 Q-38 -66 -48 -46Z', '#dfeae7');
  if (k.hair === 'bob') S(c, 'M-49 -40 Q-46 -96 0 -96 Q46 -96 49 -40 Q42 -70 0 -70 Q-42 -70 -49 -40Z', '#c4d8d4');
  if (k.hair === 'comb') { L(c, 'M-34 -78 Q-6 -106 34 -76', 5); L(c, 'M-34 -80 Q-6 -100 34 -78', 2, '#c4d8d4'); L(c, 'M-28 -84 Q0 -112 38 -70', 3); }
  if (k.hair === 'bald') O(c, -14, -76, 12, 6, '#fff', 0, '', -0.4);
  if (k.hair === 'tophat') { B(c, -32, -140, 64, 56, 4, '#3b3340'); B(c, -50, -90, 100, 12, 6, '#3b3340'); B(c, -32, -104, 64, 13, 0, C.coral, 2.5); }
  // face
  const ey = -40;
  if (mood === 'happy') L(c, `M-27 ${ey + 3} Q-19 ${ey - 9} -11 ${ey + 3} M11 ${ey + 3} Q19 ${ey - 9} 27 ${ey + 3}`, 4.5);
  else { O(c, -19, ey, 5, mood === 'sad' ? 6 : 7, C.ink, 0); O(c, 19, ey, 5, mood === 'sad' ? 6 : 7, C.ink, 0); O(c, -17.5, ey - 3, 1.8, 1.8, '#fff', 0); O(c, 20.5, ey - 3, 1.8, 1.8, '#fff', 0); }
  if (mood === 'sad') L(c, `M-30 ${ey - 13} L-13 ${ey - 17} M30 ${ey - 13} L13 ${ey - 17}`, 3.5);
  if (k.glasses) { O(c, -20, ey, 15, 14, 'rgba(255,255,255,.35)', 3.5); O(c, 20, ey, 15, 14, 'rgba(255,255,255,.35)', 3.5); L(c, `M-5 ${ey}Q0 ${ey - 5} 5 ${ey}`, 3.5); }
  O(c, -34, -20, 8, 5, 'rgba(232,88,58,.28)', 0); O(c, 34, -20, 8, 5, 'rgba(232,88,58,.28)', 0);
  if (k.tache) S(c, 'M0 -20 Q-12 -28 -28 -14 Q-12 -10 0 -16 Q12 -10 28 -14 Q12 -28 0 -20Z', '#8fa8a4', 2.5);
  if (mood === 'happy') S(c, 'M-13 -13 Q0 -8 13 -13 Q10 6 0 6 Q-10 6 -13 -13Z', '#7d2f3b', 3); else if (mood === 'sad') L(c, 'M-10 -4 Q0 -14 10 -4', 4); else if (mood === 'talk') O(c, 0, -8, 7, 6, '#7d2f3b', 3); else L(c, 'M-9 -9 Q0 -4 9 -9', 4);
  if (k.tie) { S(c, 'M-10 18 L10 18 L6 28 L-6 28Z', C.coral, 3); S(c, 'M-6 28 L6 28 L12 68 L0 80 L-12 68Z', C.coral, 3); }
  if (k.beads) for (let i = -4; i <= 4; i++) O(c, i * 9, 26 - i * i * 0.9, 5, 5, C.mustard, 2);
  if (k.cardi) { L(c, 'M0 26 L0 100 M-24 14 L0 34 L24 14', 3); for (const y of [46, 64, 82]) O(c, 8, y, 4, 4, C.mustard, 2); }
}

const BONE = C.bone;
const limb = (len, w, k = 1) => (c) => { // pivot at top
  const y0 = -len / 2, y1 = len / 2, r = w * 0.62;
  S(c, `M${-w * 0.36} ${y0 + r} L${-w * 0.36} ${y1 - r} M${w * 0.36} ${y0 + r} L${w * 0.36} ${y1 - r}`, null, 1);
  const p = new Path2D(); p.roundRect(-w * 0.36, y0 + 2, w * 0.72, len - 4, w * 0.3); for (const [x, y] of [[-r * 0.62, y0 + r * 0.55], [r * 0.62, y0 + r * 0.55], [-r * 0.62, y1 - r * 0.55], [r * 0.62, y1 - r * 0.55]]) { p.moveTo(x + r * 0.75, y); p.arc(x, y, r * 0.75, 0, 7); }
  c.lineWidth = 6; c.strokeStyle = C.ink; c.stroke(p); c.fillStyle = BONE; c.fill(p); L(c, `M${w * 0.12} ${y0 + r + 6}L${w * 0.12} ${y1 - r - 6}`, 2.5, C.boneShade);
};

function boneParts(scene) {
  tex(scene, 'b_uarm', 24, 84, limb(84, 18)); tex(scene, 'b_farm', 24, 82, limb(82, 16)); tex(scene, 'b_thigh', 28, 102, limb(102, 22)); tex(scene, 'b_shin', 26, 100, limb(100, 19));
  tex(scene, 'b_hand', 44, 54, (c) => { // wrist at top, fingers down
    for (const [x, a, l] of [[-13, 0.45, 20], [-7, 0.14, 27], [1, -0.02, 30], [8, -0.18, 27], [14, -0.5, 18]]) { const ex = x - Math.sin(a) * l, ey = -8 + Math.cos(a) * l; L(c, `M${x * 0.7} -10L${ex} ${ey}`, 10); }
    B(c, -13, -25, 26, 20, 8, BONE);
    for (const [x, a, l] of [[-13, 0.45, 20], [-7, 0.14, 27], [1, -0.02, 30], [8, -0.18, 27], [14, -0.5, 18]]) { const ex = x - Math.sin(a) * l, ey = -8 + Math.cos(a) * l; L(c, `M${x * 0.7} -10L${ex} ${ey}`, 5.5, BONE); }
  });
  tex(scene, 'b_foot', 40, 54, (c) => { S(c, 'M-10 -22 Q0 -28 10 -22 L16 12 Q12 24 -2 24 Q-16 22 -15 10Z', BONE); L(c, 'M-6 4L-7 22M0 2L0 23M7 4L8 21', 2.2); });
  tex(scene, 'b_torso', 136, 236, (c) => {
    // spine
    for (let i = 0; i < 12; i++) B(c, -9, -116 + i * 17, 18, 15, 5, BONE, 2.8);
    // ribs
    for (let i = 0; i < 6; i++) { const y = -66 + i * 18, w = [40, 48, 52, 50, 44, 34][i]; for (const s of [-1, 1]) { const d = `M${s * 8} ${y - 6} Q${s * w * 1.1} ${y - 10} ${s * w} ${y + 10} Q${s * w * 0.8} ${y + 20} ${s * 12} ${y + 12}`; L(c, d, 11); L(c, d, 5.5, BONE); } }
    B(c, -7, -74, 14, 92, 6, BONE, 2.8);
    // collar
    for (const s of [-1, 1]) { const d = `M${s * 6} -76 Q${s * 30} -92 ${s * 58} -80`; L(c, d, 13); L(c, d, 7, BONE); }
    // pelvis
    S(c, 'M-8 74 Q-50 58 -46 84 Q-42 104 -20 104 Q-14 118 0 116 Q14 118 20 104 Q42 104 46 84 Q50 58 8 74Z', BONE); O(c, -16, 94, 7, 6, C.soilDark, 2.5); O(c, 16, 94, 7, 6, C.soilDark, 2.5);
  });
  tex(scene, 'b_head', 100, 122, (c) => {
    const p = S(c, 'M-26 34 Q-26 24 -38 18 Q-52 0 -46 -24 Q-38 -58 0 -58 Q38 -58 46 -24 Q52 0 38 18 Q26 24 26 34 L24 44 Q0 50 -24 44Z', BONE, 3.4); inside(c, p, () => { O(c, 42, 0, 14, 50, C.boneShade, 0); O(c, -18, -40, 14, 8, '#fffaf0', 0, '', -0.5); });
    S(c, p, null, 3.4); O(c, -18, -2, 12, 14, C.ink, 0); O(c, 18, -2, 12, 14, C.ink, 0); O(c, -15, -6, 3, 3, BONE, 0); O(c, 21, -6, 3, 3, BONE, 0); S(c, 'M0 12 L-6 24 L6 24Z', C.ink, 1);
    S(c, 'M-24 40 Q0 48 24 40 L22 54 Q0 62 -22 54Z', BONE, 3); L(c, 'M-14 34L-14 44M-5 36L-5 46M5 36L5 46M14 34L14 44M-24 40 Q0 48 24 40', 2.2);
  });
}

// the Artist's Impression: same joints, wildly confident flesh
const OUTFITS = {
  throne: ['#7a3fa0', '#f2b33d', '#f0b48f'], temple: ['#2f8f87', '#f2b33d', '#e8a37c'], battle: ['#9a5a34', '#b9cacc', '#e8a37c'], swamp: ['#3c6b52', '#2a4c3c', '#9cc48a'],
  party: ['#e8583a', '#f2b33d', '#f0b48f'], treasure: ['#23756f', '#f2b33d', '#d98f66'], field: ['#8fa07a', '#5f7050', '#efb793'], quiet: ['#b9cbe0', '#fbf3df', '#f3cdb4'],
};
function fleshParts(scene, name) {
  const [cloth, trim, skin] = OUTFITS[name], P = 'f_' + name + '_', quiet = name === 'quiet';
  const seg = (w0, w1, len, col, cuff) => (c) => { S(c, `M${-w0} ${-len / 2 + 4} Q0 ${-len / 2 - 8} ${w0} ${-len / 2 + 4} L${w1} ${len / 2 - 2} Q0 ${len / 2 + 6} ${-w1} ${len / 2 - 2}Z`, col); if (cuff) S(c, `M${-w1 - 2} ${len / 2 - 14} L${w1 + 2} ${len / 2 - 14} L${w1 + 3} ${len / 2 + 1} L${-w1 - 3} ${len / 2 + 1}Z`, trim, 2.5); };
  tex(scene, P + 'uarm', 50, 90, seg(18, 17, 90, cloth)); tex(scene, P + 'farm', 50, 86, seg(16, 21, 82, cloth, true));
  tex(scene, P + 'thigh', 56, 108, seg(23, 17, 106, name === 'battle' ? skin : cloth)); tex(scene, P + 'shin', 50, 104, seg(17, 13, 100, name === 'battle' || name === 'temple' ? skin : cloth, name === 'battle'));
  tex(scene, P + 'hand', 44, 54, (c) => S(c, 'M-10 -26 L10 -26 Q18 -18 20 -6 Q20 2 15 0 L14 12 Q10 20 7 12 Q4 24 0 14 Q-4 24 -7 12 Q-12 18 -13 6 Q-16 -14 -10 -26Z', skin));
  tex(scene, P + 'foot', 40, 54, (c) => { S(c, 'M-12 -24 L12 -24 L17 8 Q16 24 0 24 Q-16 24 -15 8Z', quiet ? '#a24f5c' : '#6b4330'); L(c, 'M-13 -6L14 -6', 3, trim); });
  tex(scene, P + 'torso', 156, 236, (c) => {
    B(c, -14, -118, 28, 44, 8, skin);
    const p = S(c, 'M-68 -76 Q-30 -94 -16 -84 Q0 -70 16 -84 Q30 -94 68 -76 L56 -10 Q46 40 54 108 Q0 124 -54 108 Q-46 40 -56 -10Z', cloth);
    inside(c, p, () => {
      if (name === 'battle') { S(c, 'M-60 -80 L60 -80 L48 34 L-48 34Z', trim, 0); for (let y = -60; y < 34; y += 14) for (let x = -50 + ((y / 14) & 1) * 7; x < 56; x += 14) L(c, `M${x} ${y}q7 8 14 0`, 2, '#6d8086'); S(c, 'M-60 34 H60 V48 H-60Z', '#4a3026', 2.5); }
      else if (quiet) { for (let y = -80; y < 110; y += 24) for (let x = -60 + ((y / 24) & 1) * 12; x < 66; x += 24) O(c, x, y, 3, 3, trim, 0); S(c, 'M-20 -90 L0 -60 L20 -90 L34 -80 L8 -34 L-8 -34 L-34 -80Z', trim, 2.5); }
      else { S(c, 'M-26 -96 L0 -30 L26 -96 L42 -96 L10 0 L10 130 L-10 130 L-10 0 L-42 -96Z', trim, 2.5); if (name === 'temple') for (let y = -20; y < 120; y += 22) L(c, `M-60 ${y} l10 9 l10 -9 l10 9 l10 -9 M20 ${y} l10 9 l10 -9 l10 9 l10 -9`, 3, '#f2b33d'); if (name === 'throne') for (let y = 4; y < 110; y += 20) O(c, 0, y, 3, 4, C.ink, 0); }
      if (name === 'party') for (let i = 0; i < 26; i++) O(c, rnd(60, -60), rnd(110, -80), 3, 3, [C.cream, C.mustard, '#ffb0a0'][i % 3], 0);
      if (name !== 'battle') B(c, -60, 30, 120, 12, 0, quiet ? '#8fa9c9' : trim, 2.5);
    });
    S(c, p, null);
  });
  tex(scene, P + 'head', 112, 132, (c) => {
    if (quiet) S(c, 'M-44 22 Q-66 -20 -48 -48 Q-28 -72 0 -66 Q30 -74 48 -46 Q66 -18 44 22 Q0 40 -44 22Z', '#e9e6e2');
    else if (name === 'swamp') { S(c, 'M-40 -10 L-54 -24 L-46 6Z', skin); S(c, 'M40 -10 L54 -24 L46 6Z', skin); }
    else if (name === 'temple') { O(c, -42, 4, 11, 11, trim); O(c, 42, 4, 11, 11, trim); S(c, 'M-30 -36 Q-26 -66 0 -66 Q26 -66 30 -36Z', trim); L(c, 'M-24 -52 Q0 -40 26 -54 M-14 -62 Q2 -54 16 -63', 3); }
    else if (name === 'field') { O(c, -40, -8, 13, 15, '#b9693f'); O(c, 40, -8, 13, 15, '#b9693f'); L(c, 'M-4 -48 Q-14 -66 4 -66 M4 -48 Q2 -62 16 -62', 3.5); }
    else S(c, 'M-46 20 Q-56 -60 0 -62 Q56 -60 46 20 Q56 40 40 44 L-40 44 Q-56 40 -46 20Z', '#4a3026');
    S(c, 'M-38 -14 Q-36 -50 0 -50 Q36 -50 38 -14 Q40 34 0 56 Q-40 34 -38 -14Z', skin);
    if (quiet) { S(c, 'M-40 -14 Q-38 -56 4 -54 Q40 -54 40 -14 Q30 -36 10 -34 Q-16 -40 -40 -14Z', '#e9e6e2'); L(c, 'M-23 0 Q-15 -8 -8 0 M8 0 Q15 -8 23 0', 3.5); L(c, 'M-28 4L-32 7M28 4L32 7', 2); O(c, -22, 14, 8, 5, 'rgba(232,88,58,.35)', 0); O(c, 22, 14, 8, 5, 'rgba(232,88,58,.35)', 0); L(c, 'M-14 24 Q0 38 14 24', 3.5); L(c, 'M-2 6 Q4 12 -2 14', 2.5); return; }
    O(c, -16, -4, 9, 7, '#fffdf4', 2.5); O(c, 16, -4, 9, 7, '#fffdf4', 2.5); const lk = name === 'swamp' ? 0 : 3; O(c, -16 + lk, -6, 4, 4, C.ink, 0); O(c, 16 + lk, -6, 4, 4, C.ink, 0);
    S(c, 'M-30 -18 L-8 -13 L-8 -19 L-30 -26Z', name === 'swamp' ? '#2a4c3c' : '#4a3026', 1); S(c, 'M30 -18 L8 -13 L8 -19 L30 -26Z', name === 'swamp' ? '#2a4c3c' : '#4a3026', 1); L(c, 'M0 -2 Q10 12 0 14', 3);
    if (name === 'swamp') { S(c, 'M-20 26 Q0 34 20 26 Q14 42 0 42 Q-14 42 -20 26Z', '#4a2230', 2.5); S(c, 'M-12 29L-8 37L-5 30Z', '#fff', 1); S(c, 'M12 29L8 37L5 30Z', '#fff', 1); }
    else if (name === 'temple') { L(c, 'M-10 36 Q0 32 10 36', 3); S(c, 'M0 18 Q-14 10 -26 20 Q-40 32 -44 16 Q-30 22 -24 12 Q-12 4 0 14 Q12 4 24 12 Q30 22 44 16 Q40 32 26 20 Q14 10 0 18Z', '#4a3026', 2.5); }
    else if (name === 'field') { L(c, 'M-9 34 Q0 30 9 34', 3); S(c, 'M0 18 Q-10 12 -22 18 Q-28 26 -20 28 Q-8 28 0 22 Q8 28 20 28 Q28 26 22 18 Q10 12 0 18Z', '#b9693f', 2.5); }
    else if (name === 'party') S(c, 'M-18 22 Q0 28 18 22 Q14 44 0 44 Q-14 44 -18 22Z', '#7d2f3b', 3);
    else { S(c, 'M-36 6 Q-30 30 -12 24 Q0 16 12 24 Q30 30 36 6 Q42 46 0 64 Q-42 46 -36 6Z', '#4a3026', 2.5); L(c, 'M-9 33 Q0 28 9 33', 3, '#e8a08c'); }
  });
}

function mural(scene, name, w, h) {
  tex(scene, 'mural_' + name, w, h, (c) => {
    c.translate(-w / 2, -h / 2);
    const g = (a, b) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(0, 0, w, h); };
    const hill = (y, col) => S(c, `M0 ${y} Q${w * 0.3} ${y - 40} ${w * 0.55} ${y} T${w} ${y - 10} V${h} H0Z`, col, 0);
    const cx = w / 2;
    if (name === 'throne') { g('#5b1f3a', '#8b2f3b'); for (const x of [30, w - 30]) { B(c, x - 22, -10, 44, h - 90, 0, '#e6c48c'); L(c, `M${x - 8} 0V${h - 110}M${x + 8} 0V${h - 110}`, 2, '#b98d4e'); B(c, x - 30, h - 110, 60, 24, 3, '#f7ecd4'); } S(c, `M0 -4 Q${cx} 100 ${w} -4Z`, '#f2b33d'); for (let i = 0; i < 9; i++) O(c, 30 + i * (w - 60) / 8, 22 + 36 * Math.sin((i / 8) * Math.PI), 5, 5, C.coral, 2); S(c, `M${cx - 130} ${h} L${cx - 130} 150 Q${cx} 60 ${cx + 130} 150 L${cx + 130} ${h}Z`, '#b98d4e'); S(c, `M${cx - 104} ${h} L${cx - 104} 176 Q${cx} 104 ${cx + 104} 176 L${cx + 104} ${h}Z`, '#a4344a', 2.5); B(c, -10, h - 70, w + 20, 90, 0, '#4b2036'); }
    else if (name === 'temple') { g('#f6d489', '#e98f5c'); c.save(); c.translate(cx, h * 0.42); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); S(c, 'M0 0 L-26 -700 L26 -700Z', i % 2 ? 'rgba(255,248,220,.5)' : 'rgba(255,248,220,.18)', 0); } c.restore(); O(c, cx, h * 0.42, 190, 190, 'rgba(255,248,220,.45)', 0); for (const x of [60, 150, w - 150, w - 60]) for (let i = 0; i < 2; i++) O(c, x + i * 34, h - 90 + i * 14, 44, 18, '#fff6e2', 0); hill(h - 60, '#b9693f'); }
    else if (name === 'battle') { g('#f0a35e', '#c9572f'); O(c, w * 0.78, 110, 44, 44, '#fbe3a8', 0); hill(h * 0.6, '#8e3d2b'); for (let i = 0; i < 16; i++) { const x = 20 + i * w / 15.5; L(c, `M${x} ${h * 0.62}L${x + 8} ${h * 0.62 - 60}`, 4, '#4a2230'); O(c, x, h * 0.62 + 4, 9, 11, '#4a2230', 0); } for (const x of [70, w - 90]) { L(c, `M${x} ${h * 0.64}V${h * 0.4}`, 5, '#4a2230'); S(c, `M${x} ${h * 0.4} l56 14 l-56 18Z`, C.mustard, 0); } hill(h * 0.76, '#6b2b24'); }
    else if (name === 'swamp') { g('#2f5b5a', '#7ba36a'); O(c, w * 0.24, 90, 40, 40, '#f4efc0', 0); for (const x of [10, 90, w - 100, w - 20]) { L(c, `M${x} ${h}Q${x + 14} ${h / 2} ${x - 4} 0`, 26, '#1d3b3a'); L(c, `M${x + 4} ${h * 0.4} q34 -30 50 -70`, 9, '#1d3b3a'); } B(c, -10, h - 130, w + 20, 150, 0, '#2c4f43', 0); for (let i = 0; i < 9; i++) O(c, rnd(w), h - rnd(110, 20), rnd(46, 22), 6, '#6d9c6e', 0); for (let i = 0; i < 6; i++) { const x = 30 + rnd(w - 60), y = 180 + rnd(260); O(c, x, y, 4, 6, '#f4efc0', 0); O(c, x + 14, y, 4, 6, '#f4efc0', 0); } }
    else if (name === 'party') { g('#3b2a63', '#7b3a86'); c.save(); c.translate(cx, -30); for (let i = -4; i <= 4; i++) { c.save(); c.rotate(i * 0.2); S(c, 'M0 0 L-24 900 L24 900Z', ['rgba(242,179,61,.3)', 'rgba(232,88,58,.32)', 'rgba(120,220,210,.26)'][(i + 6) % 3], 0); c.restore(); } c.restore(); for (let r = 0; r < 4; r++) for (let q = 0; q < 10; q++) { c.fillStyle = [C.coral, C.mustard, '#5fc0b5', '#f4a7c0'][(r * 3 + q) % 4]; c.globalAlpha = 0.65; c.fillRect(q * w / 10, h - 120 + r * 30, w / 10 - 3, 27); } c.globalAlpha = 1; for (let i = 0; i < 60; i++) { c.save(); c.translate(rnd(w), rnd(h - 130)); c.rotate(rnd(3)); c.fillStyle = [C.coral, C.mustard, '#5fc0b5', C.cream][i % 4]; c.fillRect(-4, -2, 9, 5); c.restore(); } }
    else if (name === 'treasure') { g('#1d4b52', '#2f7a70'); for (let i = 0; i < 190; i++) { const x = rnd(w), y = h - rnd(170) * (0.5 + 0.5 * Math.sin((x / w) * Math.PI * 3) ** 2) - 6; O(c, x, y, 13, 7, i % 5 ? C.mustard : '#ffd977', 2); } }
    else if (name === 'quiet') { g('#f6e3bd', '#eac99a'); B(c, cx - 110, 34, 220, 210, 6, '#bfe0ea', 5, '#fffaf0'); hill2(c, cx); L(c, `M${cx} 36V242M${cx - 108} 138H${cx + 108}`, 7, '#fffaf0'); S(c, `M${cx - 126} 24 Q${cx - 60} 60 ${cx - 116} 250 L${cx - 160} 250 L${cx - 150} 24Z`, '#e59a86', 0); S(c, `M${cx + 126} 24 Q${cx + 60} 60 ${cx + 116} 250 L${cx + 160} 250 L${cx + 150} 24Z`, '#e59a86', 0); for (let x = 0; x < w; x += 26) L(c, `M${x} 270V${h - 90}`, 2, 'rgba(180,120,80,.25)'); B(c, -10, h - 90, w + 20, 120, 0, '#b77b51', 0); }
    else { g('#a9d5dc', '#e8efc4'); hill(h * 0.6, '#9dbf6c'); hill(h * 0.75, '#7fa650'); O(c, w * 0.8, 80, 32, 32, '#fbe3a8', 0); O(c, 90, 90, 46, 15, '#fff', 0); O(c, 120, 78, 30, 14, '#fff', 0); }
  }, 0);
}
function hill2(c, cx) { c.save(); c.beginPath(); c.rect(cx - 108, 36, 216, 206); c.clip(); O(c, cx - 40, 260, 120, 70, '#8db569', 0); O(c, cx + 80, 262, 110, 60, '#7aa556', 0); O(c, cx + 60, 74, 18, 18, '#fdf0b8', 0); c.restore(); }

function grassTex(scene, key, night) {
  tex(scene, key, 1280, 800, (c) => {
    c.translate(-640, -400); seed = 42;
    c.fillStyle = C.grass; c.fillRect(0, 0, 1280, 800);
    for (let i = 0; i < 9; i += 2) { c.save(); c.translate(i * 160 - 100, 0); c.transform(1, 0, -0.25, 1, 100, 0); c.fillStyle = '#92b862'; c.fillRect(0, 0, 160, 800); c.restore(); }
    for (let i = 0; i < 420; i++) { const x = rnd(1280), y = rnd(800); L(c, `M${x} ${y}l-3 -7M${x + 3} ${y}l2 -9M${x + 6} ${y}l5 -6`, 2, C.grassDark); }
    for (let i = 0; i < 46; i++) { const x = rnd(1280), y = rnd(800), q = [C.cream, C.mustard, '#f3a7b4'][i % 3]; for (let k = 0; k < 5; k++) O(c, x + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 3, 3, q, 0); O(c, x, y, 2, 2, '#b9693f', 0); }
  }, 0);
}

function pitTex(scene, w, h) {
  tex(scene, 'pit', w + 60, h + 40, (c) => {
    seed = 77;
    const wob = (r, j) => { const p = new Path2D(), n = 60, W = w / 2 + r, H = h / 2 + r; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = Math.pow(Math.pow(Math.abs(ca), 9) + Math.pow(Math.abs(sa), 9), -1 / 9); const x = ca * k * (W + (i % n ? rnd(j, -j) : 0)), y = sa * k * (H + (i % n ? rnd(j, -j) : 0)); i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p; };
    S(c, wob(16, 5), '#a9774f', 0); S(c, wob(8, 3), C.soilDark, 4);
    const p = wob(-4, 2); c.save(); c.translate(0, 8); S(c, p, C.soil, 0); c.restore();
    c.save(); c.clip(p);
    for (let i = 0; i < 150; i++) O(c, rnd(w / 2, -w / 2), rnd(h / 2, -h / 2), rnd(10, 2), rnd(6, 2), i % 3 ? '#7a4e3a' : '#5e3a2c', 0, '', rnd(3));
    for (let i = 0; i < 14; i++) O(c, rnd(w / 2, -w / 2), rnd(h / 2, -h / 2), rnd(9, 5), rnd(7, 4), '#a18a78', 2, C.soilDark, rnd(3));
    c.fillStyle = 'rgba(45,20,20,.35)'; c.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, 24); c.restore();
    for (let i = 0; i < 90; i++) { const s = i % 4, t = rnd(1); const x = s < 2 ? (s ? 1 : -1) * (w / 2 + 13) : (t - 0.5) * (w + 20), y = s < 2 ? (t - 0.5) * (h + 20) : (s === 2 ? 1 : -1) * (h / 2 + 11); L(c, `M${x} ${y}l${rnd(4, -8)} -9`, 3, C.grassDark); }
  }, 0);
}

export function coverCanvas(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); seed = 99; c.lineCap = 'round';
  c.fillStyle = '#c08a58'; c.beginPath(); c.roundRect(0, 0, w, h, 26); c.fill();
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 5; i++) { c.fillStyle = ['#b67e4d', '#cb9763', '#b67e4d', '#c89260', '#ad7546'][i]; c.beginPath(); c.moveTo(0, i * h / 5 + 20); for (let x = 0; x <= w; x += 30) c.lineTo(x, i * h / 5 + 20 + Math.sin(x / 60 + i * 2) * 14); c.lineTo(w, h); c.lineTo(0, h); c.fill(); }
  for (let i = 0; i < 340; i++) { c.fillStyle = i % 3 ? 'rgba(110,62,34,.35)' : 'rgba(255,230,180,.4)'; c.beginPath(); c.ellipse(rnd(w), rnd(h), rnd(8, 1.5), rnd(5, 1.5), rnd(3), 0, 7); c.fill(); }
  for (let i = 0; i < 12; i++) O(c, rnd(w), rnd(h), rnd(14, 6), rnd(10, 5), '#9b8f82', 2, '#6d4433', rnd(3));
  c.globalCompositeOperation = 'source-over';
  return cv;
}

function epochTex(scene, name) {
  tex(scene, 'ep_' + name, 1280, 800, (c) => {
    c.translate(-640, -400); seed = 11 + name.length * 7;
    const fill = (q) => { c.fillStyle = q; c.fillRect(0, 0, 1280, 800); };
    const car = (x, y, q, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); B(c, -34, -62, 68, 124, 20, q, 4); B(c, -26, -30, 52, 24, 6, '#bfe0ea', 3); B(c, -24, 26, 48, 16, 6, '#bfe0ea', 3); c.restore(); };
    if (name === 'carpark') { fill('#6d6f76'); for (let i = 0; i < 300; i++) O(c, rnd(1280), rnd(800), 2, 2, '#82848b', 0); for (const y of [0, 520]) { for (let x = 40; x < 1280; x += 120) L(c, `M${x} ${y ? y : -10}V${y ? 820 : 270}`, 7, '#efe9d6'); } for (const [x, y, q] of [[100, 130, C.coral], [340, 120, C.teal], [580, 140, C.mustard], [940, 128, '#6f9bd6'], [220, 670, '#9a6fd0'], [700, 660, C.cream], [1060, 672, C.coral]]) car(x, y, q, rnd(0.08, -0.08)); S(c, 'M560 380 h110 v-26 l60 46 l-60 46 v-26 h-110Z', '#efe9d6', 0); }
    else if (name === 'carpark2') { fill('#4c5670'); for (let x = -40; x < 1300; x += 150) { L(c, `M${x} -10L${x + 60} 290M${x} 820L${x + 60} 520`, 6, '#8ff0dd'); } for (const [x, y, q] of [[130, 140, '#5fc0b5'], [440, 150, C.coral], [900, 130, C.mustard], [260, 660, '#f4a7c0'], [760, 670, C.cream], [1080, 660, '#9a6fd0']]) { c.save(); c.translate(x, y); for (let k = 0; k < 6; k++) { const s = k < 3 ? -1 : 1, yy = -40 + (k % 3) * 40; L(c, `M${s * 40} ${yy}l${s * 24} -12l${s * 6} 22`, 7); } O(c, 0, 0, 50, 72, q, 4); O(c, 0, -14, 26, 30, '#d8fff6', 3); c.restore(); } S(c, 'M560 380 h110 v-26 l60 46 l-60 46 v-26 h-110Z', '#8ff0dd', 0); }
    else if (name === 'sea') { fill('#2f86a6'); for (let i = 0; i < 120; i++) { const x = rnd(1280), y = rnd(800); L(c, `M${x} ${y}q14 -12 28 0q14 12 28 0`, 4, i % 2 ? '#5fb1c9' : '#256f8c'); } S(c, 'M420 420 Q440 300 640 310 Q800 320 850 400 Q900 380 930 330 Q960 370 940 420 Q960 470 930 500 Q890 470 850 450 Q760 540 600 530 Q440 520 420 420Z', '#26465f', 4); O(c, 520, 400, 8, 8, '#fff', 0); L(c, 'M430 450 Q500 480 560 462', 4, '#bfe0ea'); L(c, 'M600 300 q-20 -50 -50 -40 M606 300 q14 -56 46 -40', 7, '#e6f5ef'); }
    else if (name === 'forest') { fill('#4b7a48'); for (let i = 0; i < 110; i++) { const x = rnd(1320, -20), y = rnd(820, -20), r = rnd(64, 34); O(c, x + 8, y + 12, r, r, 'rgba(20,50,30,.35)', 0); O(c, x, y, r, r, ['#5e9350', '#3d6b41', '#75a857', '#548a5c'][i % 4], 3.5); O(c, x - r * 0.25, y - r * 0.25, r * 0.45, r * 0.4, 'rgba(255,255,200,.22)', 0); } for (const [x, y] of [[300, 260], [900, 520], [1040, 180]]) { O(c, x, y, 7, 9, '#fff6c9', 0); O(c, x + 26, y, 7, 9, '#fff6c9', 0); } }
    else if (name === 'ice') { fill('#d7ecf4'); for (let i = 0; i < 18; i++) { let x = rnd(1280), y = rnd(800), d = `M${x} ${y}`; for (let k = 0; k < 5; k++) d += `l${rnd(90, -90)} ${rnd(90, -90)}`; L(c, d, 4, '#9cc7d8'); } for (const [x, y] of [[360, 300], [420, 330], [900, 480], [860, 200], [960, 510]]) { O(c, x, y, 20, 28, C.ink, 0); O(c, x, y + 5, 12, 19, '#fff', 0); S(c, `M${x - 5} ${y - 14}h10l-5 9Z`, C.mustard, 0); } }
    else if (name === 'desert') { fill('#e9c98e'); for (let y = 30; y < 820; y += 46) L(c, `M-10 ${y} Q160 ${y - 34} 330 ${y} T660 ${y} T990 ${y} T1300 ${y}`, 5, '#d5ab6b'); for (const [x, y] of [[250, 240], [1010, 560], [880, 170]]) { L(c, `M${x} ${y + 60}V${y - 50}M${x} ${y + 16}h-34v-34M${x} ${y}h34v-38`, 26); L(c, `M${x} ${y + 60}V${y - 50}M${x} ${y + 16}h-34v-34M${x} ${y}h34v-38`, 18, '#5e9350'); } }
    else if (name === 'town') { fill('#b9b3a4'); L(c, 'M-10 400H1290M640 -10V810', 90, '#6d6f76'); L(c, 'M-10 400H1290', 5, '#efe9d6'); for (const x of [60, 230, 400, 760, 930, 1100]) for (const y of [50, 210, 480, 640]) { B(c, x, y, 130, 110, 6, [C.coral, '#e6c48c', '#8fb0a8', '#c98a6a'][Math.floor(rnd(4))], 4); L(c, `M${x} ${y + 55}H${x + 130}`, 3); B(c, x + 90, y + 14, 20, 20, 3, '#6b4330', 2.5); } }
    else { fill(C.grass); for (let i = 0; i < 500; i++) { const x = rnd(1280), y = rnd(800); L(c, `M${x} ${y}l-4 -10M${x + 4} ${y}l3 -12`, 2.5, C.grassDark); } for (let i = 0; i < 130; i++) { const x = rnd(1280), y = rnd(800), q = [C.cream, C.mustard, C.coral, '#f3a7b4'][i % 4]; for (let k = 0; k < 5; k++) O(c, x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 5.5, 5.5, q, 0); O(c, x, y, 4, 4, '#b9693f', 0); } }
  }, 0);
}

function digTex(scene) {
  tex(scene, 'digsite', 1280, 800, (c) => {
    c.translate(-640, -400); seed = 5; c.fillStyle = C.sand; c.fillRect(0, 0, 1280, 800);
    for (let i = 0; i < 400; i++) O(c, rnd(1280), rnd(800), rnd(6, 1), rnd(4, 1), i % 2 ? C.sandDark : '#f2d8a6', 0, '', rnd(3));
    for (let y = 60; y < 800; y += 120) L(c, `M0 ${y} Q300 ${y - 26} 640 ${y} T1280 ${y - 6}`, 3, 'rgba(180,130,75,.4)');
    // string grid
    for (const x of [332, 908]) L(c, `M${x} 14V790`, 3, C.cream); for (const y of [22, 788]) L(c, `M322 ${y}H918`, 3, C.cream);
    for (const [x, y] of [[332, 22], [908, 22], [332, 788], [908, 788]]) O(c, x, y, 7, 7, C.coral, 3);
  }, 0);
}

function people(scene) {
  tex(scene, 'prof', 210, 300, (c) => {
    S(c, 'M-86 150 Q-90 10 -40 -6 L40 -6 Q90 10 86 150Z', '#23756f', 3.5); S(c, 'M-20 -8 L0 60 L20 -8Z', C.cream); S(c, 'M-26 -8 L-8 70 L-40 40Z', '#2f8f87'); S(c, 'M26 -8 L8 70 L40 40Z', '#2f8f87'); for (const y of [84, 110, 136]) O(c, 0, y, 5, 5, C.mustard, 2.5);
    S(c, 'M-44 -20 Q-86 -44 -70 -78 Q-90 -110 -48 -116 L48 -116 Q90 -110 70 -78 Q86 -44 44 -20Z', '#efeae0'); O(c, 0, -56, 44, 48, '#c98a6a');
    O(c, -20, -62, 19, 19, '#d8fff6', 4.5); O(c, 20, -62, 19, 19, '#d8fff6', 4.5); O(c, -18, -60, 6, 6, C.ink, 0); O(c, 22, -60, 6, 6, C.ink, 0); L(c, 'M-39 -64L-46 -68M39 -64L46 -68', 5); S(c, 'M-4 -48 Q0 -30 12 -36 Q14 -46 4 -52Z', '#b87656', 2.5); L(c, 'M-16 -24 Q2 -14 22 -28', 4);
    S(c, 'M-54 -98 Q0 -122 54 -98 L46 -88 Q0 -106 -46 -88Z', C.coral); S(c, 'M-36 -102 Q-34 -146 0 -146 Q34 -146 36 -102 Q0 -114 -36 -102Z', C.coral); O(c, 0, -122, 9, 9, C.mustard, 3);
  });
  tex(scene, 'pim', 150, 220, (c) => {
    S(c, 'M-56 110 Q-58 20 -26 12 L26 12 Q58 20 56 110Z', C.mustard, 3.5); L(c, 'M0 14V110M-30 50h18M12 50h18', 3); B(c, -48, 60, 34, 44, 3, C.cream); L(c, 'M-42 72h22M-42 82h22M-42 92h12', 2.5); L(c, 'M-16 62L-6 44', 4, C.coral);
    O(c, 0, -26, 38, 38, '#8c5a44'); O(c, -14, -26, 6, 8, C.ink, 0); O(c, 14, -26, 6, 8, C.ink, 0); O(c, -12, -29, 2.2, 2.2, '#fff', 0); O(c, 16, -29, 2.2, 2.2, '#fff', 0); L(c, 'M-7 -6 Q0 -1 7 -6', 3.5); L(c, 'M-22 -42l12 -5M22 -42l-12 -5', 3.5);
    S(c, 'M-44 -40 Q-44 -86 0 -86 Q44 -86 44 -40 Q0 -56 -44 -40Z', '#f27a2a'); B(c, -12, -78, 24, 18, 5, '#fff6c9'); L(c, 'M-52 -38 Q0 -58 52 -38', 6);
  });
  tex(scene, 'visitor1', 70, 120, (c) => { S(c, 'M-32 60 Q-34 -4 0 -6 Q34 -4 32 60Z', '#3b2333', 0); O(c, 0, -30, 21, 23, '#3b2333', 0); O(c, 0, -54, 9, 8, '#3b2333', 0); });
  tex(scene, 'visitor2', 80, 110, (c) => { S(c, 'M-34 56 Q-34 0 0 -2 Q34 0 34 56Z', '#4a2b3e', 0); O(c, 0, -22, 22, 21, '#4a2b3e', 0); L(c, 'M-10 -38L-20 -54M10 -38L20 -54', 4, '#4a2b3e'); O(c, -20, -54, 4, 4, '#4a2b3e', 0); O(c, 20, -54, 4, 4, '#4a2b3e', 0); });
  tex(scene, 'visitor3', 50, 80, (c) => { S(c, 'M-20 40 Q-22 0 0 -2 Q22 0 20 40Z', '#3b2333', 0); O(c, 0, -16, 17, 17, '#3b2333', 0); S(c, 'M-15 -24 L0 -40 L15 -24Z', '#3b2333', 0); });
}

function bits(scene) {
  tex(scene, 'stain', 90, 60, (c) => { c.globalAlpha = 0.65; S(c, 'M-38 4 Q-42 -18 -16 -20 Q0 -32 20 -20 Q44 -18 38 4 Q42 22 14 22 Q-4 32 -20 20 Q-38 20 -38 4Z', '#3f241d', 0); O(c, 40, -20, 5, 4, '#3f241d', 0); O(c, -38, 22, 6, 4, '#3f241d', 0); });
  tex(scene, 'stainrect', 90, 90, (c) => { c.globalAlpha = 0.6; S(c, 'M-34 -42 Q0 -45 36 -41 Q39 0 35 41 Q0 45 -36 42 Q-38 0 -34 -42Z', '#3f241d', 0); });
  tex(scene, 'clod', 90, 80, (c) => { S(c, 'M-36 6 Q-42 -20 -14 -28 Q14 -40 30 -20 Q46 0 30 20 Q8 38 -16 28 Q-36 26 -36 6Z', C.soil, 0); O(c, -8, -10, 14, 8, C.soilLight, 0); O(c, 14, 10, 6, 5, C.soilDark, 0); });
  tex(scene, 'fleck', 14, 14, (c) => O(c, 0, 0, 5, 5, '#fff', 0), 1);
  tex(scene, 'conf', 14, 10, (c) => { c.fillStyle = '#fff'; c.fillRect(-6, -4, 12, 8); }, 1);
  tex(scene, 'brush', 60, 110, (c) => { B(c, -7, -52, 14, 62, 6, '#c98f52'); B(c, -17, 6, 34, 14, 3, '#b9cacc'); S(c, 'M-17 20 L17 20 Q20 40 12 50 Q0 44 -12 50 Q-20 40 -17 20Z', '#f1dcae'); L(c, 'M-6 24V44M4 24V45', 2, '#b98d4e'); });
  tex(scene, 'flag', 44, 58, (c) => { L(c, 'M-14 28V-26', 5); S(c, 'M-14 -26 H20 V2 H-14Z', C.coral); });
  tex(scene, 'spade', 70, 200, (c) => { B(c, -5, -80, 10, 120, 4, '#c98f52'); B(c, -20, -94, 40, 14, 6, '#c98f52'); S(c, 'M-26 34 L26 34 L24 76 Q0 104 -24 76Z', '#b9cacc'); L(c, 'M0 42V78', 3, '#8fa3a8'); });
  tex(scene, 'turn', 40, 40, (c) => { O(c, 0, 0, 17, 17, C.cream); L(c, 'M8 -4 A9 9 0 1 0 7 6', 3.5); S(c, 'M3 -7 L12 -8 L10 1Z', C.ink, 1); });
  tex(scene, 'dashring', 200, 200, (c) => { c.setLineDash([12, 11]); O(c, 0, 0, 92, 92, null, 6, C.cream); });
  tex(scene, 'stone', 130, 170, (c) => { S(c, 'M-54 80 V-30 Q-54 -78 0 -78 Q54 -78 54 -30 V80Z', '#cbc3b4', 4); S(c, 'M54 80 V-30 Q54 -60 34 -70 Q42 -50 40 -26 V80Z', '#a79e90', 0); L(c, 'M-40 60V-26Q-40 -62 -8 -66', 3, '#e4ddcf'); S(c, 'M-54 80 V-30 Q-54 -78 0 -78 Q54 -78 54 -30 V80Z', null, 4); for (const x of [-50, -34, 30, 48]) L(c, `M${x} 84l-4 -14M${x + 5} 84l4 -12`, 4, C.grassDark); });
  tex(scene, 'silhouette', 170, 470, (c) => { c.setLineDash([10, 9]); const d = 'M0 -232 Q44 -232 44 -186 Q42 -146 22 -138 Q70 -128 74 -90 L78 40 Q70 52 60 40 L52 -40 L48 70 L46 226 L10 226 L0 90 L-10 226 L-46 226 L-48 70 L-52 -40 L-60 40 Q-70 52 -78 40 L-74 -90 Q-70 -128 -22 -138 Q-42 -146 -44 -186 Q-44 -232 0 -232Z'; S(c, d, 'rgba(255,253,244,.4)', 4, '#a5683a'); });
}

function titleBg(scene) {
  tex(scene, 'titlebg', 1280, 800, (c) => {
    c.translate(-640, -400); seed = 21;
    const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#f6b26b'); g.addColorStop(0.55, '#fbe3b0'); g.addColorStop(1, '#fbe3b0'); c.fillStyle = g; c.fillRect(0, 0, 1280, 800);
    O(c, 960, 300, 90, 90, '#fff2cf', 0); for (const [x, y, s] of [[180, 120, 1], [1080, 110, 1.2], [700, 70, 0.7]]) { O(c, x, y, 70 * s, 16 * s, '#fdeccb', 0); O(c, x + 30 * s, y - 12 * s, 40 * s, 16 * s, '#fdeccb', 0); }
    S(c, 'M0 470 Q240 400 520 450 T1280 420 V800 H0Z', '#b9c77a', 0);
    for (const [x, y, s] of [[90, 452, 1], [150, 446, 0.8], [1180, 430, 1.1], [1110, 434, 0.8]]) { L(c, `M${x} ${y + 10}V${y - 40 * s}`, 7, '#7a4e3a'); O(c, x, y - 70 * s, 30 * s, 46 * s, '#6f9748', 3.5); }
    S(c, 'M0 560 Q320 470 700 520 T1280 500 V800 H0Z', C.grass, 0); S(c, 'M0 700 Q400 640 800 680 T1280 660 V800 H0Z', '#77a04b', 0);
    for (let i = 0; i < 260; i++) { const x = rnd(1280), y = 560 + rnd(240); L(c, `M${x} ${y}l-3 -8M${x + 3} ${y}l3 -10`, 2.2, C.grassDark); }
    for (let i = 0; i < 40; i++) { const x = rnd(1280), y = 580 + rnd(210), q = [C.cream, C.mustard, '#f3a7b4'][i % 3]; for (let k = 0; k < 5; k++) O(c, x + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 3, 3, q, 0); }
  }, 0);
}

function museumBg(scene) {
  tex(scene, 'museum', 1280, 800, (c) => {
    c.translate(-640, -400); c.fillStyle = C.wall; c.fillRect(0, 0, 1280, 800);
    for (let y = 0; y < 640; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < 1300; x += 64) S(c, `M${x} ${y + 14} Q${x + 12} ${y + 32} ${x} ${y + 50} Q${x - 12} ${y + 32} ${x} ${y + 14}Z`, '#97374a', 0);
    c.fillStyle = '#5b1b28'; c.fillRect(0, 628, 1280, 16); c.fillStyle = '#c98f52'; c.fillRect(0, 644, 1280, 160); for (let i = 0; i < 14; i++) L(c, `M${640 + (i - 6.5) * 90} 644L${640 + (i - 6.5) * 220} 800`, 3, '#a9713c'); L(c, 'M0 690H1280M0 744H1280', 2, '#b67f47');
  }, 0);
}

export function makeArt(scene) {
  for (const k in DRAW) tex(scene, 'i_' + k, ITEMS[k].w, ITEMS[k].h, DRAW[k]);
  boneParts(scene); bits(scene); people(scene); digTex(scene); titleBg(scene); museumBg(scene); grassTex(scene, 'grass');
  pitTex(scene, 540, 716);
}
const made = new Set();
export function needGhost(scene, client) {
  for (const m of ['calm', 'happy', 'sad', 'talk']) { const k = `g_${client.id}_${m}`; if (!made.has(k)) { made.add(k); tex(scene, k, 170, 290, (c) => drawGhost(c, client.look, m, client.look.tint)); } }
}
export function needTheme(scene, name) { if (!made.has(name)) { made.add(name); fleshParts(scene, name); mural(scene, name, 540, 716); } }
export function needEpoch(scene, name) { if (!made.has('ep' + name)) { made.add('ep' + name); epochTex(scene, name); } }
export const ARTHUR = { hair: 'bald', tache: true, tint: 0xf4ead2, glasses: false, tie: false };

// Every picture in the game is drawn here with a 2D canvas and handed to Phaser as a texture.
import { R, D, TAU, height } from './planet.js';

const INK = '#1b2140';
const S = 5;
export const ORIGIN = {}; // key -> { w, h, ox, oy, scale }

const pot = (v) => Math.pow(2, Math.ceil(Math.log2(v)));

function tex(scene, key, w, h, draw, s = S) {
  const W = pot(w * s), H = pot(h * s);
  const t = scene.textures.createCanvas(key, W, H);
  const c = t.getContext();
  c.lineJoin = c.lineCap = 'round';
  c.translate(W / 2, H - 4 * s);
  c.scale(s, s);
  draw(c);
  t.refresh();
  ORIGIN[key] = { w, h, ox: 0.5, oy: 1 - (4 * s) / H, scale: 1 / s };
}

function shape(c, fill, lw = 1.1, stroke = INK) {
  c.fillStyle = fill;
  c.fill();
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
}
const poly = (c, pts, fill, lw) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
  shape(c, fill, lw);
};
const rr = (c, x, y, w, h, r, fill, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); shape(c, fill, lw); };
const ell = (c, x, y, rx, ry, fill, lw, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); shape(c, fill, lw); };
const dot = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
const line = (c, pts, col, lw) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.strokeStyle = col; c.lineWidth = lw; c.stroke();
};
const curve = (c, x0, y0, x1, y1, x2, y2, col, lw) => {
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2);
  c.strokeStyle = col; c.lineWidth = lw; c.stroke();
};

function person(c, o) {
  const { coat, hair, skin = '#f0c8a0', hat, legs = '#3a3f63', y = 0 } = o;
  c.save(); c.translate(0, y);
  if (!o.noLegs) { line(c, [[-2, -4], [-2, 0]], legs, 2.4); line(c, [[2, -4], [2, 0]], legs, 2.4); }
  c.beginPath(); c.moveTo(-5.2, -3); c.quadraticCurveTo(-5, -13, 0, -13); c.quadraticCurveTo(5, -13, 5.2, -3); c.closePath(); shape(c, coat);
  if (o.arms) for (const [x, yy] of o.arms) line(c, [[Math.sign(x) * 3.6, -10], [x, yy]], coat, 2.4);
  if (o.scarf) line(c, [[-3, -12], [3, -12]], o.scarf, 2.2);
  if (o.backHair) o.backHair(c);
  ell(c, 0, -17, 4.6, 4.8, skin);
  if (hair) { c.beginPath(); c.arc(0, -17.6, 4.8, Math.PI * 0.98, TAU * 1.01); c.quadraticCurveTo(0, -19.5, -4.8, -17.4); shape(c, hair, 0.9); }
  dot(c, -1.6, -16.6, 0.65, INK); dot(c, 1.6, -16.6, 0.65, INK);
  if (o.beard) { c.beginPath(); c.moveTo(-4.4, -16); c.quadraticCurveTo(-4, -8, 0, -8); c.quadraticCurveTo(4, -8, 4.4, -16); c.quadraticCurveTo(0, -13.5, -4.4, -16); shape(c, o.beard, 0.9); }
  else curve(c, -1.3, -14.6, 0, -13.8, 1.3, -14.6, INK, 0.7);
  if (hat) hat(c);
  if (o.extra) o.extra(c);
  c.restore();
}

const cap = (col, brim) => (c) => { c.beginPath(); c.arc(0, -19.4, 4.8, Math.PI, TAU); c.closePath(); shape(c, col); rr(c, -5.4, -20, 11.6, 1.9, 0.9, brim || col); };

function house(c, w, h, wall, roof, o = {}) {
  rr(c, -w / 2, -h, w, h + 3, 0.5, wall);
  if (o.chimney !== false) rr(c, w * 0.18, -h - 11, 4, 9, 0.4, '#8c5a50');
  poly(c, [[-w / 2 - 2.5, -h + 0.5], [0, -h - (o.peak || 10)], [w / 2 + 2.5, -h + 0.5]], roof);
  rr(c, -2.4, -7.5, 4.8, 8, 1, o.door || '#6b4238');
  dot(c, 1.2, -3.4, 0.5, '#f0b541');
  (o.win || [[-w / 2 + 2.5, -h + 3]]).forEach(([x, y]) => rr(c, x, y, 4, 4, 0.4, '#2a3460', 0.8));
}
function glowWin(c, wins) {
  wins.forEach(([x, y]) => {
    const g = c.createRadialGradient(x + 2, y + 2, 1, x + 2, y + 2, 9);
    g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(x - 9, y - 9, 22, 22);
    c.fillStyle = '#ffd98a'; c.fillRect(x + 0.4, y + 0.4, 3.2, 3.2);
    line(c, [[x + 2, y + 0.4], [x + 2, y + 3.6]], '#a86b32', 0.5); line(c, [[x + 0.4, y + 2], [x + 3.6, y + 2]], '#a86b32', 0.5);
  });
}

function wolfish(c) {
  // Gerald, afterwards
  line(c, [[-2.4, -4], [-2.4, 0]], '#6b513d', 3); line(c, [[2.4, -4], [2.4, 0]], '#6b513d', 3);
  c.beginPath(); c.moveTo(-6.4, -3); c.quadraticCurveTo(-7, -14, 0, -14); c.quadraticCurveTo(7, -14, 6.4, -3); c.closePath(); shape(c, '#8a6a4e');
  poly(c, [[-3, -13], [3, -13], [2, -5], [-2, -5]], '#e9dcc0', 0.6);
  poly(c, [[0, -12], [-2.6, -13.6], [-2.6, -10.4]], '#c4453f', 0.6); poly(c, [[0, -12], [2.6, -13.6], [2.6, -10.4]], '#c4453f', 0.6);
  poly(c, [[-5.5, -19], [-6.4, -26], [-1.6, -21.6]], '#8a6a4e'); poly(c, [[5.5, -19], [6.4, -26], [1.6, -21.6]], '#8a6a4e');
  c.beginPath();
  for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, r = i % 2 ? 5.4 : 6.9; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -17.6 + Math.sin(a) * r * 0.95); }
  c.closePath(); shape(c, '#8a6a4e');
  ell(c, 0, -15.4, 2.9, 2.3, '#e9dcc0', 0.6); dot(c, 0, -16.6, 1.1, INK);
  dot(c, -2.3, -19, 1.15, '#ffe07a'); dot(c, 2.3, -19, 1.15, '#ffe07a'); dot(c, -2.2, -19, 0.5, INK); dot(c, 2.2, -19, 0.5, INK);
}

const GERALD = { coat: '#5b7a6a', hair: '#6b513d', skin: '#eec39e', extra: (c) => { poly(c, [[0, -11.4], [-2.6, -13], [-2.6, -9.8]], '#c4453f', 0.6); poly(c, [[0, -11.4], [2.6, -13], [2.6, -9.8]], '#c4453f', 0.6); } };
const odileBody = (c) => person(c, { coat: '#a8567c', hair: '#23203a', skin: '#8f5f45', noLegs: true, backHair: (c) => ell(c, 0, -15.4, 6.2, 6.4, '#23203a') });
function row(c, crew) {
  crew.forEach((f, i) => { c.save(); c.translate(crew.length > 1 ? -6 + i * 12 : -1, -2); c.scale(0.85, 0.85); f(c); c.restore(); });
  line(c, [[3, -9], [13, 3]], '#e8d3b0', 1.5);
  c.beginPath(); c.moveTo(-14, -7); c.quadraticCurveTo(0, -3.5, 14, -7); c.quadraticCurveTo(11, 3, 5, 3); c.lineTo(-6, 3); c.quadraticCurveTo(-12, 2.4, -14, -7); shape(c, '#5f9a8c', 1.2);
}

const DRAW = {
  // ---- buildings
  house1: [30, 40, (c) => house(c, 20, 15, '#e8d3b0', '#c8604f', { win: [[-8, -12], [4, -12]] })],
  house2: [26, 46, (c) => house(c, 16, 21, '#b9cfd0', '#4c6f8f', { win: [[-6, -18], [2, -18], [-6.6, -9]] })],
  house3: [30, 38, (c) => house(c, 21, 13, '#eac58f', '#5f7f5c', { win: [[-8.5, -10.5], [4.5, -10.5]] })],
  church: [34, 58, (c) => {
    rr(c, -13, -14, 24, 17, 0.5, '#d9d2c0'); poly(c, [[-4, -13.5], [4, -22], [13, -13.5]], '#59607f');
    rr(c, -13, -28, 10, 31, 0.5, '#e6dfcc'); poly(c, [[-14.5, -27.5], [-8, -44], [-1.5, -27.5]], '#59607f');
    line(c, [[-8, -50], [-8, -44]], INK, 1); line(c, [[-10, -48], [-6, -48]], INK, 1);
    c.beginPath(); c.arc(-8, -21, 2.8, 0, TAU); shape(c, '#f7f0dc', 0.8); line(c, [[-8, -23], [-8, -21], [-6.6, -20.4]], INK, 0.6);
    rr(c, 1, -10, 3, 5.5, 1.5, '#2a3460', 0.7); rr(c, 6, -10, 3, 5.5, 1.5, '#2a3460', 0.7);
  }],
  cottage: [34, 40, (c) => {
    house(c, 22, 13, '#a98f86', '#6a4a63', { win: [[-9, -10.5], [5, -10.5]], door: '#3f6a62' });
    line(c, [[-14, 0], [-14, -7]], '#6b4238', 1.4); rr(c, -17.5, -11, 7, 4.4, 1, '#b98a58', 0.8);
    dot(c, -14, -8.3, 1, INK); dot(c, -15.6, -9.6, 0.6, INK); dot(c, -12.4, -9.6, 0.6, INK);
  }],
  dolhouse: [30, 40, (c) => {
    house(c, 18, 14, '#e6a79a', '#f0d9a6', { win: [[-7, -11.5]], door: '#4c6f8f' });
    ell(c, 11.5, -10, 2.8, 11, '#f0b541', 1); line(c, [[11.5, -20], [11.5, 0]], '#c8604f', 1);
  }],
  pub: [44, 42, (c) => {
    house(c, 30, 15, '#cbb08b', '#7a3f3c', { win: [[-12, -12], [6.5, -12], [-12, -6]], door: '#2f4f4a' });
    line(c, [[17, 0], [17, -20]], '#4a3a3a', 1.6); line(c, [[17, -19], [10, -19]], '#4a3a3a', 1.2);
  }],
  hermitage: [30, 40, (c) => {
    c.beginPath(); c.moveTo(-11, 3); c.lineTo(-11, -10); c.quadraticCurveTo(-10, -22, 0, -22); c.quadraticCurveTo(10, -22, 11, -10); c.lineTo(11, 3); c.closePath(); shape(c, '#9a9aa8');
    [[-7, -5], [-1, -17], [6, -11], [-6, -13], [7, -3]].forEach(([x, y]) => rr(c, x - 2, y - 1.2, 4.4, 2.6, 0.8, '#87879a', 0.4));
    rr(c, -2.6, -8.5, 5.2, 9, 2.6, '#5a4040'); rr(c, -9.6, -12, 4, 4, 2, '#2a3460', 0.7);
    line(c, [[8, -3], [8, -8]], '#6b4238', 1); rr(c, 4.6, -11, 8.4, 4, 0.5, '#e8d3b0', 0.7); line(c, [[6, -9], [11.4, -9]], INK, 0.7);
  }],
  barn: [40, 44, (c) => {
    poly(c, [[-15, 3], [-15, -13], [-10, -21], [0, -26], [10, -21], [15, -13], [15, 3]], '#b8493f');
    line(c, [[-16, -12.6], [-10.4, -21.6], [0, -27], [10.4, -21.6], [16, -12.6]], '#e8dcc4', 2);
    rr(c, -6, -11, 12, 13, 0.4, '#7f2f2c'); line(c, [[-6, -11], [6, 1]], '#e8dcc4', 1); line(c, [[6, -11], [-6, 1]], '#e8dcc4', 1);
    rr(c, -2.5, -19, 5, 4.6, 0.5, '#2a3460', 0.8);
  }],
  tree: [24, 34, (c) => {
    line(c, [[0, 2], [0, -12]], '#5c4040', 2.6);
    ell(c, -3.6, -14, 5.6, 5.4, '#4f8064'); ell(c, 4, -15, 5.2, 5.4, '#4f8064'); ell(c, 0, -20, 6, 5.8, '#5b9070');
  }],
  pine: [18, 34, (c) => {
    line(c, [[0, 2], [0, -6]], '#5c4040', 2.2);
    poly(c, [[-7, -5], [0, -18], [7, -5]], '#3f6f62'); poly(c, [[-5.4, -13], [0, -27], [5.4, -13]], '#4b7f6c');
  }],
  lamp: [14, 28, (c) => { line(c, [[0, 2], [0, -17]], '#3a3f63', 1.5); rr(c, -2.6, -22, 5.2, 5.6, 1, '#ffd98a'); }],
  jetty: [34, 14, (c) => {
    line(c, [[-10, 4], [-10, -3]], '#6b4238', 2); line(c, [[0, 4], [0, -3]], '#6b4238', 2); line(c, [[10, 4], [10, -3]], '#6b4238', 2);
    rr(c, -14, -4.6, 28, 2.8, 0.6, '#a5744f', 0.9);
  }],
  posts: [10, 24, (c) => { line(c, [[0, 2], [0, -13]], '#a5744f', 2); line(c, [[-2.4, -13], [2.4, -13]], '#f6ecd2', 1.8); }],
  tables: [40, 20, (c) => {
    for (const x of [-10, 10]) {
      line(c, [[x - 6, 0], [x - 6, -6]], '#6b4238', 1.3); line(c, [[x + 6, 0], [x + 6, -6]], '#6b4238', 1.3);
      rr(c, x - 8, -8, 16, 2.6, 0.4, '#e8d3b0', 0.8);
      for (let i = 0; i < 4; i++) rr(c, x - 6.4 + i * 3.6, -8 - 2.2 * ((i % 3) + 1), 2.8, 2.2 * ((i % 3) + 1), 0.6, i % 2 ? '#f7f0dc' : '#a9c6dd', 0.6);
    }
  }],
  // ---- people
  prewitt: [20, 32, (c) => person(c, {
    coat: '#4a4f7a', hair: '#cfcabb', skin: '#f3cdb0', scarf: '#c8604f',
    hat: (c) => { rr(c, -3.6, -28, 7.2, 7.4, 0.6, '#2b2f50'); rr(c, -6, -21.6, 12, 1.8, 0.9, '#2b2f50'); },
    extra: (c) => { rr(c, 3.4, -10, 5, 6.4, 0.5, '#f7f0dc', 0.7); line(c, [[4.6, -8], [7.2, -8]], INK, 0.5); line(c, [[4.6, -6.4], [7.2, -6.4]], INK, 0.5); },
  })],
  villager: [20, 28, (c) => person(c, { coat: '#c98f4a', hair: '#6b3f2f', skin: '#c58d66' })],
  hask: [20, 28, (c) => person(c, { coat: '#35568a', skin: '#e8b48e', beard: '#f1ead8', hat: cap('#f0b541', '#d99a2b') })],
  pim: [22, 28, (c) => person(c, {
    coat: '#c8493f', hair: '#2d2336', skin: '#a9734f', hat: cap('#c8493f', '#2b2f50'),
    extra: (c) => { line(c, [[-4, -12], [4, -6]], '#6b4238', 1.2); rr(c, 2, -8, 7, 6, 0.8, '#a5744f', 0.9); rr(c, 3, -10.4, 4, 3.4, 0.3, '#f7f0dc', 0.6); },
  })],
  ambrose: [20, 28, (c) => person(c, { coat: '#7c6a56', skin: '#e9c19f', beard: '#8d8b92', noLegs: false, hat: (c) => { c.beginPath(); c.arc(0, -17.4, 5.8, Math.PI * 0.9, TAU * 1.05); c.quadraticCurveTo(0, -21, -5.4, -15.6); shape(c, '#7c6a56'); } })],
  ivy: [20, 24, (c) => person(c, {
    coat: '#f0b541', hair: '#b0522f', skin: '#f5d0b0', y: 1,
    backHair: (c) => { ell(c, -6, -17, 2, 3, '#b0522f'); ell(c, 6, -17, 2, 3, '#b0522f'); },
    hat: (c) => poly(c, [[-4, -21], [-4, -25.6], [-2, -23.4], [0, -26.6], [2, -23.4], [4, -25.6], [4, -21]], '#f7e06a', 0.8),
  })],
  dabb: [22, 28, (c) => person(c, { coat: '#f1ead8', skin: '#e6ab86', beard: '#a8452f', hair: '#a8452f', extra: (c) => { rr(c, 4, -11, 4.6, 5.4, 0.8, '#f0b541', 0.8); rr(c, 3.8, -12.6, 5, 2.2, 1, '#fffaf0', 0.6); } })],
  gerald: [20, 28, (c) => person(c, GERALD)],
  wolf: [22, 32, wolfish],
  odile: [20, 28, (c) => person(c, { coat: '#a8567c', hair: '#23203a', skin: '#8f5f45', backHair: (c) => { ell(c, 0, -15.4, 6.2, 6.4, '#23203a'); }, extra: (c) => { line(c, [[5, -9], [8.6, -14]], '#a5744f', 1.4); rr(c, 7, -18.4, 4, 5, 1, '#e8d3b0', 0.7); } })],
  dolores: [22, 28, (c) => person(c, { coat: '#3aa39a', hair: '#f4f1ea', skin: '#f0c4a4', legs: '#f0c4a4', extra: (c) => { rr(c, -4.8, -18.6, 4, 3, 1.2, '#e8725c', 0.6); rr(c, 0.8, -18.6, 4, 3, 1.2, '#e8725c', 0.6); } })],
  nell: [22, 28, (c) => person(c, { coat: '#5a7fb0', hair: '#d6a24a', skin: '#f0bf9c', hat: (c) => { ell(c, 0, -20.4, 8, 1.8, '#e3c26e', 0.9); c.beginPath(); c.arc(0, -20.6, 4, Math.PI, TAU); shape(c, '#e3c26e', 0.9); } })],
  // ---- boats and beasts
  margaret: [44, 44, (c) => {
    line(c, [[2, -8], [2, -34]], '#6b4238', 1.6);
    poly(c, [[4, -32], [4, -12], [17, -13]], '#f1e3c4'); poly(c, [[0, -30], [0, -12], [-10, -12]], '#e8725c');
    poly(c, [[2, -34], [2, -38], [9, -36]], '#f0b541', 0.8);
    c.save(); c.translate(-11, -7); c.scale(0.72, 0.72); person(c, { coat: '#35568a', skin: '#e8b48e', beard: '#f1ead8', hat: cap('#f0b541', '#d99a2b'), noLegs: true }); c.restore();
    c.beginPath(); c.moveTo(-19, -10); c.lineTo(19, -10); c.quadraticCurveTo(16, 3, 8, 3); c.lineTo(-10, 3); c.quadraticCurveTo(-17, 2, -19, -10); shape(c, '#c8604f', 1.3);
    line(c, [[-17.8, -6.6], [17.6, -6.6]], '#f6ecd2', 1.4);
  }],
  rowboat: [36, 30, (c) => row(c, [odileBody])],
  rowboat_2: [36, 30, (c) => row(c, [odileBody, (c) => person(c, { ...GERALD, noLegs: true })])],
  rowboat_wolf: [36, 34, (c) => row(c, [odileBody, wolfish])],
  rowboat_e: [36, 16, (c) => {
    line(c, [[3, -8], [13, -3]], '#e8d3b0', 1.5);
    c.beginPath(); c.moveTo(-14, -7); c.quadraticCurveTo(0, -3.5, 14, -7); c.quadraticCurveTo(11, 3, 5, 3); c.lineTo(-6, 3); c.quadraticCurveTo(-12, 2.4, -14, -7); shape(c, '#5f9a8c', 1.2);
  }],
  surfer: [40, 36, (c) => {
    c.beginPath(); c.moveTo(-17, -1); c.quadraticCurveTo(0, 3.6, 18, -4); c.quadraticCurveTo(4, -2, -17, -1); shape(c, '#f0b541', 1.1);
    c.save(); c.translate(0, -1); person(c, { coat: '#3aa39a', hair: '#f4f1ea', skin: '#f0c4a4', legs: '#f0c4a4', arms: [[-10, -13], [10, -11]], extra: (c) => { rr(c, -4.8, -18.6, 4, 3, 1.2, '#e8725c', 0.6); rr(c, 0.8, -18.6, 4, 3, 1.2, '#e8725c', 0.6); } }); c.restore();
  }],
  duck: [18, 18, (c) => {
    c.beginPath(); c.moveTo(-7.5, -5.5); c.quadraticCurveTo(-7, 1.6, 0, 1.6); c.quadraticCurveTo(6.4, 1.4, 5.4, -4); c.quadraticCurveTo(0, -3, -7.5, -5.5); shape(c, '#f7cf4f', 1);
    ell(c, 3, -7, 3.5, 3.3, '#f7cf4f', 1); poly(c, [[6, -7.6], [10, -6.6], [6, -5.4]], '#e8725c', 0.7); dot(c, 3.8, -7.8, 0.7, INK);
  }],
  cow: [36, 30, (c) => {
    for (const x of [-7.5, -4, 4, 7]) line(c, [[x, -5], [x, 0]], '#f7f0e4', 2.4);
    curve(c, -10, -12, -15, -11, -13.5, -4, INK, 1.2);
    rr(c, -10.5, -15, 20, 11, 4.5, '#f7f0e4'); ell(c, -4, -11.4, 3.8, 2.8, '#4a3a44', 0); ell(c, 5, -8, 2.6, 2, '#4a3a44', 0); ell(c, 0, -4.4, 2, 1.4, '#eba9a3', 0.6);
    ell(c, 11, -16, 4.4, 4.8, '#f7f0e4'); ell(c, 12.6, -13.4, 3.4, 2.5, '#eba9a3', 0.8); dot(c, 11.8, -13.6, 0.5, INK); dot(c, 13.8, -13.6, 0.5, INK);
    dot(c, 10, -17.4, 0.8, INK); dot(c, 13, -17.4, 0.8, INK); line(c, [[8, -20], [7, -22.6]], '#d9c08a', 1.5); line(c, [[13.6, -20.4], [14.8, -22.8]], '#d9c08a', 1.5);
    ell(c, 6, -18.4, 2.2, 1.1, '#4a3a44', 0.6, 0.4);
  }],
  sheep: [22, 20, (c) => {
    for (const x of [-4, -1.6, 2, 4.4]) line(c, [[x, -4], [x, 0]], '#3b3344', 1.6);
    c.beginPath();
    for (let i = 0; i <= 10; i++) { const a = (i / 10) * TAU; const x = Math.cos(a) * 6.4, y = -7.4 + Math.sin(a) * 4.4; if (!i) c.moveTo(x, y); else { const m = a - TAU / 20; c.quadraticCurveTo(Math.cos(m) * 9, -7.4 + Math.sin(m) * 6.6, x, y); } }
    shape(c, '#f4eee0', 1); ell(c, 7.4, -8.4, 2.6, 3, '#3b3344', 0.8); dot(c, 7.8, -9, 0.6, '#fff');
  }],
  turtle: [16, 12, (c) => {
    ell(c, 5.4, -2.6, 2.2, 1.8, '#9fce84', 0.8); ell(c, -3.4, -0.8, 1.8, 1, '#9fce84', 0.7); ell(c, 2.8, -0.8, 1.8, 1, '#9fce84', 0.7);
    c.beginPath(); c.arc(0, -1.4, 4.6, Math.PI, TAU); c.closePath(); shape(c, '#4f9a7a', 0.9); dot(c, 6, -3, 0.5, INK); dot(c, -1.4, -3.6, 0.8, '#7cc49b'); dot(c, 1.6, -3.4, 0.8, '#7cc49b');
  }],
  nest: [16, 10, (c) => { ell(c, 0, -0.6, 6, 2.2, '#c9a878', 0.8); ell(c, -2, -1.8, 1.8, 1.5, '#f7f0dc', 0.6); ell(c, 1.8, -1.8, 1.8, 1.5, '#f7f0dc', 0.6); }],
  whale: [64, 40, (c) => {
    c.beginPath(); c.moveTo(24, -7); c.quadraticCurveTo(24, -20, 6, -20); c.quadraticCurveTo(-12, -19, -20, -8); c.quadraticCurveTo(-26, -9, -29, -16); c.quadraticCurveTo(-23, -14, -21.6, -13); c.quadraticCurveTo(-21, -17, -17.4, -19.6);
    c.quadraticCurveTo(-17, -12, -16, -9); c.quadraticCurveTo(-8, 3, 8, 3); c.quadraticCurveTo(23, 3, 24, -7); shape(c, '#5f86ad', 1.3);
    c.beginPath(); c.moveTo(23.4, -5); c.quadraticCurveTo(12, -2, -2, 0.6); c.quadraticCurveTo(4, 3, 9, 3); c.quadraticCurveTo(22, 2.6, 23.4, -5); shape(c, '#cfe0e4', 0.8);
    dot(c, 15, -8.6, 1.3, INK); dot(c, 15.4, -9, 0.4, '#fff'); curve(c, 23.4, -5.4, 19, -3.4, 16.4, -4.6, INK, 0.9); ell(c, 4, 0.4, 5, 2, '#5f86ad', 1, 0.5);
  }],
  bell: [24, 28, (c) => {
    line(c, [[-8, 2], [-8, -17]], '#6b5a4c', 2); line(c, [[8, 2], [8, -17]], '#6b5a4c', 2); line(c, [[-10, -17], [10, -17]], '#6b5a4c', 2.4);
    c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(-4, -6, -4, -10); c.quadraticCurveTo(-4, -15, 0, -15); c.quadraticCurveTo(4, -15, 4, -10); c.quadraticCurveTo(4, -6, 6, -3); c.closePath(); shape(c, '#d9a441'); dot(c, 0, -1.8, 1.5, '#8d6428');
    line(c, [[-9, 0], [-10, -4], [-8.6, -7]], '#5e9a78', 1.4);
  }],
  castle: [30, 24, (c) => {
    const s = '#e6c58c';
    rr(c, -9, -8, 18, 10, 0.5, s, 0.9);
    for (const x of [-10, 0, 10]) { const h = x ? 12 : 16; rr(c, x - 3, -h, 6, h + 2, 0.5, s, 0.9); for (const k of [-2.4, 0, 2.4]) rr(c, x + k - 0.8, -h - 1.8, 1.6, 2, 0.2, s, 0.6); }
    rr(c, -2, -5, 4, 6, 2, '#8a6a4e', 0.6); line(c, [[0, -17], [0, -22]], INK, 0.8); poly(c, [[0, -22], [5, -20.4], [0, -19]], '#e8725c', 0.6);
  }],
  mush: [30, 14, (c) => { c.beginPath(); c.moveTo(-12, 2); c.quadraticCurveTo(-8, -5, -3, -2.6); c.quadraticCurveTo(1, -7, 5, -2.4); c.quadraticCurveTo(10, -3, 12, 2); c.closePath(); shape(c, '#d6b27a', 0.9); line(c, [[6, -2], [9, -6]], INK, 0.8); }],
};

const WINDOWS = {
  house1: [[-8, -12], [4, -12]], house2: [[-6, -18], [2, -18], [-6.6, -9]], house3: [[-8.5, -10.5], [4.5, -10.5]],
  cottage: [[-9, -10.5], [5, -10.5]], dolhouse: [[-7, -11.5]], pub: [[-12, -12], [6.5, -12], [-12, -6]],
  hermitage: [[-9.6, -12]], church: [[0.6, -9.6], [5.6, -9.6]], lamp: [[-2, -21.4]],
};

export function makeArt(scene) {
  for (const [k, [w, h, f]] of Object.entries(DRAW)) tex(scene, k, w, h, f);
  for (const [k, wins] of Object.entries(WINDOWS)) {
    const [w, h] = DRAW[k];
    tex(scene, k + '_w', w, h, (c) => {
      glowWin(c, wins);
      if (k === 'pub') {
        const g = c.createRadialGradient(10, -14, 1, 10, -14, 14); g.addColorStop(0, 'rgba(255,90,120,.6)'); g.addColorStop(1, 'rgba(255,90,120,0)');
        c.fillStyle = g; c.fillRect(-6, -30, 32, 32);
        c.strokeStyle = '#ff7f95'; c.lineWidth = 1.1; c.strokeRect(5.4, -17.4, 9, 7);
        c.fillStyle = '#ffd0d6'; c.font = 'bold 5px "Averia Serif Libre", serif'; c.textAlign = 'center'; c.fillText('PUB', 10, -12.2);
      }
    });
  }
  scenery(scene);
  moon(scene);
  planet(scene);
}

function plain(scene, key, W, H, draw) {
  const t = scene.textures.createCanvas(key, W, H);
  draw(t.getContext(), W, H);
  t.refresh();
}

function scenery(scene) {
  plain(scene, 'soft', 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  });
  plain(scene, 'star', 32, 32, (c) => {
    c.fillStyle = '#fff'; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? 4 : 14; c.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); }
    c.fill();
  });
  plain(scene, 'dot', 32, 32, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 14, 0, TAU); c.fill(); });
  plain(scene, 'drop', 32, 32, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 9, 0, TAU); c.fill(); });
}

function moon(scene) {
  const Z = 256, r = 110;
  plain(scene, 'moon', Z, Z, (c) => {
    c.translate(128, 128);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#f8ecc6'; c.fill(); c.save(); c.clip();
    c.fillStyle = 'rgba(214,184,130,.35)'; c.beginPath(); c.arc(26, 30, r, 0, TAU); c.arc(0, 0, r + 30, 0, TAU, true); c.fill();
    [[-62, -58, 22], [58, -70, 14], [72, 34, 20], [-78, 26, 12], [12, 84, 24], [-34, 74, 9], [20, -86, 9]].forEach(([x, y, q]) => {
      c.fillStyle = '#e6d3a0'; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill();
      c.strokeStyle = '#d2ba82'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, q, 2.6, 5.4); c.stroke();
    });
    c.fillStyle = 'rgba(236,150,120,.4)'; c.beginPath(); c.ellipse(-52, 22, 16, 10, 0, 0, TAU); c.ellipse(52, 22, 16, 10, 0, 0, TAU); c.fill();
    c.restore(); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  });
  // how much of the job you have: a sliver on night one, full by the last
  for (let p = 0; p < 8; p++) {
    plain(scene, 'phase' + p, Z, Z, (c) => {
      if (p === 7) return;
      c.translate(128, 128); c.rotate(-0.35);
      const k = 1 - (p + 1) / 4; // 1 thin .. -1 full
      c.beginPath(); c.arc(0, 0, r - 2, Math.PI / 2, -Math.PI / 2); // left, dark side
      c.ellipse(0, 0, Math.abs(k) * (r - 2), r - 2, 0, -Math.PI / 2, Math.PI / 2, k < 0);
      c.fillStyle = 'rgba(38,50,104,.52)'; c.fill();
    });
  }
  plain(scene, 'eye', 64, 64, (c) => { c.fillStyle = '#1b2140'; c.beginPath(); c.ellipse(32, 32, 15, 21, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(26, 23, 6, 0, TAU); c.fill(); });
  plain(scene, 'blink', 64, 64, (c) => { c.strokeStyle = '#1b2140'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(32, 22, 16, 0.4, Math.PI - 0.4); c.stroke(); });
  const mouth = (k, f) => plain(scene, k, 128, 64, (c) => { c.lineCap = 'round'; c.strokeStyle = '#1b2140'; c.fillStyle = '#1b2140'; c.lineWidth = 6; f(c); });
  mouth('m_smile', (c) => { c.beginPath(); c.arc(64, 6, 34, 0.7, Math.PI - 0.7); c.stroke(); });
  mouth('m_flat', (c) => { c.beginPath(); c.moveTo(48, 32); c.lineTo(80, 32); c.stroke(); });
  mouth('m_oh', (c) => { c.beginPath(); c.ellipse(64, 32, 12, 16, 0, 0, TAU); c.fill(); });
  mouth('m_grin', (c) => { c.beginPath(); c.arc(64, 14, 30, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = '#e8725c'; c.beginPath(); c.ellipse(64, 38, 14, 7, 0, 0, TAU); c.fill(); });
}

function planet(scene) {
  const W = 2048, half = 266, s = W / (half * 2);
  plain(scene, 'planet', W, W, (c) => {
    c.translate(W / 2, W / 2); c.scale(s, s); c.lineJoin = 'round';
    const ring = (off, amp = 1) => {
      c.beginPath();
      for (let i = 0; i <= 720; i++) { const a = (i / 720) * TAU, r = R + height(a) * amp - off; c.lineTo(r * Math.sin(a), -r * Math.cos(a)); }
      c.closePath();
    };
    ring(0); c.fillStyle = '#c4a06f'; c.fill(); c.save(); c.clip();
    ring(6); c.fillStyle = '#7d5a52'; c.fill();
    ring(19, 0.75); c.fillStyle = '#694852'; c.fill();
    const wob = (r, k, col) => { c.beginPath(); for (let i = 0; i <= 360; i++) { const a = i * D, q = r + Math.sin(a * 5 + k) * 3 + Math.sin(a * 11 + k * 2) * 1.6; c.lineTo(q * Math.sin(a), -q * Math.cos(a)); } c.closePath(); c.fillStyle = col; c.fill(); };
    wob(156, 1, '#573c4d'); wob(126, 3, '#483348'); wob(96, 5, '#392b43');
    // pebbles
    let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 150; i++) { const a = rnd() * TAU, r = 100 + rnd() * 94; c.save(); c.rotate(a); c.translate(0, -r); c.fillStyle = rnd() > 0.5 ? 'rgba(255,225,190,.10)' : 'rgba(20,14,40,.16)'; c.beginPath(); c.ellipse(0, 0, 1 + rnd() * 3, 0.8 + rnd() * 1.6, rnd() * 3, 0, TAU); c.fill(); c.restore(); }
    // things under the ground
    const put = (deg, r, f, sc = 1) => { c.save(); c.rotate(deg * D); c.translate(0, -r); c.scale(sc, sc); f(); c.restore(); };
    const bone = '#d9c4a8';
    put(172, 168, () => { c.strokeStyle = bone; c.lineWidth = 2.6; c.beginPath(); for (let t = 0; t < 17; t += 0.2) { const q = 1 + t * 0.62; c.lineTo(Math.cos(t) * q, Math.sin(t) * q); } c.stroke(); });
    put(352, 170, () => { c.lineCap = 'round'; line(c, [[-16, 0], [16, 0]], bone, 2); for (let i = -3; i < 4; i++) line(c, [[i * 4.4, -6], [i * 4.4 + 1, 6]], bone, 1.6); ell(c, 21, 0, 6, 4.4, bone, 0); dot(c, 22, -1, 1.2, '#573c4d'); poly(c, [[-16, 0], [-23, -5], [-23, 5]], bone, 0); });
    put(302, 174, () => { // mole, in bed
      c.beginPath(); c.ellipse(0, -3, 21, 13, 0, 0, TAU); c.fillStyle = '#2b2036'; c.fill();
      rr(c, -13, 0, 26, 4, 1, '#8a5a44', 0.8); ell(c, -8, -3, 4.4, 3.8, '#54495f', 0.8); dot(c, -4.4, -2.6, 1.2, '#eba9a3'); rr(c, -5, -4, 18, 5, 2, '#6fa3a0', 0.8);
      c.fillStyle = '#f6ecd2'; c.font = 'bold 5px serif'; c.fillText('z', -3, -9); c.fillText('z', 1, -11);
    });
    put(95, 176, () => { rr(c, -9, -5, 18, 10, 1.5, '#8a5a44', 0.9); rr(c, -9, -8, 18, 5, 2.4, '#a5744f', 0.9); rr(c, -1.6, -5, 3.2, 4, 0.6, '#f0b541', 0.6); });
    put(214, 176, () => { ell(c, 0, 0, 7, 5.6, '#a9c6dd', 0.9); line(c, [[6, 0], [11, -4]], '#a9c6dd', 2); line(c, [[-3, -6], [3, -6]], '#a9c6dd', 2); });
    put(130, 156, () => { c.fillStyle = bone; for (const [x, y] of [[0, 0], [5, -5], [-4, -7], [1, -12]]) { c.beginPath(); c.ellipse(x, y, 1.6, 2.6, 0.3, 0, TAU); c.fill(); } });
    put(250, 158, () => { line(c, [[-10, 0], [8, 0]], bone, 3); for (const [x, y] of [[-11, -2], [-11, 2], [9, -2], [9, 2]]) dot(c, x, y, 2.4, bone); });
    c.restore();
    ring(0); c.strokeStyle = 'rgba(27,33,64,.85)'; c.lineWidth = 1.2; c.stroke();
  });
  ORIGIN.planet = { scale: 1 / s };
}

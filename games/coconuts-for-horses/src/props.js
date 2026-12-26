import { cut, line, ell, box, piece, tex, clamp, coconut } from './paper.js';
import { hit, hold, fx } from './audio.js';

// word: the letters painted on the film. n: the sound it makes when struck. hold: it sounds for as long as you work it.
export const PROPS = {
  coconuts: { name: 'COCONUTS', for: 'for horses', word: 'CLOP', color: '#ffd27a', made: 'coconuts', verb: 'clops', n: 'coconuts', up: 'clip' },
  celery: { name: 'CELERY', for: 'for bones', word: 'KRAK', color: '#b9e27c', made: 'celery', verb: 'snaps', n: 'celery' },
  cabbage: { name: 'CABBAGE', for: 'for punches', word: 'WHUMP', color: '#7fd6a0', made: 'cabbage', verb: 'thumps', n: 'cabbage' },
  door: { name: 'SMALL DOOR', for: 'for doors', word: 'CREEEAK', word2: 'SLAM', color: '#e8a36a', made: 'an old door', verb: 'creaks', hold: true, slam: true, how: 'hold, then let go' },
  ruler: { name: 'RULER', for: 'for knives', word: 'BOINGGG', color: '#ff9d6b', made: 'a school ruler', verb: 'goes boing', n: 'ruler' },
  duck: { name: 'RUBBER DUCK', for: 'for clean glass', word: 'SQUEAK', color: '#ffe14d', made: 'a rubber duck', verb: 'squeaks', n: 'duck' },
  cornstarch: { name: 'CORNSTARCH', for: 'for snow', word: 'CRUNCH', color: '#e9f3ff', made: 'cornstarch', verb: 'crunches', n: 'cornstarch' },
  wind: { name: 'WIND CRANK', for: 'for weather', word: 'WHOOOOSH', color: '#9fd4ff', made: 'a crank and some canvas', verb: 'howls', hold: true, how: 'hold and stir' },
  gloves: { name: 'GLOVES', for: 'for wings', word: 'FLAP', color: '#e3b4a0', made: 'a pair of gloves', verb: 'flaps', n: 'gloves' },
  horn: { name: 'MOTOR HORN', for: 'for geese', word: 'HOOONK', color: '#ffb84d', made: 'a motor horn', verb: 'honks', hold: true, how: 'hold to honk' },
  sheet: { name: 'SHEET METAL', for: 'for thunder', word: 'RRRUMBLE', color: '#c3cbe0', made: 'sheet metal', verb: 'rumbles', hold: true, how: 'hold and shake' },
  straw: { name: 'GRAVY & STRAW', for: 'for soup', word: 'BLUB BLUB', color: '#d9a066', made: 'gravy and a straw', verb: 'bubbles', hold: true, how: 'hold to blow' },
  plunger: { name: 'PLUNGER', for: 'for monsters', word: 'SPLORP', color: '#ff8f8f', made: 'a plunger', verb: 'squelches', n: 'plunger' },
  whistle: { name: 'SLIDE WHISTLE', for: 'for falling', word: 'FWEEEOOO', color: '#d8b4ff', made: 'a slide whistle', verb: 'whistles', hold: true, how: 'hold, drag up and down' },
};

const T = (s, k, w, h, d) => tex(s, 'pr-' + k, w, h, d);
// Each builder returns a function that poses the prop from {k: fresh hit 1..0, on: held, lv: how vigorously, p: pitch 0..1, a: running angle, n: count}
const ART = {
  coconuts(s, c) {
    const h = T(s, 'co', 124, 96, g => { coconut(g, 124, 96); });
    const a = piece(s, c, h, -50, 30, 62, 90), b = piece(s, c, h, 50, 30, 62, 90); a.setScale(a.k * .84); b.setScale(b.k * .84);
    return ({ k, n }) => { const L = n % 2 === 0; a.setPosition(-51 + (L ? k * 16 : 0), 40 - (L ? 0 : k * 26)).setRotation(-.06 + (L ? k * .2 : -k * .12)); b.setPosition(51 - (L ? 0 : k * 16), 40 - (L ? k * 26 : 0)).setRotation(.06 - (L ? -k * .12 : k * .2)); };
  },
  celery(s, c) {
    const st = T(s, 'ce', 44, 170, g => { cut(g, '#5f9a3e', 'M22 50 Q-2 40 6 12 Q16 24 20 4 Q30 20 38 10 Q44 40 22 50 Z'); cut(g, '#b8d98a', 'M10 40 Q22 34 34 40 L30 162 Q22 168 14 162 Z'); line(g, 'rgba(70,110,40,.5)', 2, 'M18 48 L18 158 M25 48 L25 158'); });
    const half = T(s, 'ch', 40, 84, g => { cut(g, '#b8d98a', 'M6 8 L12 2 L18 10 L25 3 L34 10 L30 78 L10 78 Z'); });
    const l = [-34, -12, 12, 34].map((x, i) => piece(s, c, st, x, 74, 22, 160).setRotation((i - 1.5) * .13)), h = [piece(s, c, half, 0, 0, 20, 40), piece(s, c, half, 0, 0, 20, 40)];
    return ({ k, n, x }) => { h.forEach((p, i) => { const d = i ? 1 : -1; p.setVisible(k > .02).setAlpha(Math.min(1, k * 2)).setPosition((x - .5) * 90 + d * (1 - k) * 74, -20 + (1 - k) * (1 - k) * 90 - (1 - k) * 60).setRotation(d * (.6 + (1 - k) * 3)); }); l.forEach((p, i) => { p.y = 74 + (i === n % 4 ? k * 50 : 0); p.setAlpha(i === n % 4 ? 1 - k : 1); }); };
  },
  cabbage(s, c) {
    const h = piece(s, c, T(s, 'cb', 160, 150, g => { cut(g, '#4f8a4c', 'M8 80 Q0 20 70 12 Q150 6 152 80 Q152 144 80 144 Q14 144 8 80 Z'); cut(g, '#79b566', 'M22 84 Q18 34 74 26 Q138 26 136 84 Q132 132 80 132 Q26 130 22 84 Z'); cut(g, '#a4d489', 'M44 92 Q36 48 82 42 Q122 46 116 92 Q108 118 80 118 Q50 118 44 92 Z'); line(g, 'rgba(240,255,220,.6)', 2.5, 'M80 128 Q76 80 84 46 M80 96 Q60 82 52 66 M80 96 Q100 82 110 66 M80 112 Q58 108 34 96 M80 112 Q104 108 126 96'); }), 0, 78, 80, 144);
    const lf = [0, 1, 2].map(() => piece(s, c, T(s, 'cl', 40, 30, g => cut(g, '#79b566', 'M2 16 Q18 -4 38 12 Q24 32 2 16 Z')), 0, 0, 20, 15));
    return ({ k }) => { h.setScale(h.k * (1 + k * .22), h.k * (1 - k * .3)); lf.forEach((p, i) => { const u = 1 - k; p.setVisible(k > .02).setPosition((i - 1) * (40 + u * 70), -40 - Math.sin(u * 3) * 50 + u * 30).setRotation(u * 6 * (i - .8)).setAlpha(k * 1.6); }); };
  },
  door(s, c) {
    piece(s, c, T(s, 'df', 140, 184, g => { cut(g, '#3b2a20', 'M2 180 L2 4 L138 4 L138 180 Z'); cut(g, '#181310', box(16, 18, 108, 162), { shadow: 0 }); }), 0, 82, 70, 180);
    const d = piece(s, c, T(s, 'dd', 112, 166, g => { cut(g, '#a8623a', box(2, 2, 106, 160)); for (const y of [14, 86]) for (const x of [12, 60]) cut(g, '#8b4d2b', box(x, y, 38, 60)); cut(g, '#e8c35a', ell(98, 84, 5)); }), -54, 82, 2, 162);
    return ({ k, on, lv, a }) => { const o = on ? .35 + .35 * Math.sin(a * .6) ** 2 + lv * .2 : 0; d.setScale(d.k * (1 - o), d.k); d.setPosition(-54 + k * Math.sin(k * 40) * 3, 82); };
  },
  ruler(s, c) {
    piece(s, c, T(s, 'rb', 110, 60, g => { cut(g, '#6d4630', box(2, 12, 100, 44)); cut(g, '#8d5d40', box(2, 6, 100, 14)); }), -46, 66, 55, 30); piece(s, c, T(s, 'rk', 54, 40, g => { cut(g, '#4c5a78', box(4, 6, 46, 30, 4)); line(g, '#d9c9a0', 2, 'M10 14 L44 14'); }), -56, 22, 27, 20);
    const r = piece(s, c, T(s, 'ru', 180, 26, g => { cut(g, '#e9c46a', box(2, 4, 174, 17)); for (let i = 0; i < 17; i++) line(g, '#6b4b1d', 1.6, `M${10 + i * 10} 5 L${10 + i * 10} ${i % 5 ? 11 : 15}`); }), -84, 42, 4, 12);
    return ({ k, ms }) => { r.rotation = Math.sin(ms * .12) * .3 * k * k; };
  },
  duck(s, c) {
    const d = piece(s, c, T(s, 'dk', 170, 156, g => { cut(g, '#f7cf3c', 'M8 84 Q30 98 62 86 Q56 60 66 38 Q82 4 118 14 Q146 28 138 62 Q164 96 144 126 Q92 156 40 134 Q6 116 8 84 Z'); cut(g, '#e2ad22', 'M54 104 Q84 84 112 100 Q104 128 74 126 Q56 122 54 104 Z'); cut(g, '#f0803c', 'M136 36 L166 46 L136 60 Z'); cut(g, '#1b1512', ell(118, 40, 6), { shadow: 0 }); cut(g, '#fff', ell(120, 38, 2), { shadow: 0 }); }), 0, 80, 84, 146);
    return ({ k }) => d.setScale(d.k * (1 + k * .16), d.k * (1 - k * .34));
  },
  cornstarch(s, c) {
    const b = piece(s, c, T(s, 'cs', 140, 160, g => { cut(g, '#dfe6ee', 'M16 30 L30 12 L112 12 L124 30 L132 152 L8 152 Z'); cut(g, '#3f6ea5', 'M12 62 L128 62 L130 116 L10 116 Z'); g.fillStyle = '#fff'; g.font = '22px Limelight'; g.textAlign = 'center'; g.fillText('CORN', 70, 86); g.fillText('STARCH', 70, 108); cut(g, '#c4ccd6', 'M30 12 L112 12 L108 26 L34 26 Z'); }), 0, 80, 70, 152);
    const pf = [0, 1, 2, 3, 4].map(() => piece(s, c, T(s, 'pf', 50, 40, g => cut(g, '#fff', 'M6 30 Q0 12 16 14 Q22 0 34 10 Q50 10 44 30 Q26 40 6 30 Z')), 0, 0, 25, 20));
    return ({ k }) => { b.setScale(b.k * (1 + k * .12), b.k * (1 - k * .2)); pf.forEach((p, i) => { const u = 1 - k; p.setVisible(k > .02).setPosition((i - 2) * (18 + u * 30), -40 - u * (50 + (i % 2) * 24)).setAlpha(k).setScale(p.k * (.5 + u)); }); };
  },
  wind(s, c) {
    piece(s, c, T(s, 'wb', 190, 90, g => { cut(g, '#6d4630', 'M20 86 L60 6 L74 6 L40 86 Z M170 86 L130 6 L116 6 L150 86 Z'); cut(g, '#8d5d40', box(10, 74, 170, 14)); }), 0, 84, 95, 88);
    const w = piece(s, c, T(s, 'ww', 150, 150, g => { cut(g, '#b98a5a', ell(75, 75, 70)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; line(g, '#5c3a20', 5, `M75 75 L${75 + Math.cos(a) * 66} ${75 + Math.sin(a) * 66}`); } cut(g, '#5c3a20', ell(75, 75, 13)); }), 0, 4, 75, 75);
    piece(s, c, T(s, 'wc', 160, 100, g => cut(g, '#d8d3c0', 'M4 96 L10 60 Q26 4 80 4 Q134 4 150 60 L156 96 L136 92 Q124 30 80 28 Q36 30 24 92 Z')), 0, 14, 80, 96); const cr = piece(s, c, T(s, 'wh', 30, 90, g => { cut(g, '#30343c', box(10, 6, 9, 70)); cut(g, '#c8402e', box(4, 62, 22, 24, 6)); }), 0, 4, 15, 10);
    return ({ a }) => { w.rotation = a; cr.rotation = a; };
  },
  gloves(s, c) {
    const t = T(s, 'gl', 100, 140, g => { cut(g, '#8e4a35', 'M28 136 L24 86 Q2 70 6 52 Q16 46 30 62 L22 18 Q28 8 36 18 L42 50 L44 8 Q52 0 58 10 L60 50 L68 14 Q78 8 82 18 L78 56 L88 34 Q98 32 98 44 Q92 84 78 98 L76 136 Z'); cut(g, '#6d3626', box(24, 118, 56, 18)); line(g, 'rgba(255,220,190,.35)', 2, 'M44 72 L46 96 M58 72 L58 96'); });
    const a = piece(s, c, t, -34, 78, 50, 130), b = piece(s, c, t, 34, 78, 50, 130); a.setFlipX(true);
    return ({ k }) => { const f = Math.sin(k * Math.PI * 3) * k; a.rotation = -.2 - f * .7; b.rotation = .2 + f * .7; a.y = b.y = 78 - k * 16; };
  },
  horn(s, c) {
    const h = piece(s, c, T(s, 'hn', 130, 90, g => { cut(g, '#e0a93a', 'M4 40 L70 34 Q100 26 118 4 Q130 44 118 86 Q100 62 70 54 L4 50 Z'); cut(g, '#b57f20', ell(118, 45, 8, 40)); }), -18, 20, 4, 45), b = piece(s, c, T(s, 'hb', 84, 84, g => { cut(g, '#26282e', 'M80 42 Q74 6 38 6 Q4 8 4 42 Q4 76 38 78 Q74 78 80 42 Z'); cut(g, '#4a4e58', ell(28, 28, 11, 7, -.6), { shadow: 0, edge: 0 }); }), -14, 20, 80, 42);
    return ({ on, ms }) => { b.setScale(b.k * (on ? 1.06 : 1), b.k * (on ? .62 : 1)); h.y = 20 + (on ? Math.sin(ms * .09) * 2 : 0); h.setScale(h.k * (on ? 1.06 : 1)); };
  },
  sheet(s, c) {
    piece(s, c, T(s, 'sb', 190, 22, g => { cut(g, '#6d4630', box(4, 6, 180, 12)); }), 0, -88, 95, 11);
    const m = [0, 1, 2, 3].map(i => piece(s, c, T(s, 'sm' + i, 156, 46, g => { cut(g, ['#a9b4c4', '#97a3b5', '#aab5c6', '#8d99ac'][i], box(0, 0, 156, 46, 0), { shadow: i === 3 ? .4 : 0, edge: .12 }); line(g, 'rgba(255,255,255,.5)', 3, `M${20 + i * 9} 4 L${8 + i * 9} 42`); line(g, 'rgba(255,255,255,.3)', 7, `M${104 + i * 5} 2 L${94 + i * 5} 44`); if (i === 0) { cut(g, '#30343c', ell(14, 9, 4)); cut(g, '#30343c', ell(142, 9, 4)); } }), 0, -80 + i * 36, 78, 0));
    return ({ on, lv, ms }) => m.forEach((p, i) => { const q = on ? .25 + lv : lv; p.x = Math.sin(ms * .035 - i * 1.1) * q * i * 6; p.setScale(p.k * (1 + Math.sin(ms * .05 - i) * q * .05), p.k); p.rotation = Math.sin(ms * .035 - i * 1.1 + .8) * q * .06; });
  },
  straw(s, c) {
    const st = piece(s, c, T(s, 'st', 22, 140, g => { cut(g, '#f3ecdc', box(5, 4, 11, 130)); for (let y = 8; y < 128; y += 20) cut(g, '#d6453a', `M5 ${y + 8} L16 ${y} L16 ${y + 9} L5 ${y + 17} Z`, { shadow: 0 }); }), 26, 30, 11, 130); st.rotation = .28;
    const bb = [0, 1, 2, 3, 4].map(() => piece(s, c, T(s, 'sbu', 40, 40, g => { cut(g, '#9a6234', ell(20, 20, 16)); cut(g, '#d9a878', ell(14, 14, 4), { shadow: 0 }); }), 0, 0, 20, 20));
    piece(s, c, T(s, 'sbo', 180, 96, g => { cut(g, '#f2efe6', 'M4 14 L176 14 Q172 90 110 92 L70 92 Q8 90 4 14 Z'); cut(g, '#7b4a24', ell(90, 15, 82, 11)); cut(g, '#5b83b5', 'M12 40 L168 40 L166 50 L15 50 Z'); }), 0, 84, 90, 92);
    return ({ on, lv, ms }) => bb.forEach((p, i) => { const u = (ms * .0016 * (1 + i * .13) + i * .23) % 1; p.setVisible(on).setPosition((i - 2) * 26, 6 - u * 44 * (.5 + lv)).setScale(p.k * (.35 + u * .8)).setAlpha(1 - u * .5); });
  },
  plunger(s, c) {
    const p = piece(s, c, T(s, 'pl', 110, 190, g => { cut(g, '#d9b27a', box(48, 4, 14, 124, 6)); cut(g, '#c23b30', 'M36 124 L74 124 Q104 140 104 172 L6 172 Q6 140 36 124 Z'); cut(g, '#9c2a22', box(4, 164, 102, 14, 6)); }), 0, 40, 55, 172);
    piece(s, c, T(s, 'pb', 160, 90, g => { cut(g, '#8fa3b5', 'M6 6 L154 6 L138 86 L22 86 Z'); cut(g, '#6f8497', 'M10 22 L150 22 L148 32 L12 32 Z'); }), 0, 84, 80, 86);
    return ({ k }) => { p.y = 26 + Math.sin(Math.min(1, (1 - k) * 2.2) * Math.PI) * 34 * (k > 0 ? 1 : 0); };
  },
  whistle(s, c) {
    const g0 = s.add.container(-20, 20); c.add(g0); g0.rotation = -.36; const rod = piece(s, g0, T(s, 'wr', 130, 26, g => { cut(g, '#b9c2cf', box(2, 9, 104, 6)); cut(g, '#d6453a', ell(112, 12, 11)); }), 0, 0, 4, 12);
    piece(s, g0, T(s, 'wt', 150, 40, g => { cut(g, '#5d79c9', box(26, 6, 120, 24, 5)); cut(g, '#f0d060', 'M2 12 L30 6 L30 30 L2 24 Z'); cut(g, '#1b1512', box(42, 4, 14, 9), { shadow: 0 }); }), -20, 0, 75, 18);
    return ({ p, on, ms }) => { rod.x = -14 + (1 - p) * 52; g0.y = 20 + (on ? Math.sin(ms * .05) * 1.5 : 0); };
  },
};

// The table: six props, each worked with the mouse or its number key.
export class Table {
  constructor(scene, ids, { y = 470, onEvent } = {}) {
    this.scene = scene; this.ids = ids; this.onEvent = onEvent; this.live = false; this.slots = []; this.root = scene.add.container(0, 0); this.time = 0;
    ids.forEach((id, i) => {
      const x = 6 + 211.4 * i + 105.7, c = scene.add.container(x, y + 102); this.root.add(c); const pose = ART[id](scene, c), P = PROPS[id];
      const lab = scene.add.text(x, y + 205, `${i + 1}  ${P.name}`, { fontFamily: 'Special Elite', fontSize: 19, color: '#2a1c12' }).setOrigin(.5).setResolution(scene.S * 1.2), sub = scene.add.text(x, y + 228, P.hold ? `${P.for} (hold)` : P.for, { fontFamily: 'Caveat Brush', fontSize: 20, color: '#7a3b1e' }).setOrigin(.5).setResolution(scene.S * 1.2);
      const z = scene.add.zone(x, y + 125, 208, 250).setInteractive({ useHandCursor: true }); this.root.add([lab, sub, z]);
      const sl = { id, i, P, c, pose, x, y, lab, sub, z, k: 0, on: false, lv: 0, p: .8, a: 0, n: 0, hx: .5, v: null, key: false };
      z.on('pointerdown', (ptr) => this.press(sl, clamp((ptr.x / scene.S - x) / 180 + .5), ptr)); this.slots.push(sl);
    });
    scene.input.on('pointerup', () => this.slots.forEach(s => { if (s.on && !s.key) this.release(s); }));
    scene.input.on('gameout', () => this.slots.forEach(s => { if (s.on && !s.key) this.release(s); }));
    scene.input.on('pointermove', (ptr) => { this.speed = Math.min(1, (this.speed || 0) + Math.hypot(ptr.x / scene.S - (this.px ?? ptr.x / scene.S), ptr.y / scene.S - (this.py ?? ptr.y / scene.S)) / 240); this.px = ptr.x / scene.S; this.py = ptr.y / scene.S; });
    this.kd = (e) => { if (e.repeat) return; const s = this.slots[+e.key - 1]; if (s && !e.metaKey && !e.ctrlKey) { s.key = true; this.press(s, .35 + Math.random() * .3); } }; this.ku = (e) => { const s = this.slots[+e.key - 1]; if (s && s.key) { s.key = false; this.release(s); } };
    scene.input.keyboard.on('keydown', this.kd); scene.input.keyboard.on('keyup', this.ku);
    this.blur = () => this.slots.forEach(s => { s.key = false; if (s.on) this.release(s); }); scene.game.events.on('blur', this.blur); scene.events.once('shutdown', () => scene.game.events.off('blur', this.blur));
  }
  press(s, x) {
    if (!this.live || s.on) return; s.n++; s.hx = x; s.k = 1; s.on = true; s.down = this.scene.time.now;
    if (s.P.n) { const e = { p: s.id, k: 'hit', n: s.P.n, x, s: .75 + Math.random() * .25, v: s.n }; hit(e); this.onEvent?.(e); } else {
      s.held = 0; const [l, r] = this.level(s); s.v = hold(s.id, l, r); s.e = { p: s.id, k: 'hold', d: .05, c: [[0, l, r]] }; this.onEvent?.(s.e);
    }
  }
  release(s) {
    s.on = false; if (s.v) { s.v.stop(); s.v = null; s.e.d = Math.max(.06, s.held); s.e.done = true; if (s.P.slam) { s.k = 1; const e = { p: s.id, k: 'hit', n: 'slam', x: .5, s: 1, v: 0 }; hit(e); this.onEvent?.(e); } }
    else if (s.P.up && this.live) { const e = { p: s.id, k: 'hit', n: s.P.up, x: s.hx, s: .5, v: s.n, soft: true }; hit(e); this.onEvent?.(e); }
  }
  level(s) { // loudness and speed of a held prop, from the hand (or a sensible default from the keyboard)
    const h = s.held || 0, m = s.key ? .45 + .35 * Math.sin(h * 5) ** 2 : this.speed || 0;
    if (s.id === 'whistle') { if (s.key) s.p = clamp(1 - h / 1.8); else s.p = clamp(1 - ((this.py ?? 560) - 490) / 200); return [.85, .45 + s.p * 1.35]; }
    if (s.id === 'horn') return [.95, (s.key ? 1 : .8 + clamp(((this.px ?? s.x) - s.x) / 200 + .5) * .4) * (h < .05 ? .92 : 1)];
    if (s.id === 'wind') return [.3 + m * .75, .72 + m * .6]; if (s.id === 'sheet') return [.35 + m * .75, .85 + m * .3]; if (s.id === 'straw') return [.55 + m * .4, .8 + m * .6];
    return [.55 + m * .5, .7 + m * .8]; // the door
  }
  update(dt) {
    this.time += dt; this.speed = (this.speed || 0) * Math.exp(-dt / 160);
    for (const s of this.slots) {
      if (!s.on || s.P.hold) s.k = Math.max(0, s.k - dt / 330); else s.k = Math.max(.35, s.k - dt / 330);
      if (s.on && s.v) { s.held += dt / 1000; const [l, r] = this.level(s); s.lv = l; s.v.set(l, r); const last = s.e.c[s.e.c.length - 1]; if (s.held - last[0] > .06) s.e.c.push([+s.held.toFixed(3), +l.toFixed(3), +r.toFixed(3)]); s.e.d = s.held; if (s.held > 12) this.release(s); } else s.lv *= Math.exp(-dt / 200);
      s.a += (s.on ? .004 + s.lv * .012 : s.lv * .01) * dt; s.c.setScale(s.on ? 1.05 : 1); s.pose({ k: s.k, on: s.on, lv: s.lv, p: s.p, a: s.a, n: s.n, x: s.hx, ms: this.time });
    }
  }
  letGo() { this.slots.forEach(s => { s.key = false; if (s.on) this.release(s); }); }
}
export const click = () => fx('tick', .8);

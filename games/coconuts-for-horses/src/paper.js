// Cut-paper art. Every piece is an SVG-style path, cut from grainy card with its own small shadow.
export const TX = 2; // texture pixels per film pixel
export const G = { white: '#f3ecdc', pale: '#d9d0bd', light: '#b9b09d', mid: '#8f8676', dim: '#686055', dark: '#443e36', ink: '#262220', black: '#141210' };

let grain;
function grainCanvas() {
  if (grain) return grain;
  grain = document.createElement('canvas'); grain.width = grain.height = 256;
  const g = grain.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 17; }
  g.putImageData(d, 0, 0);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.05)`; g.beginPath(); const x = Math.random() * 256, y = Math.random() * 256; g.moveTo(x, y); g.lineTo(x + Math.random() * 30 - 15, y + Math.random() * 12 - 6); g.stroke(); }
  return grain;
}
const asPath = (p) => (typeof p === 'string' ? new Path2D(p) : p);

export function cut(g, color, path, { shadow = .38, edge = .3 } = {}) {
  const p = asPath(path);
  g.save();
  if (shadow) { g.shadowColor = `rgba(0,0,0,${shadow})`; g.shadowBlur = 7; g.shadowOffsetY = 4; g.shadowOffsetX = 1; }
  g.fillStyle = color; g.fill(p); g.restore();
  g.save(); g.clip(p);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(grainCanvas(), 'repeat'); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  if (edge) { g.strokeStyle = `rgba(255,255,255,${edge})`; g.lineWidth = 1.6; g.stroke(p); }
  g.restore();
}
export const ell = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; };
export const box = (x, y, w, h, r = 2) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const line = (g, color, w, path) => { g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(asPath(path)); g.restore(); };
export const pin = (g, x, y) => { g.save(); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x, y + 1, 3, 0, 7); g.fill(); g.fillStyle = '#e8e0cc'; g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); g.restore(); };
// a wobbly hand-cut strip, for hills, snow, water and so on
export function strip(w, base, amp, step, seed = 1, floor = 600) {
  let s = `M-20 ${floor} L-20 ${base}`;
  for (let x = -20, i = 0; x <= w + 20; x += step, i++) s += ` L${x} ${(base + Math.sin(i * 1.7 + seed) * amp * .6 + Math.sin(i * .63 + seed * 3) * amp).toFixed(1)}`;
  return s + ` L${w + 20} ${floor} Z`;
}

export function tex(scene, key, w, h, draw, scale = TX) {
  if (scene.textures.exists(key)) return key;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
  const g = c.getContext('2d'); g.scale(scale, scale); draw(g); scene.textures.addCanvas(key, c); return key;
}
// Put a piece into a container, pinned at (px,py) of its own drawing.
export function piece(scene, parent, key, x, y, px = 0, py = 0, scale = TX) {
  const im = scene.add.image(x, y, key); im.setOrigin(px * scale / im.width, py * scale / im.height).setScale(1 / scale);
  im.k = 1 / scale; if (parent) parent.add(im); return im;
}
export const flat = (scene, parent, key, w, h, draw) => { tex(scene, key, w, h, draw); return piece(scene, parent, key, 0, 0); };

// ---------- time helpers: every picture is a pure function of film time ----------
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (u) => u * u * (3 - 2 * u);
// kf(t, t0,v0, t1,v1, ...) eased between keys
export function kf(t, ...k) {
  if (t <= k[0]) return k[1];
  for (let i = 0; i < k.length - 2; i += 2) if (t < k[i + 2]) return k[i + 1] + (k[i + 3] - k[i + 1]) * smooth((t - k[i]) / (k[i + 2] - k[i]));
  return k[k.length - 1];
}
export const after = (t, at, dur) => (t < at || t >= at + dur ? 0 : 1 - (t - at) / dur); // jumps to 1 at the moment, dies away
export const before = (t, at, lead) => (t < at - lead || t >= at ? 0 : smooth((t - at + lead) / lead)); // winds up to the moment
export const any = (times, fn) => times.reduce((m, x) => Math.max(m, fn(x)), 0);
export function stride(t, times, lead = .5) { // which step are we on, and how far through it
  if (t < times[0]) return { n: 0, u: clamp(1 - (times[0] - t) / lead), on: t > times[0] - lead };
  for (let i = 0; i < times.length - 1; i++) if (t < times[i + 1]) { const gap = times[i + 1] - times[i], u = (t - times[i]) / gap; return { n: i + 1, u: gap > 1 ? clamp((u - 1 + lead / gap) / (lead / gap)) : u, on: gap <= 1 || u > 1 - lead / gap }; }
  return { n: times.length, u: 0, on: false };
}

// ---------- people ----------
const NOSES = { long: 'M50 40 L74 50 L52 56 Z', round: 'M50 40 Q72 38 68 52 Q62 60 50 55 Z', hook: 'M50 34 Q74 38 72 58 L62 54 L50 56 Z', small: 'M52 43 L63 50 L52 54 Z' };
export class Person {
  constructor(scene, parent, id, o) {
    const s = this.scene = scene, k = (n) => `p-${id}-${n}`;
    o = { skin: G.pale, coat: G.dark, trim: G.light, legs: G.ink, shoe: G.black, nose: 'long', ...o };
    this.c = scene.add.container(0, 0); if (parent) parent.add(this.c);
    this.b = scene.add.container(0, 0); this.c.add(this.b);
    tex(s, k('leg'), 54, 106, g => { cut(g, o.shoe, 'M8 88 L28 86 L48 94 Q52 103 46 103 L8 103 Z'); cut(g, o.legs, 'M9 4 L31 4 L29 92 L11 92 Z'); pin(g, 20, 12); });
    tex(s, k('arm'), 40, 96, g => { cut(g, o.skin, ell(19, 82, 10, 11)); cut(g, o.coat, 'M8 6 Q18 -1 29 6 L28 76 L10 76 Z'); if (o.trim) cut(g, o.trim, box(9, 70, 20, 7)); pin(g, 19, 13); });
    tex(s, k('torso'), 116, 130, g => {
      if (o.skirt) cut(g, o.coat, 'M34 6 L82 6 L90 60 L108 124 L10 124 L26 60 Z'); else cut(g, o.coat, 'M30 6 L86 6 L94 60 L96 118 L20 118 L22 60 Z');
      if (o.shirt) cut(g, o.shirt, 'M50 6 L78 6 L68 62 Z');
      if (o.tie) cut(g, o.tie, 'M60 8 L70 8 L67 22 L72 50 L66 58 L60 50 L64 22 Z');
      if (o.apron) cut(g, o.apron, 'M38 40 L86 40 L94 120 L30 120 Z');
      if (o.scarf) cut(g, o.scarf, 'M34 0 L84 0 L86 18 L32 20 Z M40 14 L58 16 L50 70 L34 66 Z');
      if (o.badge) cut(g, G.white, 'M76 30 L79 38 L88 38 L81 44 L84 53 L76 47 L68 53 L71 44 L64 38 L73 38 Z');
      if (o.buttons) for (const y of [36, 58, 80]) cut(g, o.trim, ell(66, y, 3.4));
      if (o.belt) cut(g, o.belt, 'M22 92 L95 92 L95 104 L21 104 Z');
    });
    tex(s, k('head'), 92, 100, g => {
      if (o.longhair) cut(g, o.longhair, 'M12 30 Q30 2 58 14 L58 40 L34 96 L4 92 Q14 60 12 30 Z');
      cut(g, o.skin, ell(17, 54, 9, 11));
      cut(g, o.skin, o.jaw === 'big' ? 'M16 22 Q34 8 56 20 L62 60 Q62 90 42 92 Q22 90 16 64 Z' : 'M16 24 Q34 8 55 20 L59 56 Q57 82 40 84 Q20 82 15 58 Z');
      if (o.hair) cut(g, o.hair, 'M10 48 Q8 10 40 9 Q60 10 60 26 Q36 20 26 32 L22 50 Z');
      if (o.beard) cut(g, o.beard, 'M15 56 Q26 66 58 62 Q64 98 36 98 Q14 92 15 56 Z');
      cut(g, G.white, ell(36, 40, 9.5, 10)); cut(g, G.white, ell(53, 40, 8, 9.5));
      cut(g, o.skin, NOSES[o.nose]);
      if (o.glasses) { line(g, G.ink, 2.5, ell(36, 40, 12.5)); line(g, G.ink, 2.5, ell(54, 40, 11)); }
      if (o.stache === 'big') cut(g, o.hair || G.ink, 'M26 62 Q44 52 56 60 Q68 52 84 58 Q72 72 56 68 Q42 76 26 62 Z');
      if (o.stache === 'thin') cut(g, G.black, 'M38 63 Q50 55 58 60 Q66 55 84 46 Q74 68 58 66 Q46 70 38 63 Z');
    });
    tex(s, k('brow'), 22, 10, g => cut(g, o.brow || o.hair || G.ink, 'M2 5 Q10 0 20 4 L19 8 L3 9 Z', { shadow: 0 }));
    tex(s, 'p-pupil', 8, 8, g => cut(g, G.black, ell(4, 4, 3.4), { shadow: 0, edge: 0 }));
    tex(s, k('lid'), 48, 22, g => cut(g, o.lid || o.skin, 'M2 20 Q3 2 14 2 L36 2 Q46 3 46 20 Z', { shadow: .2, edge: .15 }));
    tex(s, 'p-mouth', 30, 24, g => { cut(g, G.black, ell(15, 12, 13, 10), { shadow: 0 }); cut(g, G.mid, ell(15, 18, 8, 4), { shadow: 0, edge: 0 }); });
    tex(s, 'p-smile', 34, 18, g => { line(g, G.black, 3.4, 'M4 4 Q16 17 30 3'); line(g, G.black, 2.4, 'M2 6 Q3 3 6 3 M28 2 Q31 2 32 5'); });
    if (o.hat) tex(s, k('hat'), 130, 80, g => HATS[o.hat](g, o));
    const add = (n, x, y, px, py, to = this.b) => piece(s, to, k(n), x, y, px, py);
    this.legB = add('leg', -10, -96, 20, 12); this.armB = add('arm', -2, -178, 19, 13); if (!o.skirt) this.legF = add('leg', 10, -96, 20, 12); else this.legF = add('leg', 12, -96, 20, 12);
    this.torso = add('torso', 0, -86, 58, 118); this.head = s.add.container(4, -186); this.b.add(this.head);
    if (o.skirt) this.torso.y = -66;
    this.face = add('head', 0, 0, 36, 80, this.head);
    this.pA = piece(s, this.head, 'p-pupil', 0, -40, 4, 4); this.pB = piece(s, this.head, 'p-pupil', 17, -40, 4, 4);
    this.grin = piece(s, this.head, 'p-smile', 12, -15, 17, 9); this.mouth = piece(s, this.head, 'p-mouth', 12, -14, 15, 12); if (o.stache) this.mouth.y = -9;
    this.lid = add('lid', 8, -51, 24, 0, this.head); this.brA = add('brow', -2, -55, 11, 5, this.head); this.brB = add('brow', 20, -55, 11, 5, this.head);
    if (o.hat) this.hat = add('hat', 1, -58, 65, 62, this.head);
    this.armF = add('arm', 6, -178, 19, 13);
    this.head.setScale(o.head || 1); this.reset();
  }
  reset() { this.look(0, 0).talk(0).lids(0).brows(0).smile(false); for (const p of [this.legF, this.legB, this.armF, this.armB, this.head, this.b]) p.rotation = 0; this.b.y = 0; return this; }
  at(x, y, s = 1, flip = false) { this.c.setPosition(x, y).setScale(flip ? -s : s, s); return this; }
  look(x, y = 0) { this.pA.setPosition(x * 5, -40 + y * 5); this.pB.setPosition(17 + x * 4, -40 + y * 5); return this; }
  talk(o) { this.mouth.setScale(this.mouth.k * (.75 + .3 * o), this.mouth.k * (.14 + o)); return this; }
  smile(on) { this.grin.setVisible(on); this.mouth.setVisible(!on); return this; }
  lids(u) { this.lid.setScale(this.lid.k, this.lid.k * u); this.lid.setVisible(u > .02); return this; }
  brows(u) { this.brA.rotation = u * .5; this.brB.rotation = -u * .5; this.brA.y = this.brB.y = -55 + Math.abs(u) * 3 - (u < 0 ? 5 : 0); return this; }
  walk(t, times, big = .5) { const s = stride(t, times), d = s.n % 2 ? 1 : -1, a = Math.cos(Math.PI * s.u) * d * big; this.legF.rotation = a; this.legB.rotation = -a; this.armF.rotation = -a * .8; this.armB.rotation = a * .8; this.b.y = -Math.sin(Math.PI * s.u) * 9; return this; }
}
const HATS = {
  cowboy: (g, o) => { cut(g, o.hatc || G.light, 'M34 56 L42 18 Q54 10 65 20 Q78 10 88 18 L94 56 Z'); cut(g, G.ink, 'M36 46 L92 46 L94 56 L34 56 Z'); cut(g, o.hatc || G.light, 'M2 48 Q24 66 65 58 Q106 66 128 48 Q112 76 65 72 Q18 76 2 48 Z'); },
  topper: (g) => { cut(g, G.black, 'M36 60 L32 4 L98 4 L92 60 Z'); cut(g, G.mid, 'M35 46 L94 46 L92 58 L36 58 Z'); cut(g, G.black, 'M16 56 L114 56 L112 68 L18 68 Z'); },
  cap: (g, o) => { cut(g, o.hatc || G.dim, 'M30 60 Q22 24 62 22 Q104 22 100 54 L122 62 Q118 70 96 66 L30 68 Z'); cut(g, o.hatc || G.dim, ell(64, 24, 6, 4)); },
  knit: (g, o) => { cut(g, G.dark, 'M34 52 L46 54 L44 78 L38 72 L30 78 Z'); cut(g, o.hatc || G.light, 'M26 60 Q20 22 62 20 Q104 22 100 58 L98 62 L30 64 Z'); cut(g, G.white, 'M24 52 Q62 40 102 50 L103 64 Q62 56 25 68 Z'); cut(g, G.white, ell(62, 15, 13)); for (const x of [44, 62, 80]) line(g, 'rgba(0,0,0,.2)', 2, `M${x} 26 L${x + (x - 62) * .15} 42`); },
  chef: (g) => { cut(g, G.white, 'M34 40 Q14 36 24 18 Q34 2 50 10 Q66 -2 82 10 Q104 2 106 22 Q110 38 94 42 L94 66 L34 66 Z'); },
  bald: (g) => { for (const p of ['M26 58 Q6 50 18 30 Q24 44 36 48 Z', 'M34 46 Q26 22 44 18 Q40 36 48 44 Z']) cut(g, G.white, p); },
  fedora: (g, o) => { cut(g, o.hatc || G.dark, 'M36 58 L40 24 Q66 12 88 24 L94 58 Z'); cut(g, G.black, 'M36 46 L93 46 L94 58 L36 58 Z'); cut(g, o.hatc || G.dark, 'M12 56 Q66 66 120 54 Q112 72 66 70 Q20 72 12 56 Z'); },
};

export class Horse {
  constructor(scene, parent, rider) {
    this.c = scene.add.container(0, 0); parent.add(this.c); this.b = scene.add.container(0, 0); this.c.add(this.b);
    tex(scene, 'h-leg', 40, 120, g => { cut(g, G.black, 'M8 104 L28 104 L32 117 L6 117 Z'); cut(g, G.mid, 'M6 6 Q20 0 32 8 L26 56 L27 106 L10 106 L12 58 Z'); line(g, 'rgba(0,0,0,.3)', 1.5, 'M12 58 L26 57'); pin(g, 19, 14); });
    tex(scene, 'h-legd', 40, 120, g => { cut(g, G.black, 'M8 104 L28 104 L32 117 L6 117 Z'); cut(g, G.dim, 'M6 6 Q20 0 32 8 L26 56 L27 106 L10 106 L12 58 Z'); });
    tex(scene, 'h-body', 220, 120, g => { cut(g, G.mid, 'M14 40 Q20 12 60 18 Q110 30 160 14 Q206 10 208 46 Q212 90 176 98 Q110 112 46 100 Q10 92 14 40 Z'); cut(g, G.ink, 'M76 16 Q104 32 136 18 L142 50 Q108 62 74 50 Z'); line(g, G.black, 4, 'M108 52 L106 104'); });
    tex(scene, 'h-tail', 60, 100, g => cut(g, G.ink, 'M50 6 Q14 10 8 50 Q4 80 14 96 Q22 80 28 90 Q32 50 56 22 Z'));
    tex(scene, 'h-head', 150, 160, g => {
      cut(g, G.mid, 'M10 140 Q26 60 62 34 L70 10 L82 32 Q112 44 140 74 Q150 92 134 100 Q116 104 92 84 Q78 96 72 154 Z');
      cut(g, G.ink, 'M8 132 Q18 60 58 26 L72 18 L70 40 Q40 70 26 140 Z'); cut(g, G.white, ell(88, 56, 11)); cut(g, G.black, ell(135, 82, 3, 4), { shadow: 0 }); line(g, G.ink, 2.5, 'M112 96 Q124 94 136 96'); line(g, G.black, 4, 'M104 48 L98 86 L28 118');
    });
    const a = (k, x, y, px, py) => piece(scene, this.b, k, x, y, px, py);
    this.tail = a('h-tail', -92, -150, 50, 10);
    this.l = [a('h-legd', -58, -104, 19, 14), a('h-legd', 78, -104, 19, 14)]; a('h-body', 0, -116, 110, 60); this.l.push(a('h-leg', -72, -104, 19, 14), a('h-leg', 62, -104, 19, 14));
    if (rider) { this.r = new Person(scene, this.b, rider.id, rider.o); this.r.at(0, -70, .82); this.r.legB.setVisible(false); }
    this.head = a('h-head', 78, -122, 36, 130); this.eye = piece(scene, this.b, 'p-pupil', 0, 0, 4, 4).setScale(.9);
  }
  at(x, y, s = 1) { this.c.setPosition(x, y).setScale(s); return this; }
  pose(t, times, look = 0) {
    const s = stride(t, times, .5), u = s.u, d = s.n % 2 ? 1 : -1, sw = Math.cos(Math.PI * u) * d * .5 * (s.on || t > times[0] - 1 ? 1 : 0);
    [[0, sw], [1, -sw], [2, -sw], [3, sw]].forEach(([i, r]) => { this.l[i].rotation = r; });
    this.b.y = -Math.sin(Math.PI * u) * 15; this.b.rotation = Math.sin(Math.PI * 2 * u) * .025; this.head.rotation = Math.sin(Math.PI * u) * .09; this.tail.rotation = .2 + Math.sin(Math.PI * u) * .5;
    const c = Math.cos(this.head.rotation), n = Math.sin(this.head.rotation), ex = 52, ey = -74; this.eye.setPosition(78 + ex * c - ey * n + look * 4, -122 + ex * n + ey * c + 1);
    if (this.r) { this.r.reset(); this.r.b.y = -Math.sin(Math.PI * clamp(u - .12)) * 8; this.r.armF.rotation = -1.1; this.r.armB.rotation = -1.2; this.r.legF.rotation = -.35; }
    return this;
  }
}

// half a coconut, cut side down, seen very slightly from below
export function coconut(g, w, h) {
  const k = w / 250, m = w / 2, b = h * .84; let r = 11; const q = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let i = 0; i < 46; i++) { const a = Math.PI * (1.02 + .96 * i / 45), l = 1 + q() * .07; line(g, '#5a3a20', 2.2 * k, `M${m + Math.cos(a) * w * .44} ${b + Math.sin(a) * h * .74} L${m + Math.cos(a + .05) * w * .47 * l} ${b + Math.sin(a + .05) * h * .79 * l}`); }
  cut(g, '#7d5433', `M${w * .035} ${b} Q${w * .03} ${h * .06} ${m} ${h * .06} Q${w * .97} ${h * .06} ${w * .965} ${b} Q${w * .9} ${h * .97} ${m} ${h * .97} Q${w * .1} ${h * .97} ${w * .035} ${b} Z`);
  for (let i = 0; i < 90; i++) { const a = Math.PI * (1.04 + .92 * q()), d = .25 + q() * .65, x = m + Math.cos(a) * w * .45 * d, y = b + Math.sin(a) * h * .74 * d; line(g, q() < .5 ? 'rgba(52,30,14,.45)' : 'rgba(190,140,92,.4)', (1 + q() * 1.6) * k, `M${x} ${y} l${(q() * 10 - 5) * k} ${(12 + q() * 16) * k}`); }
  cut(g, '#f6ecd6', ell(m, b, w * .445, h * .095), { shadow: .3 }); cut(g, '#cbb58f', ell(m, b + h * .012, w * .35, h * .055), { shadow: 0, edge: .1 });
}

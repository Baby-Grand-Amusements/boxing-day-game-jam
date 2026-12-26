import Phaser from 'phaser';
import { R, N, D, TAU, RMIN, RMAX, Sea, height, wrap, clamp, lerp, smooth } from './planet.js';
import { makeArt, ORIGIN } from './art.js';
import { Sound } from './audio.js';
import { NIGHTS, LAST_NIGHT } from './nights.js';
import { FIRST, LAST } from './letters.js';

export const CX = 800, CY = 400;
const STEP = 1 / 120;
const SAVE = 'acting-moon-1';
const HOMES = { hask: 14, prewitt: 352, villager: 339, ivy: 163, dabb: 172, gerald: 90, dolores: 104, ambrose: 219, nell: 297, pim: 183 };
const CONE = 32 * D;

const mix = (a, b, t) => {
  t = clamp(t, 0, 1);
  const r = lerp((a >> 16) & 255, (b >> 16) & 255, t), g = lerp((a >> 8) & 255, (b >> 8) & 255, t), l = lerp(a & 255, b & 255, t);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(l);
};
const SIN = [], COS = [];
for (let i = 0; i <= N; i++) { SIN.push(Math.sin((i / N) * TAU)); COS.push(Math.cos((i / N) * TAU)); }

class Thing {
  constructor(w, key, deg, o = {}) {
    Object.assign(this, { w, key, a: deg * D, alt: 0, mode: 'fixed', scale: 1, r: R, vr: 0, va: 0, draft: 4, half: 2, pull: 1, bump: 0, hop: 0, shake: 0, float: 0, spin: 0, depth: 3 }, o);
    this.r = R + height(this.a) + this.alt;
    this.img = w.add.image(0, 0, key).setDepth(this.depth);
    this.skin(key);
    if (w.textures.exists(key + '_w')) this.win = w.add.image(0, 0, key + '_w').setDepth(this.depth + 0.1).setOrigin(ORIGIN[key].ox, ORIGIN[key].oy).setScale(ORIGIN[key].scale * this.scale);
    this.glow = 1;
  }
  skin(key) { this.key = key; const o = ORIGIN[key]; this.img.setTexture(key).setOrigin(o.ox, o.oy).setScale(o.scale * this.scale); this.tall = o.h; }
  destroy() { this.dead = true; this.img.destroy(); this.win?.destroy(); }
}

export class World extends Phaser.Scene {
  constructor() { super('world'); }

  create() {
    makeArt(this);
    this.snd = new Sound(this.sound);
    this.things = []; this.night = []; this.reqs = [];
    this.sea = new Sea();
    this.phase = 'title'; this.time_ = 0; this.acc = 0; this.clock = 0; this.length = 1; this.index = 0;
    this.phi = 55 * D; this.mr = 350; this.vphi = 0; this.vmr = 0; this.drag = null; this.goal = null; this.moon2 = null;
    this.dawn = 0; this.dawnTo = 0; this.ambient = 0; this.ambientTo = 0; this.hold = false; this.laps = 0; this.cool = {};
    this.view = { z: 1, rot: 0, wx: 640, wy: 400, ox: 0, oy: 0 }; this.viewTo = { ...this.view };
    this.load_();
    this.buildSky();
    this.gSea = this.add.graphics().setDepth(0);
    this.add.image(CX, CY, 'planet').setScale(ORIGIN.planet.scale).setDepth(1);
    this.gLand = this.add.graphics().setDepth(2);
    this.gFront = this.add.graphics().setDepth(5);
    this.gBeam = this.add.graphics().setDepth(6).setBlendMode(Phaser.BlendModes.ADD);
    this.gFx = this.add.graphics().setDepth(8);
    this.pool = this.add.image(0, 0, 'soft').setDepth(5.5).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffe9b0);
    this.dialText = this.add.text(CX, CY - 4, '', { fontFamily: 'Averia Serif Libre, Georgia, serif', fontSize: 25, fontStyle: 'bold', color: '#f6ecd2' }).setOrigin(0.5).setDepth(8);
    this.dialSub = this.add.text(CX, CY + 21, '', { fontFamily: 'Averia Serif Libre, Georgia, serif', fontSize: 15, color: '#c9bfae' }).setOrigin(0.5).setDepth(8);
    this.buildMoon();
    this.buildTown();
    this.buildParticles();
    this.bindInput();
    this.scale.on('resize', () => this.rescale());
    this.rescale();
    this.muted = !!this.save.mute;
    this.scene.launch('ui');
    this.ui = this.scene.get('ui');
    this.sound.mute = this.muted;
  }

  // ---------------------------------------------------------------- building
  buildSky() {
    this.sky = this.add.image(CX, CY, 'soft').setDepth(-10).setScale(9).setTint(0x2c4a94).setAlpha(0.8);
    this.stars = this.add.container(CX, CY).setDepth(-9);
    const rnd = new Phaser.Math.RandomDataGenerator(['tuppence']);
    this.twinkle = [];
    for (let i = 0; i < 420; i++) {
      const a = rnd.frac() * TAU, r = 215 + Math.sqrt(rnd.frac()) * 1300, big = rnd.frac() > 0.9;
      const s = this.add.image(Math.sin(a) * r, Math.cos(a) * r, big ? 'star' : 'dot').setScale((big ? 0.2 + rnd.frac() * 0.2 : 0.045 + rnd.frac() * 0.06)).setAlpha(0.25 + rnd.frac() * 0.6).setTint(rnd.pick([0xffffff, 0xffe9c4, 0xbcd4ff]));
      s.a0 = s.alpha; this.stars.add(s); if (big) this.twinkle.push(s);
    }
    this.sun = this.add.image(CX + 760, CY + 420, 'soft').setDepth(-8).setScale(7).setTint(0xffb377).setAlpha(0);
  }

  buildMoon() {
    const make = () => {
      const c = this.add.container(0, 0).setDepth(7), s = 23 / 110;
      c.halo = this.add.image(0, 0, 'soft').setScale(0.95).setTint(0xffe9b0).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5);
      c.disc = this.add.image(0, 0, 'moon').setScale(s);
      c.shade = this.add.image(0, 0, 'phase0').setScale(s);
      c.e1 = this.add.image(-7.4, -3, 'eye').setScale(0.17); c.e2 = this.add.image(7.4, -3, 'eye').setScale(0.17);
      c.m = this.add.image(0, 6.4, 'm_smile').setScale(0.2);
      c.add([c.halo, c.disc, c.shade, c.e1, c.e2, c.m]);
      return c;
    };
    this.moon = make(); this.moonB = make(); this.moonB.setVisible(false); this.moonB.shade.setTexture('phase7');
    this.blink = 2;
  }

  buildTown() {
    const fix = (key, deg, o) => { const t = new Thing(this, key, deg, { depth: 2.5, scale: 1.06, ...o }); this.things.push(t); return t; };
    fix('church', 346); fix('house2', 357.5); fix('house1', 6.5); fix('tree', 338); fix('house3', 341.5, { depth: 2.4 });
    fix('lamp', 1.8); fix('lamp', 18); fix('jetty', 24, { alt: 33, depth: 2.3 });
    fix('cottage', 94.5); fix('dolhouse', 100.5); fix('jetty', 81.5, { alt: 22, depth: 2.3 }); fix('pine', 88, { scale: 0.8, depth: 2.2 });
    fix('pub', 174.5); fix('tree', 168, { scale: 0.85 });
    for (const d of [190, 194, 198, 202]) fix('posts', d, { scale: 0.85 });
    fix('hermitage', 214.5); fix('pine', 209.5, { scale: 0.75 });
    fix('barn', 311); fix('tree', 291.5, { scale: 0.8 }); fix('pine', 316.5, { scale: 0.8 });
    this.homes = this.things.filter((t) => t.win);
    this.folk = {};
    for (const [k, d] of Object.entries(HOMES)) this.folk[k] = fix(k, d, { depth: 3, scale: 1.12 });
    this.duck = fix('duck', 240, { mode: 'float', depth: 4, scale: 1.25, loose: true, draft: 2, half: 1.5 });
    this.cow = fix('cow', 299.5, { mode: 'ground', loose: true, depth: 3.5, scale: 1.3, draft: 4, climb: 9, wade: 13, half: 2.5 });
    this.sheep = [303, 306, 309, 313.5].map((d, i) => fix('sheep', d, { mode: 'ground', loose: true, depth: 3.2, scale: 1.2, draft: 3, climb: 9, wade: 13, flip: i % 2 === 0, home: d }));
  }

  buildParticles() {
    this.pDrop = this.add.particles(0, 0, 'drop', { lifespan: { min: 350, max: 750 }, speed: { min: 20, max: 105 }, scale: { start: 0.24, end: 0 }, tint: [0xd8f1f4, 0x8fc9e0, 0xffffff], emitting: false }).setDepth(7);
    this.pDust = this.add.particles(0, 0, 'soft', { lifespan: 700, speed: { min: 10, max: 55 }, scale: { start: 0.16, end: 0.02 }, alpha: { start: 0.8, end: 0 }, tint: 0xf4e3bb, emitting: false }).setDepth(7);
    this.pShard = this.add.particles(0, 0, 'star', { lifespan: { min: 400, max: 800 }, speed: { min: 40, max: 130 }, rotate: { start: 0, end: 360 }, scale: { start: 0.24, end: 0.05 }, tint: [0xffffff, 0xa9c6dd], emitting: false }).setDepth(7);
    this.pMote = this.add.particles(0, 0, 'dot', { lifespan: 900, speed: 0, scale: { start: 0.07, end: 0.02 }, alpha: { start: 0.9, end: 0 }, tint: 0xffeebb, emitting: false }).setDepth(6);
    this.rings = [];
  }

  rescale() {
    const w = this.scale.width, h = this.scale.height;
    this.k = Math.min(w / 1280, h / 800);
    this.dialText.setResolution(Math.max(1, this.k * 1.2)); this.dialSub.setResolution(Math.max(1, this.k * 1.2));
    this.cameras.main.setSize(w, h);
  }

  bindInput() {
    // always read the pointer against the resting view: the camera may still be easing back from a letter
    const pos = (p) => { const x = (p.x - this.scale.width / 2) / this.k + 640 - CX, y = (p.y - this.scale.height / 2) / this.k + 400 - CY; return [Math.atan2(x, -y), Math.hypot(x, y)]; };
    this.input.on('pointerdown', (p) => {
      if (!this.canDrag()) return;
      const [a, r] = pos(p); if (r < 60) return;
      this.drag = { last: a, target: this.phi + wrap(a - this.phi), r }; this.touched = true;
    });
    this.input.on('pointermove', (p) => {
      if (!this.drag || !p.isDown) return;
      const [a, r] = pos(p); if (r < 40) return;
      this.drag.target += wrap(a - this.drag.last); this.drag.last = a; this.drag.r = r;
    });
    const up = () => { this.drag = null; };
    this.input.on('pointerup', up); this.input.on('pointerupoutside', up); 
    this.game.events.on('blur', up);
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,W,A,S,D');
    this.input.keyboard.on('keydown-M', () => this.toggleSound());
    this.input.keyboard.on('keydown-SPACE', (e) => { e.preventDefault(); this.ui.advance(); });
    this.input.keyboard.on('keydown-ENTER', () => this.ui.advance());
  }
  canDrag() { return ['title', 'night', 'epilogue', 'free'].includes(this.phase); }
  toggleSound() { this.muted = !this.muted; this.sound.mute = this.muted; this.save.mute = this.muted; this.store(); this.ui.refreshSound(); }

  // ---------------------------------------------------------------- saving
  load_() {
    this.save = { night: 0, won: {}, score: {}, done: false };
    try { Object.assign(this.save, JSON.parse(localStorage.getItem(SAVE) || '{}')); } catch { /* private window: play on without it */ }
  }
  store() { try { localStorage.setItem(SAVE, JSON.stringify(this.save)); } catch { /* fine */ } }

  // ---------------------------------------------------------------- what the nights use
  h(a) { return height(a); }
  level(a) { return this.sea.at(a); }
  play(k, x) { this.snd.play(k, x); }
  place(key, deg, o) { const t = new Thing(this, key, deg, { depth: 4, scale: ['whale', 'margaret', 'rowboat', 'surfer', 'bell', 'castle', 'tables', 'turtle', 'nest', 'mush'].includes(key) ? 1.14 : 1.12, ...o }); this.things.push(t); this.night.push(t); return t; }
  remove(t) { t.destroy(); this.things = this.things.filter((q) => q !== t); }
  reskin(t, key) { t.skin(key); }
  fade(t) { this.tweens.add({ targets: t.img, alpha: 0, duration: 500, onComplete: () => this.remove(t) }); }
  put(t, deg, mode) { t.a = deg * D; t.mode = mode; t.r = R + height(t.a); t.vr = t.va = 0; t.alt = 0; t.held = false; t.roof = false; t.spin = 0; }
  say(at, text, dur) { this.ui.bubble(typeof at === 'number' ? { a: at * D, r: R + height(at * D), tall: 26 } : at, text, dur); }
  xy(a, r) { return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; }
  splash(a, n = 8) { const [x, y] = this.xy(a, R + Math.max(this.level(a), height(a)) + 3); this.pDrop.emitParticleAt(x, y, n); this.play('splash', Math.min(1, n / 14)); }
  puff(a) { const [x, y] = this.xy(a, R + height(a) + 10); this.pDust.emitParticleAt(x, y, 14); }
  shard(a) { const [x, y] = this.xy(a + (Math.random() - 0.5) * 0.1, R + height(a) + 9); this.pShard.emitParticleAt(x, y, 2); }
  ring(t) { this.rings.push({ t, age: 0 }); }
  spout(t) { const [x, y] = this.xy(t.a + (t.flip ? -0.03 : 0.03), t.r + 24 * t.scale); this.pDrop.emitParticleAt(x, y, 9); this.play('splash', 0.3); }
  cone(a, m = this) { return smooth(CONE * 1.2, CONE * 0.8, Math.abs(wrap(m.phi - a))); }
  lit(a) { return Math.abs(wrap(this.phi - a)) < CONE; }
  shine(a) { return Math.max(0, Math.cos(wrap(this.phi - a) * 1.25)) * (0.45 + 0.55 * this.near) * (Math.abs(wrap(this.phi - a)) < 70 * D ? 1 : 0); }
  lightAt(a) { let l = this.cone(a) * (0.75 + 0.25 * this.near); if (this.moon2) l = Math.max(l, this.cone(a, this.moon2)); return l; }
  get near() { return clamp((RMAX - this.mr) / (RMAX - RMIN), 0, 1); }
  get A() { const t = this.near; return 9 + 10 * t + 19 * t * t * t; }
  get lift() { return smooth(339, 327, this.mr); }

  // ---------------------------------------------------------------- the running of the nights
  reset() {
    for (const t of this.night) if (!t.dead) t.destroy();
    this.things = this.things.filter((t) => !t.dead); this.night = []; this.reqs = []; this.rings = [];
    for (const [k, d] of Object.entries(HOMES)) { const t = this.folk[k]; t.a = d * D; t.alt = 0; t.img.setVisible(true); t.gone = false; }
    this.put(this.cow, 299.5, 'ground'); this.sheep.forEach((s) => this.put(s, s.home, 'ground')); this.put(this.duck, 240, 'float');
    this.homes.forEach((t) => { t.glow = 1; });
    this.moon2 = null; this.moonB.setVisible(false); this.goal = null; this.drag = null; this.hold = false; this.ending = 0; this.clock = 0;
    this.dawnTo = 0; this.ambientTo = 0; this.lookAt(null); this.ui.clear();
  }

  title() { this.reset(); this.phase = 'title'; this.ui.title(); }

  startNight(i) {
    this.reset();
    if (i >= NIGHTS.length) return this.epilogue();
    this.index = i; const n = (this.cur = NIGHTS[i]);
    this.phase = 'letters'; this.hold = true; this.length = n.time;
    this.goal = { phi: n.start[0] * D, r: n.start[1] };
    for (const [k, v] of Object.entries(n.at || {})) { if (v == null) { this.folk[k].gone = true; } else this.folk[k].a = v * D; }
    this.reqs = n.build(this).map((r) => Object.assign(r, { state: 'open', since: 0 }));
    const letters = n.letters.map((l) => ({ to: 'To the Moon', ...l }));
    if (i === 0) letters.unshift(FIRST);
    this.ui.letters(letters, `Night ${i + 1}`, 'Begin the night', () => this.beginNight());
  }

  beginNight() {
    this.phase = 'night'; this.hold = false; this.goal = null; this.clock = 0; this.lookAt(null); this.ambientTo = 0;
    this.ui.night(this.index, this.cur, this.reqs);
  }

  settle(r, s) {
    if (r.state !== 'open') return;
    r.state = s; r.since = 0; this.play(s === 'done' ? 'good' : 'bad');
    this.mood = s === 'done' ? 'grin' : 'oh'; this.moodT = 2.2;
  }
  get ready() { return this.reqs.length && this.reqs.every((r) => r.keep || r.state !== 'open'); }

  endNight() {
    if (this.phase !== 'night') return;
    this.phase = 'dawn'; this.drag = null;
    for (const r of this.reqs) if (r.state === 'open') r.state = r.dawn ? r.dawn() : r.keep ? 'done' : 'lost';
    this.hold = true; this.dawnTo = 1; this.play('dawn'); this.ui.clear();
    for (const r of this.reqs) { this.save.won[r.id] = r.state === 'done'; if (r.score) this.save.score[r.id] = r.score(); }
    this.save.night = Math.max(this.save.night, this.index + 1); this.store();
    this.time.delayedCall(2300, () => {
      if (this.phase !== 'dawn') return;
      this.phase = 'morning'; this.ambientTo = 0.4;
      const val = (v) => (typeof v === 'function' ? v() : v);
      const src = this.cur.letters;
      const letters = this.reqs.map((r) => {
        const o = r.state === 'done' ? r.win : r.lose; const base = src.find((l) => l.who === r.who) || src[0];
        return { to: 'To the Moon', who: o.who || r.who, from: o.from || base.from, look: val(o.look), body: val(o.body), sign: o.sign, stamp: r.state === 'done' ? 'WITH THANKS' : 'COMPLAINT' };
      });
      this.ui.letters(letters, 'Morning post', this.index === NIGHTS.length - 1 ? 'One more night' : 'Next night', () => this.startNight(this.index + 1), this.reqs.some((r) => r.state !== 'done') ? () => this.startNight(this.index) : null);
    });
  }

  epilogue() {
    this.index = 7; this.cur = LAST_NIGHT; this.phase = 'epilogue'; this.clock = 0; this.homes.forEach((t) => { t.glow = 0; });
    const won = (k) => !!this.save.won[k];
    for (const t of Object.values(this.folk)) t.gone = true;
    this.people = LAST_NIGHT.people(won).map((p) => {
      const t = this.place(p.key, p.deg, { mode: 'fixed', depth: 3.3 });
      if (p.pal) this.place(p.pal, p.deg - 4.6, { mode: 'fixed', depth: 3.3 });
      return { ...p, t, seen: 0 };
    });
    this.place('whale', 240, { mode: 'float', draft: 5, pull: 0.1, float: 3 }); this.place('whale', 231, { mode: 'float', draft: 5, pull: 0.1, float: 2, scale: 0.65 });
    this.ui.night(7, LAST_NIGHT, []);
  }

  finale() {
    this.phase = 'return'; this.drag = null;
    this.moon2 = { phi: this.phi + Math.PI * 0.6, r: 740, A: 10 }; this.moonB.setVisible(true);
    this.play('dawn'); this.people.forEach((p, i) => { p.t.cheer = 5 + i * 0.13; });
    this.time.delayedCall(4200, () => {
      const w = Object.values(this.save.won).filter(Boolean).length; const total = 13;
      this.save.done = true; this.store();
      this.ui.letters([LAST(w, total, this.save.score.turtles)], 'The last letter', 'Stay up a while', () => { this.phase = 'free'; this.ui.fin(); }, null, true);
    });
  }

  lookAt(deg) {
    if (deg == null) { this.viewTo = { z: 1, rot: 0, wx: 640, wy: 400, ox: 0, oy: 0 }; return; }
    const a = deg * D, [x, y] = this.xy(a, R + height(a) + 14);
    this.viewTo = { z: 2.7, rot: -a, wx: x, wy: y, ox: 285, oy: 95 };
    this.ambientTo = 0.55;
  }

  // ---------------------------------------------------------------- simulation, fixed rate
  moveMoon(dt) {
    let ta = null, tr = null;
    if (this.drag) {
      const lead = clamp(this.drag.target - this.phi, -2.6, 2.6); this.drag.target = this.phi + lead; ta = this.drag.target; tr = clamp(this.drag.r, RMIN, RMAX);
    } else if (this.goal) { ta = this.phi + wrap(this.goal.phi - this.phi); tr = this.goal.r; }
    if (this.phase === 'return') { ta = this.phi; tr = 350; }
    let acc = -1.5 * this.vphi, ar = -4 * this.vmr;
    if (ta != null) { acc = clamp((ta - this.phi) * 15, -12.5, 12.5) - 5.2 * this.vphi; ar = (tr - this.mr) * 26 - 8.6 * this.vmr; }
    if (this.canDrag()) {
      const k = this.keys, L = k.LEFT.isDown || k.A.isDown, Rr = k.RIGHT.isDown || k.D.isDown, U = k.UP.isDown || k.W.isDown, Dn = k.DOWN.isDown || k.S.isDown;
      if (L !== Rr) { acc += (Rr ? 1 : -1) * 4.4; this.touched = true; }
      if (U !== Dn) { ar += (Dn ? -1 : 1) * 420; this.touched = true; }
    }
    this.vphi = clamp(this.vphi + acc * dt, -2.75, 2.75); this.vmr += ar * dt;
    this.phi += this.vphi * dt; this.mr += this.vmr * dt;
    if (this.mr < RMIN) { this.mr = RMIN; this.vmr = Math.max(0, this.vmr); } if (this.mr > RMAX) { this.mr = RMAX; this.vmr = Math.min(0, this.vmr); }
    if (this.moon2) { const m = this.moon2; m.phi += (this.phase === 'free' ? 0.16 : 0.02) * dt; m.r += (348 - m.r) * Math.min(1, dt * 0.9); }
  }

  moveThing(t, dt) {
    if (t.cheer > 0) { t.cheer -= dt; t.hop += dt * 9; if (t.cheer <= 0) t.hop = 0; }
    t.bump = Math.max(0, t.bump - dt);
    if (t.mode === 'fixed') { t.r = R + height(t.a) + t.alt; return; }
    const d = wrap(this.phi - t.a), can = t.loose && !this.hold && this.phase !== 'dawn';
    const power = t.heavy ? smooth(0.55, 0.95, this.lift) : this.lift;
    const held = can && power > (t.held ? 0.12 : 0.3) && Math.abs(d) < (t.held ? 15 : 9) * D;
    if (held && !t.held) { if (t.mode !== 'air') { t.mode = 'air'; t.vr = 12; this.play(t.key === 'cow' ? 'moo' : t.key === 'sheep' ? 'baa' : t.key === 'duck' ? 'quack' : 'whale'); this.play('zap'); if (t.key === 'whale') this.say(t, 'ooOOOo!'); } t.roof = false; t.alt = 0; }
    t.held = held;
    if (t.mode === 'air') {
      const top = this.mr - (t.heavy ? 52 : 45);
      if (held) { t.vr += ((top - t.r) * 9 * power - t.vr * 4.6) * dt; t.va += (d * 13 - t.va * 4.4) * dt; t.spin += (Math.sin(this.time_ * 1.7 + t.a) * 0.3 - t.spin) * dt * 2; }
      else { t.vr -= 190 * dt; t.va -= t.va * 0.7 * dt; t.spin += t.va * dt * 1.5; }
      t.r += t.vr * dt; t.a += t.va * dt;
      const g = height(t.a), wl = this.level(t.a), floor = R + Math.max(g, wl - t.float);
      if (t.r < floor && (!held || t.vr <= 0)) {
        t.r = floor;
        if (!held) {
          if (wl - g > t.draft) { t.mode = 'float'; this.splash(t.a, t.heavy ? 34 : 13); if (t.key === 'cow') this.play('moo'); }
          else if (t.heavy) { t.va = (g > 0 && wrap(t.a - 265 * D) < 0 ? -1 : 1) * 0.12; t.vr = 30; this.play('bump'); } // whales bounce until wet
          else { t.mode = 'ground'; this.puff(t.a); this.play('bump'); }
          t.spin = 0; if (t.mode !== 'air') t.vr = t.va = 0;
        } else t.vr = 0;
      }
      return;
    }
    const depth = this.level(t.a) - height(t.a);
    if (t.mode === 'ground') {
      t.r = R + height(t.a) + t.alt;
      if (depth > (t.wade || 10) && !t.roof) t.mode = 'float';
      return;
    }
    // afloat
    let acc = 0;
    if (!this.hold || t === this.duck) { acc = 0.027 * this.A * Math.sin(2 * d) * t.pull; if (this.moon2) acc += 0.027 * this.moon2.A * Math.sin(2 * wrap(this.moon2.phi - t.a)) * t.pull; }
    t.va += (acc - 1.5 * t.va) * dt;
    const dir = Math.sign(t.va) || 1, fa = t.a + dir * t.half * D;
    const front = this.level(fa) - height(fa);
    const climbing = t.climb && height(fa) < this.level(fa) + t.climb;
    if (depth < t.draft && !t.climb) { t.va *= 0.8; if (Math.abs(acc) > 0.05) t.bump = 0.4; if (front < t.draft) t.va = 0; }
    else if (front < t.draft && !climbing) { if (Math.abs(t.va) > 0.06) { this.play('bump', 0.6); } if (Math.abs(acc) > 0.04) t.bump = 0.4; t.va = 0; }
    t.a += t.va * dt;
    if (t.climb && depth < t.draft) { t.mode = 'ground'; t.va = 0; }
    if (Math.abs(t.va) > 0.03 && !['duck', 'surfer'].includes(t.key)) t.flip = t.va < 0;
    t.r = R + Math.max(this.level(t.a), height(t.a) + 1) - t.float;
  }

  tick(dt) {
    this.time_ += dt;
    this.moveMoon(dt);
    const pulls = [{ phi: this.phi, A: this.A }]; if (this.moon2) pulls.push({ phi: this.moon2.phi, A: this.moon2.A * smooth(700, 360, this.moon2.r) });
    this.sea.step(dt, pulls);
    for (const t of this.things) this.moveThing(t, dt);
    if (this.phase === 'night') {
      this.clock += dt;
      for (const r of this.reqs) { r.since += dt; if (r.state === 'open') { const s = r.tick(dt); if (s) this.settle(r, s); } }
      if (this.clock >= this.length) this.endNight();
    }
    if (this.phase === 'epilogue') {
      for (const p of this.people) {
        if (p.seen >= 1) continue;
        if (this.lit(p.t.a) && Math.abs(this.vphi) < 1.1) { p.seen += dt * 1.6; if (p.seen >= 1) { p.t.cheer = 1.6; this.say(p.t, p.line, 5); this.play('good'); this.homes.forEach((h) => { if (Math.abs(wrap(h.a - p.t.a)) < 14 * D) h.glow = 1; }); this.last = this.time_; } }
      }
      if (this.people.every((p) => p.seen >= 1) && this.time_ > this.last + 5) this.finale();
    }
    for (const g of this.rings) g.age += dt; this.rings = this.rings.filter((g) => g.age < 2.4);
  }

  gossip() {
    // people notice things, whatever else is going on
    if (!this.canDrag() || this.phase === 'epilogue') return;
    const say = (id, at, lines, gap = 14) => { if ((this.cool[id] || 0) > this.time_) return; this.cool[id] = this.time_ + gap; this.say(at, lines[Math.floor(Math.random() * lines.length)]); };
    if (this.level(352 * D) > 23) { say('wet', 352, ['My socks.', 'Not again.', 'The rug!'], 16); }
    if (this.level(174 * D) > 23) say('pub', 172, ['Mind the carpet!', 'Pints up, lads.'], 20);
    if (Math.abs(this.vphi) > 2.2) { this.fast = (this.fast || 0) + 1; if (this.fast > 150) { say('fast', 339, ['Is it meant to do that?', 'I feel ill.'], 30); this.fast = 0; } } else this.fast = 0;
    if (this.cow.mode === 'air' && this.cow.held && this.index !== 4) say('cow', this.cow, ['Moo?'], 12);
    if (this.duck.held) say('duck', this.duck, ['Quack.'], 12);
  }

  update(_, delta) {
    const dt = Math.min(0.1, delta / 1000);
    this.acc += dt; while (this.acc >= STEP) { this.tick(STEP); this.acc -= STEP; }
    this.gossip();
    const e = 1 - Math.exp(-dt * 3.2);
    this.dawn += (this.dawnTo - this.dawn) * (1 - Math.exp(-dt * (this.dawnTo ? 1.4 : 2.6))); this.ambient += (this.ambientTo - this.ambient) * e;
    const v = this.view, to = this.viewTo; for (const k of ['z', 'wx', 'wy', 'ox', 'oy']) v[k] += (to[k] - v[k]) * e; v.rot += wrap(to.rot - v.rot) * e;
    const cam = this.cameras.main, c = Math.cos(-v.rot), s = Math.sin(-v.rot);
    cam.setZoom(this.k * v.z).setRotation(v.rot).centerOn(v.wx - (c * v.ox - s * v.oy) / v.z, v.wy - (s * v.ox + c * v.oy) / v.z);
    this.draw(dt);
    this.snd.update(this.sea.energy, this.near, this.index + 1);
    this.input.setDefaultCursor(this.canDrag() ? (this.drag ? 'grabbing' : 'grab') : 'default');
  }

  // ---------------------------------------------------------------- drawing
  draw(dt) {
    const T = this.time_, warm = this.phase === 'night' ? Math.max(this.dawn, smooth(this.length - 16, this.length + 6, this.clock) * 0.6) : this.dawn;
    this.cameras.main.setBackgroundColor(mix(0x0d1533, 0xe9a58a, warm * 0.85));
    this.sky.setTint(mix(0x2c4a94, 0xffd9a8, warm)); this.sun.setAlpha(warm);
    this.stars.setAlpha(1 - warm * 0.95).setRotation(T * 0.006);
    for (const q of this.twinkle) q.setAlpha(q.a0 * (0.7 + 0.3 * Math.sin(T * 2 + q.x)));
    const amb = Math.max(this.ambient, warm * 0.8);

    // the surface, per slice
    const top = [], lit = [], px = [], py = [];
    for (let i = 0; i <= N; i++) {
      const j = i % N, a = (j / N) * TAU;
      top[i] = R + this.sea.eta[j] + Math.sin(a * 23 + T * 1.7) * 0.8 + Math.sin(a * 41 - T * 2.3) * 0.5;
      lit[i] = Math.max(this.lightAt(a), amb * 0.75); px[i] = SIN[i]; py[i] = -COS[i];
    }
    const g = this.gSea; g.clear();
    const fan = (off, col) => { g.fillStyle(col, 1); for (let i = 0; i < N; i++) g.fillTriangle(CX, CY, CX + px[i] * (top[i] - off), CY + py[i] * (top[i] - off), CX + px[i + 1] * (top[i + 1] - off), CY + py[i + 1] * (top[i + 1] - off)); };
    const band = (gg, i, r0a, r1a, r0b, r1b) => {
      const x0 = CX + px[i] * r0a, y0 = CY + py[i] * r0a, x1 = CX + px[i] * r1a, y1 = CY + py[i] * r1a, x2 = CX + px[i + 1] * r1b, y2 = CY + py[i + 1] * r1b, x3 = CX + px[i + 1] * r0b, y3 = CY + py[i + 1] * r0b;
      gg.fillTriangle(x0, y0, x1, y1, x2, y2); gg.fillTriangle(x0, y0, x2, y2, x3, y3);
    };
    fan(0, mix(0x2a6394, 0x5d9fb5, warm)); fan(13, mix(0x20507f, 0x4c8ca6, warm)); fan(29, mix(0x183f6c, 0x3e7995, warm));
    for (let i = 0; i < N; i++) {
      g.fillStyle(mix(0x35759f, 0x9ed9d6, lit[i]), 1); band(g, i, top[i] - 6, top[i], top[i + 1] - 6, top[i + 1]);
      g.fillStyle(mix(0x7fb4cf, 0xffffff, lit[i]), 1); band(g, i, top[i] - 1.6, top[i], top[i + 1] - 1.6, top[i + 1]);
      if (lit[i] > 0.5 && i % 2) { const tw = Math.sin(i * 7.3 + T * 3.1); if (tw > 0.55) { g.fillStyle(0xfff6d8, (tw - 0.55) * 1.8 * lit[i]); const q = top[i] - 5 - ((i * 37) % 20); band(g, i, q - 1, q, q - 1, q); } }
    }
    const L = this.gLand; L.clear();
    if (!this.hh) this.hh = SIN.map((_, i) => height((i / N) * TAU));
    for (let i = 0; i < N; i++) {
      const h0 = this.hh[i], h1 = this.hh[i + 1]; if (h0 < 5 && h1 < 5) continue;
      const w0 = clamp((h0 - 3) / 8, 0, 1) * 5, w1 = clamp((h1 - 3) / 8, 0, 1) * 5;
      L.fillStyle(mix(0x3f6a5c, 0xaed07c, lit[i]), 1); band(L, i, R + h0 - w0, R + h0 + 0.6, R + h1 - w1, R + h1 + 0.6);
    }
    const F = this.gFront; F.clear();
    for (let i = 0; i < N; i++) {
      const b0 = R + this.hh[i], b1 = R + this.hh[i + 1]; const lo0 = Math.max(b0, top[i] - 16), lo1 = Math.max(b1, top[i + 1] - 16);
      if (top[i] > lo0 && top[i + 1] > lo1) { F.fillStyle(mix(0x35759f, 0x9ed9d6, lit[i]), 0.5); band(F, i, lo0, top[i], lo1, top[i + 1]); }
    }

    // people, buildings, boats
    for (const t of this.things) {
      const bob = t.mode === 'float' ? Math.sin(T * 2.1 + t.a * 9) * 0.05 : 0;
      const slope = t.mode === 'float' ? clamp(((this.level(t.a + 0.03) - this.level(t.a - 0.03)) / 0.06 / R) * -0.9, -0.6, 0.6) : 0;
      const hop = Math.abs(Math.sin(t.hop)) * 2, r = t.r + hop + (t.mode === 'float' ? Math.sin(T * 1.9 + t.a * 7) * 0.8 : 0), sh = t.shake ? Math.sin(T * 60) * 0.7 : 0;
      const x = CX + r * Math.sin(t.a) + sh, y = CY - r * Math.cos(t.a);
      const l = Math.max(this.lightAt(t.a), amb);
      t.img.setPosition(x, y).setRotation(t.a + bob + slope + t.spin + (t.bump > 0 ? 0.1 : 0)).setTint(mix(0xa8b2da, 0xffffff, l)).setFlipX(!!t.flip).setVisible(!t.gone).setDepth(t.mode === 'air' ? 7.5 : t.depth);
      if (t.win) t.win.setPosition(x, y).setRotation(t.a).setAlpha(t.glow * (1 - warm * 0.8)).setVisible(!t.gone);
    }

    this.drawMoon(dt, warm);
    this.drawFx(T, warm);
    this.drawDial(T);
  }

  drawMoon(dt, warm) {
    const [x, y] = this.xy(this.phi, this.mr), near = this.near, m = this.moon, T = this.time_;
    const B = this.gBeam; B.clear();
    const beam = (mo, r, power) => {
      const [mx, my] = this.xy(mo.phi, r); const n = 24;
      for (let i = 0; i < n; i++) {
        const a0 = mo.phi + ((i / n) * 2 - 1) * CONE * 1.18, a1 = mo.phi + (((i + 1) / n) * 2 - 1) * CONE * 1.18, c0 = this.cone((a0 + a1) / 2, mo) * power;
        B.fillStyle(0xffe6a8, 0.17 * c0); const [x0, y0] = this.xy(a0, R + 4), [x1, y1] = this.xy(a1, R + 4); B.fillTriangle(mx, my, x0, y0, x1, y1);
      }
    };
    const pw = (0.85 - near * 0.3) * (1 - warm * 0.8); beam(this, this.mr, pw);
    if (this.moon2) beam(this.moon2, this.moon2.r, smooth(500, 360, this.moon2.r));
    // when low enough to lift things, show the lifting
    const lift = this.lift; if (lift > 0.02 && this.phase !== 'letters') {
      for (let k = 0; k < 3; k++) {
        const q = (T * 0.7 + k / 3) % 1, w = lerp(9, 5, q) * D, base = R + Math.max(height(this.phi), this.level(this.phi)), rr = lerp(base + 2, this.mr - 26, q);
        B.lineStyle(1.6, 0xfff3cc, Math.sin(q * Math.PI) * 0.4 * lift); B.beginPath();
        for (let i = 0; i <= 8; i++) { const a = this.phi + (i / 8 - 0.5) * 2 * w, [ax, ay] = this.xy(a, rr); if (i) B.lineTo(ax, ay); else B.moveTo(ax, ay); } B.strokePath();
      }
      if (Math.random() < lift * dt * 30) { const a = this.phi + (Math.random() - 0.5) * 0.3, [ax, ay] = this.xy(a, R + Math.max(height(a), this.level(a)) + Math.random() * 40); this.pMote.emitParticleAt(ax, ay, 1); }
    }
    const [gx, gy] = this.xy(this.phi, R + Math.max(height(this.phi), this.level(this.phi)) - 4); this.pool.setPosition(gx, gy).setScale(0.8).setAlpha((0.34 - near * 0.14) * (1 - warm * 0.7));

    this.moodT = Math.max(0, (this.moodT || 0) - dt); this.blink -= dt; if (this.blink < -0.13) this.blink = 2 + Math.random() * 3;
    const face = (c, px, py, phi, mood, shut) => {
      c.setPosition(px, py); const lx = -Math.sin(phi), ly = Math.cos(phi);
      c.e1.setPosition(-7.4 + lx * 2.6, -3 + ly * 2.4).setTexture(shut ? 'blink' : 'eye'); c.e2.setPosition(7.4 + lx * 2.6, -3 + ly * 2.4).setTexture(shut ? 'blink' : 'eye');
      c.m.setPosition(lx * 2.4, 6.6 + ly * 2.2).setTexture('m_' + mood);
    };
    const mood = this.moodT > 0 ? this.mood : lift > 0.4 ? 'oh' : Math.abs(this.vphi) > 1.9 ? 'grin' : this.drag ? 'flat' : 'smile';
    face(m, x, y, this.phi, mood, this.blink < 0); m.setRotation(-this.view.rot + clamp(this.vphi * 0.14, -0.4, 0.4));
    m.halo.setAlpha((0.5 - near * 0.2) * (1 - warm * 0.6)).setScale(0.95 - near * 0.2);
    m.shade.setTexture('phase' + (this.phase === 'title' ? (this.save.done ? 7 : Math.min(7, this.save.night)) : Math.min(7, this.index)));
    if (this.moon2) { const [x2, y2] = this.xy(this.moon2.phi, this.moon2.r); face(this.moonB, x2, y2, this.moon2.phi, 'smile', this.blink > 1 && this.blink < 1.13); this.moonB.setRotation(-this.view.rot); }
  }

  drawFx(T) {
    const g = this.gFx; g.clear();
    for (const q of this.rings) for (let k = 0; k < 3; k++) { const u = q.age - k * 0.35; if (u < 0 || u > 1.6) continue; const [x, y] = this.xy(q.t.a, q.t.r + 12); g.lineStyle(2.5, 0xffe3a0, 1 - u / 1.6); g.strokeCircle(x, y, 8 + u * 75); }
    if (this.phase === 'epilogue') for (const p of this.people) if (p.seen < 1) { const [x, y] = this.xy(p.t.a, p.t.r + 36 + Math.sin(T * 2.4 + p.deg) * 2); g.fillStyle(0xf6ecd2, 0.9); g.fillCircle(x, y, 3.4); g.lineStyle(2, 0xf6ecd2, 0.35); g.strokeCircle(x, y, 7); }
    if (this.phase !== 'night') return;
    this.reqs.forEach((r, i) => {
      if (r.state !== 'open' && r.since > 1.8) return;
      const a = r.actor(), dark = 0x1b2140;
      if (r.dest && r.state === 'open') {
        const d = r.dest * D, sp = wrap(d - a), n = Math.floor(Math.abs(sp) / (4 * D)), rr = R + 52, off = (T * 0.8) % 1;
        for (let k = 0; k < n; k++) { const u = (k + off) / n, [x, y] = this.xy(a + sp * u, rr); g.fillStyle(r.color, 0.95 * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) + 0.05); g.fillCircle(x, y, 2.2); }
        const base = R + Math.max(height(d), 0), P = (da, dr) => this.xy(d + da, base + dr); const [x0, y0] = P(0, 0), [x1, y1] = P(0, 38), [x2, y2] = P(0.062, 31 + Math.sin(T * 4) * 1.5), [x3, y3] = P(0, 24);
        g.lineStyle(4, dark, 1); g.lineBetween(x0, y0, x1, y1); g.lineStyle(2, 0xf6ecd2, 1); g.lineBetween(x0, y0, x1, y1);
        g.fillStyle(r.color, 1); g.fillTriangle(x1, y1, x2, y2, x3, y3); g.lineStyle(1.4, dark, 1); g.strokeTriangle(x1, y1, x2, y2, x3, y3);
      }
      const src = this.things.find((t) => t.a === a && !t.gone), rBase = src ? src.r + src.tall * src.scale : R + height(a) + 36;
      let rp = Math.max(rBase + 6, R + 46) + Math.sin(T * 3 + i) * 1.5; if (src?.held) rp = src.r - 17; else if (rp > R + 84) rp = R + 84;
      const [x, y] = this.xy(a, rp), [tx, ty] = this.xy(a, rp - 15), [bx, by] = this.xy(a - 0.022, rp - 6), [cx, cy] = this.xy(a + 0.022, rp - 6);
      const col = r.state === 'open' ? r.color : r.state === 'done' ? 0x5fc2a0 : 0x8c8fa8;
      g.fillStyle(dark, 1); g.fillCircle(x, y, 10.5); g.fillStyle(col, 1); g.fillTriangle(tx, ty, bx, by, cx, cy); g.fillCircle(x, y, 8.4);
      if (r.state === 'open') { g.fillStyle(dark, 1); g.fillCircle(x, y, 5.6); g.lineStyle(3, 0xf6ecd2, 1); g.beginPath(); g.arc(x, y, 3.8, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(r.prog(), 0.02, 0.999)); g.strokePath(); }
      else { g.lineStyle(2.4, 0xffffff, 1); if (r.state === 'done') { g.lineBetween(x - 4, y, x - 1, y + 3.4); g.lineBetween(x - 1, y + 3.4, x + 4.4, y - 3.4); } else { g.lineBetween(x - 3.4, y - 3.4, x + 3.4, y + 3.4); g.lineBetween(x + 3.4, y - 3.4, x - 3.4, y + 3.4); } }
    });
  }

  drawDial() {
    // the night, kept in the middle of the world where you are already looking
    const g = this.gFx, on = this.phase === 'night'; this.dialText.setVisible(on); this.dialSub.setVisible(on); if (!on) return;
    const u = clamp(this.clock / this.length, 0, 1), late = this.length - this.clock < 15;
    g.fillStyle(0x1b1b38, 1); g.fillCircle(CX, CY, 58); g.lineStyle(6, 0x4a4468, 1); g.strokeCircle(CX, CY, 58);
    if (u < 0.999) { g.lineStyle(6, late ? 0xe8725c : 0xf8ecc6, 1); g.beginPath(); g.arc(CX, CY, 58, -Math.PI / 2 + TAU * u, Math.PI * 1.5); g.strokePath(); }
    const min = Math.floor(21 * 60 + u * 8.5 * 60), hh = Math.floor(min / 60) % 24, mm = Math.floor((min % 60) / 10) * 10;
    const s = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')}`; if (this.dialText.text !== s) this.dialText.setText(s);
    const q = late ? 'nearly dawn' : hh >= 12 ? 'evening' : 'small hours'; if (this.dialSub.text !== q) this.dialSub.setText(q);
  }
}

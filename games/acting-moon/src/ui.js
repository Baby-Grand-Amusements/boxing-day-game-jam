import Phaser from 'phaser';
import { ORIGIN } from './art.js';
import { NIGHTS } from './nights.js';
import { clamp, wrap } from './planet.js';

const FONT = 'Averia Serif Libre, Georgia, serif';
const INK = '#2a2744', CREAM = '#f6ecd2', DIM = '#b9bfd8';
const PAPER = 0xf6ecd2, DARK = 0x1b2140, CORAL = 0xe8725c, MINT = 0x5fc2a0;

export class Ui extends Phaser.Scene {
  constructor() { super('ui'); }

  create() {
    this.w = this.scene.get('world');
    this.root = this.add.container(0, 0); this.bubbles = this.add.container(0, 0); this.bar = this.add.container(0, 0);
    this.cards = []; this.talk = []; this.next = null;
    this.buildBar();
    this.scale.on('resize', () => this.rescale());
    this.rescale();
    this.w.title();
  }
  rescale() {
    const w = this.scale.width, h = this.scale.height; this.k = Math.min(w / 1280, h / 800);
    this.cameras.main.setSize(w, h).setZoom(this.k).centerOn(640, 400);
    const each = (c) => c.list.forEach((o) => { if (o.list) each(o); else if (o.setResolution) o.setResolution(this.res); });
    each(this.root); each(this.bubbles); each(this.bar);
  }
  get res() { return clamp(this.k * 1.15, 1, 3); }

  // ---------------------------------------------------------------- pieces
  text(x, y, s, size, o = {}) { return this.add.text(x, y, s, { fontFamily: FONT, fontSize: size, color: INK, lineSpacing: size * 0.16, padding: { x: 2, y: 3 }, ...o }).setResolution(this.res); }
  paper(w, h, o = {}) {
    const g = this.add.graphics(); g.fillStyle(0x0a0f26, 0.35); g.fillRoundedRect(4, 6, w, h, 5); g.fillStyle(o.fill ?? PAPER, 1); g.fillRoundedRect(0, 0, w, h, 5);
    if (!o.plain) { g.lineStyle(1.5, 0xd9c79c, 1); g.strokeRoundedRect(6, 6, w - 12, h - 12, 3); } return g;
  }
  portrait(key, size, color) {
    const c = this.add.container(0, 0), g = this.add.graphics(); g.fillStyle(DARK, 1); g.fillCircle(0, 0, size / 2 + 3); g.fillStyle(color ?? 0x7fa8c4, 1); g.fillCircle(0, 0, size / 2); g.fillStyle(0xdfe9df, 1); g.fillCircle(0, 0, size / 2 - 4); c.add(g);
    if (key === 'moon') { c.add(this.add.image(0, 0, 'moon').setScale(size / 250)); for (const s of [-1, 1]) c.add(this.add.image(s * size * 0.13, -size * 0.04, 'eye').setScale(size / 330)); c.add(this.add.image(0, size * 0.13, 'm_smile').setScale(size / 290)); return c; }
    const o = ORIGIN[key], s = Math.min((size * 0.86) / o.w, (size * 0.8) / o.h) * 1.12;
    c.add(this.add.image(0, size * 0.33, key).setOrigin(o.ox, o.oy).setScale(o.scale * s)); return c;
  }
  button(x, y, label, fn, o = {}) {
    const c = this.add.container(x, y), t = this.text(0, 0, label, o.size || 23, { fontStyle: 'bold', color: o.quiet ? CREAM : INK }).setOrigin(0.5), w = o.w || t.width + 44, h = o.h || 50;
    const g = this.add.graphics(), paint = (over) => {
      g.clear(); if (o.quiet) { g.fillStyle(DARK, over ? 0.95 : 0.7); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2); g.lineStyle(2, 0xf6ecd2, over ? 1 : 0.5); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2); return; }
      g.fillStyle(DARK, 1); g.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, h / 2); g.fillStyle(over ? 0xffd676 : 0xf0b541, 1); g.fillRoundedRect(-w / 2, -h / 2 + (over ? 1 : 0), w, h, h / 2);
    };
    paint(false); c.add([g, t]); c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on('pointerover', () => paint(true)); c.on('pointerout', () => paint(false)); c.on('pointerup', () => { this.w.play('click'); fn(); });
    c.fn = fn; c.w = w; return c;
  }

  buildBar() {
    const icon = (x, draw, fn, tip) => {
      const c = this.add.container(x, 34), g = this.add.graphics(), t = this.text(0, 30, tip, 15, { color: CREAM }).setOrigin(0.5, 0).setAlpha(0);
      const paint = (o) => { g.clear(); g.fillStyle(DARK, 0.75); g.fillCircle(0, 0, 20); g.lineStyle(1.6, 0xf6ecd2, o ? 1 : 0.4); g.strokeCircle(0, 0, 20); g.lineStyle(2.4, 0xf6ecd2, 1); g.fillStyle(0xf6ecd2, 1); draw(g); };
      paint(false); c.add([g, t]); c.setSize(44, 44).setInteractive({ useHandCursor: true }); c.on('pointerover', () => { paint(true); t.setAlpha(1); }); c.on('pointerout', () => { paint(false); t.setAlpha(0); }); c.on('pointerup', fn); c.paint = () => paint(false); this.bar.add(c); return c;
    };
    this.bSound = icon(1240, (g) => { g.fillRect(-10, -4, 5, 8); g.fillTriangle(-6, -4, 1, -10, 1, 10); g.fillTriangle(-6, -4, -6, 4, 1, 10); if (this.w.muted) { g.lineBetween(5, -5, 12, 5); g.lineBetween(12, -5, 5, 5); } else { g.beginPath(); g.arc(1, 0, 7, -0.8, 0.8); g.strokePath(); g.beginPath(); g.arc(1, 0, 12, -0.8, 0.8); g.strokePath(); } }, () => this.w.toggleSound(), 'Sound (M)');
    this.bRetry = icon(1190, (g) => { g.beginPath(); g.arc(0, 0, 8.5, -0.9, 4.2); g.strokePath(); g.fillTriangle(1, -11, 11, -9, 4, -1); }, () => this.w.startNight(this.w.index), 'Redo night');
    this.bHome = icon(1140, (g) => { g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -9); g.lineTo(9, 0); g.strokePath(); g.fillRect(-6, 0, 12, 8); }, () => this.w.title(), 'Title');
  }
  refreshSound() { this.bSound.paint(); }

  clear() {
    this.tweens.killAll(); this.root.removeAll(true); this.bubbles.removeAll(true); this.talk = []; this.cards = []; this.next = null; this.finish = null; this.hint = null;
    this.bRetry.setVisible(false); this.bHome.setVisible(false);
  }
  advance() { if (this.next) { const f = this.next; this.next = null; this.w.play('click'); f(); } }

  // ---------------------------------------------------------------- title
  title() {
    const w = this.w, save = w.save, r = this.root; this.clear();
    const a = this.text(50, 84, 'Acting', 92, { fontStyle: 'bold', color: CREAM }), b = this.text(50, 172, 'Moon', 124, { fontStyle: 'bold', color: '#f8dc8c' });
    const s = this.text(56, 340, "The Moon is on leave.\nYou're the temp.", 28, { color: CREAM });
    r.add([a, b, s]);
    const n = save.done ? 0 : Math.min(save.night, 7);
    const go = this.button(0, 490, n ? `Carry on: night ${n + 1}` : 'Start the first night', () => w.startNight(n), { size: 25, h: 58 }); go.x = 56 + go.w / 2; r.add(go); this.next = () => w.startNight(n);
    r.add(this.text(56, 540, 'Or just drag the moon about. That is allowed.', 18, { color: DIM }));
    if (save.night > 0) {
      r.add(this.text(56, 610, 'Any night again', 17, { color: DIM }));
      for (let i = 0; i <= Math.min(7, save.night); i++) {
        const c = this.add.container(76 + i * 41, 658), m = this.add.image(0, 0, 'moon').setScale(0.145), ph = this.add.image(0, 0, 'phase' + i).setScale(0.145), t = this.text(0, 0, String(i + 1), 17, { fontStyle: 'bold' }).setOrigin(0.5);
        c.add([m, ph, t]); if (i < 3) t.setColor('#ffffff'); c.setSize(38, 38).setInteractive({ useHandCursor: true }); c.on('pointerover', () => c.setScale(1.18)); c.on('pointerout', () => c.setScale(1)); c.on('pointerup', () => { w.play('click'); w.startNight(i); }); r.add(c);
      }
    }
    this.dragHint();
  }
  dragHint() {
    const w = this.w; if (w.touched) return;
    const c = this.add.container(0, 0), g = this.add.graphics(), t = this.text(0, 0, 'Hold and drag', 19, { fontStyle: 'bold', color: CREAM }).setOrigin(0.5);
    c.add([g, t]); this.root.add(c); this.hint = { c, g, t };
  }

  // ---------------------------------------------------------------- letters
  letters(list, head, last, done, retry, final) {
    this.clear(); this.bHome.setVisible(true);
    const show = (i) => {
      this.root.removeAll(true); const l = list[i], W = 500, c = this.add.container(44, 0); this.root.add(c); this.w.play('paper');
      this.w.lookAt(l.look ?? null);
      const items = []; let y = 26;
      items.push(this.text(30, y, `${head}${list.length > 1 ? `   ${i + 1} of ${list.length}` : ''}`, 17, { color: '#8b7f73' })); y += 42;
      items.push(this.text(30, y, l.to === 'To the Moon' ? 'Dear Moon,' : l.to + ',', 25, { fontStyle: 'bold' })); y += 48;
      const body = this.text(30, y, l.body.replace(/^Dear Moon\. /, ''), 22, { wordWrap: { width: W - 60 } }); items.push(body); y += body.height + 14;
      const sign = this.text(30, y, l.sign, 24, { fontStyle: 'italic', wordWrap: { width: W - 60 } }); items.push(sign); y += sign.height + 6;
      if (l.ps) { const ps = this.text(30, y, 'P.S. ' + l.ps, 19, { wordWrap: { width: W - 60 }, color: '#5a5170' }); items.push(ps); y += ps.height + 8; }
      if (l.note) {
        const n = this.text(46, y + 18, l.note, 19, { wordWrap: { width: W - 92 }, color: '#234a63' }), g = this.add.graphics(); g.fillStyle(0xcfe3df, 1); g.fillRoundedRect(28, y + 6, W - 56, n.height + 48, 5);
        const nh = this.text(46, y + 14, 'From the Moon\'s handbook', 16, { fontStyle: 'bold', color: '#234a63' }); n.y = y + 38; items.push(g, nh, n); y += n.height + 60;
      }
      y += l.stamp ? 30 : 16; const face = this.portrait(l.who, 78); face.setPosition(W - 66, 62); items.push(face);
      c.add(this.paper(W, y)); c.add(items);
      if (l.stamp) {
        const good = l.stamp !== 'COMPLAINT', st = this.add.container(W - 118, y - 46).setAngle(-9), col = good ? 0x3d8f74 : 0xc4453f, g = this.add.graphics(), t = this.text(0, 0, l.stamp, 23, { fontStyle: 'bold', color: good ? '#3d8f74' : '#c4453f' }).setOrigin(0.5); g.lineStyle(3, col, 1); g.strokeRoundedRect(-t.width / 2 - 10, -21, t.width + 20, 42, 4);
        st.add([g, t]); c.add(st); st.setScale(2).setAlpha(0); this.tweens.add({ targets: st, scale: 1, alpha: 0.92, delay: 420, duration: 160, ease: 'Quad.easeIn', onComplete: () => this.w.play('stamp') });
      }
      const top = Math.max(20, (800 - y - 80) / 2); c.y = top + 50; c.alpha = 0; this.tweens.add({ targets: c, y: top, alpha: 1, duration: 320, ease: 'Cubic.easeOut' });
      const end = i === list.length - 1, fn = () => (end ? done() : show(i + 1));
      const b = this.button(0, top + y + 44, end ? last : 'Next letter', fn); b.x = 44 + b.w / 2; this.root.add(b); this.next = fn;
      if (end && retry) { const q = this.button(0, top + y + 44, 'Try that night again', retry, { quiet: true, size: 19 }); q.x = 44 + b.w + 16 + q.w / 2; this.root.add(q); }
      void final;
    };
    show(0);
  }

  // ---------------------------------------------------------------- during a night
  night(i, n, reqs) {
    this.clear(); this.bHome.setVisible(true); this.bRetry.setVisible(true); const r = this.root;
    r.add([this.text(32, 26, `Night ${i + 1}`, 19, { color: DIM }), this.text(32, 48, n.title, 32, { fontStyle: 'bold', color: CREAM })]);
    let y = 112;
    this.cards = reqs.map((q, j) => {
      const c = this.add.container(28, y), goal = this.text(88, 38, q.goal, 20, { fontStyle: 'bold', wordWrap: { width: 238 } }), H = goal.height + 84;
      const p = this.portrait(q.who, 54, q.color); p.setPosition(46, 48);
      const st = this.text(88, 38 + goal.height, '', 17, { color: '#5a5170', wordWrap: { width: 250 } }), g = this.add.graphics();
      c.add([this.paper(348, H, { plain: true }), this.text(88, 13, q.name, 16, { color: '#8b7f73' }), goal, st, p, g]); c.x = -360; this.tweens.add({ targets: c, x: 28, duration: 420, delay: j * 130, ease: 'Cubic.easeOut' });
      r.add(c); y += H + 16; return { q, c, st, goal, g, H, was: 'open' };
    });
    y += 6; const tip = this.text(32, y, n.tip, 19, { color: CREAM, lineSpacing: 6 }); r.add(tip);
    r.add(this.text(32, 742, 'Drag, or arrow keys. Near is stronger.', 17, { color: DIM }));
    this.tipY = y + tip.height + 46;
    this.dragHint();
  }
  fin() {
    this.clear(); this.bHome.setVisible(true); const r = this.root;
    r.add([this.text(32, 44, 'Two Moons', 40, { fontStyle: 'bold', color: CREAM }), this.text(32, 104, "The night is long and there's\nno post. Do as you like.", 21, { color: CREAM })]);
    const b = this.button(0, 214, 'Start again', () => { this.w.save.night = 7; this.w.title(); }, { quiet: true, size: 19 }); b.x = 32 + b.w / 2; r.add(b);
  }

  // ---------------------------------------------------------------- talking
  bubble(at, text, dur) {
    this.talk.filter((t) => t.at.a === at.a || t.at === at).forEach((t) => { t.life = 0; });
    const c = this.add.container(0, 0).setAlpha(0), t = this.text(0, 0, text, 18, { fontStyle: 'bold', align: 'center', wordWrap: { width: 230 } }).setOrigin(0.5), g = this.add.graphics(), w = t.width + 22, h = t.height + 10;
    g.fillStyle(DARK, 1); g.fillRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 12); g.fillStyle(0xfffaf0, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, 10); c.add([g, t]);
    this.bubbles.add(c); this.talk.push({ c, at, life: dur || 2 + text.length * 0.045, w, h, age: 0 });
  }

  update(_, delta) {
    const dt = Math.min(0.1, delta / 1000), w = this.w;
    const project = (a, r) => { const [x, y] = w.xy(a, r), v = w.view, c = Math.cos(v.rot), s = Math.sin(v.rot), dx = (x - v.wx) * v.z, dy = (y - v.wy) * v.z; return [640 + v.ox + c * dx - s * dy, 400 + v.oy + s * dx + c * dy]; };
    for (const t of this.talk) {
      t.life -= dt; t.age += dt; const r = Math.max(t.at.r + (t.at.tall || 24) + 22, 0), [x, y] = project(t.at.a, r), sx = Math.sin(t.at.a + w.view.rot), cy = Math.cos(t.at.a + w.view.rot);
      const off = wrap(t.at.a - w.phi); let ox = 0, oy = 0;
      if (Math.abs(off) < 0.36 && w.phase !== 'letters' && w.phase !== 'morning') { const q = ((off < 0 ? -1 : 1) * (Math.abs(cy) * t.w * 0.5 + Math.abs(sx) * t.h * 0.5 + 34)); ox = cy * q; oy = sx * q; } // step aside for the moon
      t.ox = t.ox === undefined ? ox : t.ox + (ox - t.ox) * Math.min(1, dt * 6); t.oy = t.oy === undefined ? oy : t.oy + (oy - t.oy) * Math.min(1, dt * 6);
      t.c.setPosition(clamp(x + sx * t.w * 0.5 + t.ox, 410 + t.w / 2, 1268 - t.w / 2), clamp(y - cy * t.h * 0.5 + t.oy, 12 + t.h / 2, 788 - t.h / 2)).setScale(Math.min(1, t.age * 7)).setAlpha(clamp(t.life * 4, 0, 1));
      if (t.life <= 0) t.c.destroy();
    }
    this.talk = this.talk.filter((t) => t.life > 0);

    for (const k of this.cards) {
      const s = k.q.state, label = s === 'open' ? k.q.text() : s === 'done' ? 'Done. They will write.' : 'Oh well. They will write.'; if (k.st.text !== label) k.st.setText(label);
      if (k.goal.text !== k.q.goal) { k.goal.setText(k.q.goal); this.tweens.add({ targets: k.goal, alpha: { from: 0, to: 1 }, duration: 350 }); }
      const p = s === 'done' ? 1 : s === 'lost' ? 0 : clamp(k.q.prog(), 0, 1), col = s === 'done' ? MINT : s === 'lost' ? CORAL : k.q.color, y = k.H - 18; k.g.clear(); k.g.fillStyle(0xdccfae, 1); k.g.fillRoundedRect(88, y, 240, 7, 3.5); if (p > 0.03) { k.g.fillStyle(col, 1); k.g.fillRoundedRect(88, y, 240 * p, 7, 3.5); }
      if (s !== k.was) { k.was = s; this.tweens.add({ targets: k.c, scale: { from: 1.06, to: 1 }, duration: 300 }); const ic = this.add.graphics(); ic.fillStyle(DARK, 1); ic.fillCircle(68, 68, 14); ic.fillStyle(col, 1); ic.fillCircle(68, 68, 12); ic.lineStyle(3, 0xffffff, 1); if (s === 'done') { ic.lineBetween(62, 68, 67, 73); ic.lineBetween(67, 73, 75, 63); } else { ic.lineBetween(63, 63, 73, 73); ic.lineBetween(73, 63, 63, 73); } k.c.add(ic); }
    }
    if (w.phase === 'night' && w.ready && !this.finish) { this.finish = this.button(0, Math.min(this.tipY, 700), 'Let the sun come up', () => w.endNight()); this.finish.x = 32 + this.finish.w / 2; this.root.add(this.finish); this.next = () => w.endNight(); }

    if (this.hint) {
      if (w.touched) { this.hint.c.destroy(); this.hint = null; } else {
        const T = w.time_, [x, y] = project(w.phi, w.mr), { g, t } = this.hint; g.clear(); g.lineStyle(3, 0xf6ecd2, 0.55 + 0.4 * Math.sin(T * 4)); g.strokeCircle(x, y, 32 + Math.sin(T * 4) * 3);
        for (const s of [-1, 1]) { const q = [-0.2, -0.245, -0.2].map((d, i) => project(w.phi + s * (Math.abs(d)), w.mr + (i - 1) * 9)); g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.lineTo(...q[2]); g.strokePath(); }
        t.setPosition(clamp(x + (x > 800 ? 100 : -100), 470, 1190), y > 400 ? y + 34 : y - 34);
      }
    }
  }
}

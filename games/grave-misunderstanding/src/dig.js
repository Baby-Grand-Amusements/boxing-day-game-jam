import Phaser from 'phaser';
import { CLIENTS, ITEMS, RULES } from './items.js';
import { PIT } from './geom.js';
import { readGrave, VERDICT } from './reader.js';
import { needGhost, needEpoch, coverCanvas } from './art.js';
import { GraveView, stage, img, label, panel, button, pop, F } from './view.js';
import { save, persist, learn } from './store.js';
import { corner, go } from './common.js';
import { sfx, music } from './audio.js';
import { PX, PY } from './bury.js';

export class Dig extends Phaser.Scene {
  constructor() { super('Dig'); }
  create({ i, items, pose }) {
    this.leaving = false; this.notes = null; this.i = i; this.client = CLIENTS[i]; const cl = this.client; this.stageName = 'time';
    this.args = { i, items, pose }; this.R = readGrave(items, pose, cl); needGhost(this, cl); stage(this); music(cl.last ? 'quiet' : 'museum');
    img(this, 640, 400, 'digsite'); img(this, PX, PY, 'pit');
    const v = this.view = new GraveView(this, PX, PY); v.pose(structuredClone(pose));
    for (const it of this.R.rotted) { if (ITEMS[it.id].left) continue; const s = (['photo', 'letters', 'book'].includes(it.id) ? this.add.image(it.x, it.y, 'stainrect').setScale((0.5 * it.w) / 76, (0.5 * it.h) / 88) : this.add.image(it.x, it.y, 'stain').setScale(0.5 * Math.max(0.8, it.w / 90))).setRotation(it.rot); s._z = 20; v.c.add(s); }
    for (const it of this.R.solid) v.item(it).setTint(0xf1e4cc);
    for (const s of [0, 1]) v.hold(s, this.R.solid.some((q) => q.s.slot === 'hand' && q.s.side === s)); v.sort();
    if (this.textures.exists('cover')) this.textures.remove('cover');
    this.cov = this.textures.addCanvas('cover', coverCanvas(PIT.w, PIT.h)); this.cover = this.add.image(PX, PY, 'cover'); this.cells = new Set();
    // people
    this.ghost = img(this, 150, 690, `g_${cl.id}_calm`).setScale(0.4); this.tweens.add({ targets: this.ghost, y: '+=9', duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.prof = img(this, 1160, 670, 'prof').setScale(0.46); this.pim = img(this, 985, 712, 'pim').setScale(0.46);
    corner(this, 14, 30); this.hint = label(this, 1085, 60, '', 23, { ox: 0.5, align: 'center', wrap: 320, style: '700' });
    this.brush = img(this, 0, 0, 'brush').setDepth(80).setVisible(false).setAngle(28);
    this.time3000(cl);
    this.input.on('pointerdown', (p, over) => { if (!over.length && !this.notes) this.press(p); }); this.input.on('pointermove', (p) => { if (this.stageName === 'brush') { this.brush.setPosition(p.worldX + 12, p.worldY - 26).setVisible(true); if (p.isDown && !this.notes) this.rub(p.worldX, p.worldY, true); } });
    this.input.keyboard.on('keydown-SPACE', () => this.press()); this.input.keyboard.on('keydown-ENTER', () => this.press());
  }
  time3000(cl) {
    this.ep = this.add.container(0, 0).setDepth(200); const first = save.digs < 1, step = first ? 1050 : 720;
    const yb = this.add.container(640, 400).setDepth(210); const g = this.add.graphics(); g.fillStyle(0xfbf3df, 1); g.fillRoundedRect(-260, -95, 520, 190, 20); g.lineStyle(4, 0x2d1b20); g.strokeRoundedRect(-260, -95, 520, 190, 20);
    const yr = label(this, 0, -36, '2026', 76, { font: F.head, ox: 0.5, oy: 0.5 }), cp = label(this, 0, 42, 'A grave.', 26, { ox: 0.5, oy: 0.5, style: '700', align: 'center', wrap: 480 }); yb.add([g, yr, cp]); this.yb = yb;
    this.skipT = label(this, 640, 760, 'Click to skip ahead', 20, { ox: 0.5, oy: 0.5, color: '#fbf3df', style: '800' }).setDepth(220); this.skipT.setStroke('#2d1b20', 5);
    const bg = img(this, 640, 400, 'grass'); this.ep.add(bg); const p2 = img(this, PX, PY, 'pit'); this.ep.add(p2); const m = this.add.graphics(); m.fillStyle(0x6d4433, 1); m.fillRoundedRect(PX - 266, PY - 354, 532, 708, 24); this.ep.add(m);
    let last = 2026; this.timers = [];
    cl.epochs.forEach(([k, y, t], n) => {
      needEpoch(this, k);
      this.timers.push(this.time.delayedCall(600 + n * step, () => { const im = img(this, 640, -420, 'ep_' + k); this.ep.add(im); this.tweens.add({ targets: im, y: 400, duration: 300, ease: 'Bounce.Out' }); sfx('epoch'); const o = { v: last }; last = y; this.tweens.add({ targets: o, v: y, duration: 330, onUpdate: () => yr.setText(String(Math.round(o.v))) }); cp.setText(t); this.cameras.main.shake(120, 0.002); }));
    });
    this.timers.push(this.time.delayedCall(600 + cl.epochs.length * step + 150, () => this.arrive()));
  }
  arrive() {
    if (this.stageName !== 'time') return; this.stageName = 'arriving'; this.timers.forEach((t) => t.remove()); save.digs++; persist(); this.skipT.destroy();
    this.yb.list[1].setText('5026'); this.yb.list[2].setText('Somebody has a trowel.'); sfx('epoch');
    this.tweens.add({ targets: this.ep, alpha: 0, duration: 350 }); this.tweens.add({ targets: this.yb, alpha: 0, scale: 0.8, delay: 750, duration: 250, onComplete: () => { this.ep.destroy(); this.yb.destroy(); this.stageName = 'brush'; this.hint.setText('Hold and drag to brush off three thousand years.'); this.auto = button(this, 1085, 170, 200, 44, 'Let Pim do it', () => this.pimBrush(), { size: 19, fill: 0xf2b33d, color: '#2d1b20' }); } });
  }
  rub(x, y, snd) {
    const lx = x - PX + PIT.w / 2, ly = y - PY + PIT.h / 2; const c = this.cov.context, R = 64; c.globalCompositeOperation = 'destination-out';
    const from = this.lastRub || { x: lx, y: ly }, d = Math.hypot(lx - from.x, ly - from.y), n = Math.max(1, Math.ceil(d / 18));
    for (let k = 1; k <= n; k++) { const X = from.x + (lx - from.x) * k / n, Y = from.y + (ly - from.y) * k / n, g = c.createRadialGradient(X, Y, R * 0.55, X, Y, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); for (let gx = 0; gx < 12; gx++) for (let gy = 0; gy < 16; gy++) if (Math.hypot(gx * 45 + 22 - X, gy * 45 + 22 - Y) < R * 0.8) this.cells.add(gx * 100 + gy); }
    c.globalCompositeOperation = 'source-over'; this.cov.refresh(); this.lastRub = { x: lx, y: ly };
    if (snd && d > 14) { sfx('brush'); if (Math.random() < 0.6 && Math.abs(lx - 270) < 270) { const f = this.add.image(x, y, 'fleck').setTint(0xc08a58).setScale(0.6).setDepth(60); this.tweens.add({ targets: f, x: x + Phaser.Math.Between(-50, 50), y: y + Phaser.Math.Between(-50, 30), alpha: 0, duration: 380, onComplete: () => f.destroy() }); } }
    if (this.cells.size > 192 * 0.58) this.uncovered();
  }
  pimBrush() {
    if (this.stageName !== 'brush') return; this.stageName = 'auto'; this.auto.destroy(); this.lastRub = null; this.brush.setVisible(true); const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: 1300, onUpdate: () => { if (this.stageName !== 'auto') return; const k = o.t * 5, x = PX - 200 + 400 * Math.abs(((k % 2) + 2) % 2 - 1), y = PY - 320 + o.t * 640; this.brush.setPosition(x + 12, y - 26); this.rub(x, y, true); }, onComplete: () => this.uncovered() });
  }
  uncovered() {
    if (this.stageName !== 'brush' && this.stageName !== 'auto') return; this.stageName = 'reveal'; this.auto?.destroy(); this.hint.setText(''); this.tweens.add({ targets: this.cover, alpha: 0, duration: 450 }); this.tweens.add({ targets: this.brush, alpha: 0, duration: 200 }); sfx('rule');
    this.list = []; this.n = -1; this.beats = [...this.R.findings];
    if (this.R.gentle) { const l = this.beats[this.beats.length - 1]; this.beats.push({ ...l, quiet: true, pim: 'So there was somebody else.', prof: '...', rule: null }, { ...l, quiet: true, pim: "What shall I put on the label?", prof: "Just say what's there, Pim. You're better at that than I am.", rule: null }); }
    this.time.delayedCall(650, () => { this.stageName = 'find'; this.go2 = label(this, 620, 782, '', 19, { ox: 0.5, oy: 0.5, style: '800', color: '#fbf3df' }).setDepth(90); this.go2.setStroke('#2d1b20', 5); this.nextFind(); });
  }
  press(p) {
    if (this.leaving) return;
    if (this.notes) return;
    if (this.stageName === 'time') this.arrive();
    else if (this.stageName === 'brush') { if (p) { this.lastRub = null; this.rub(p.worldX, p.worldY, true); } else this.pimBrush(); }
    else if (this.stageName === 'find') { if (this.pending) { const f = this.pending; this.pending.t.remove(); this.pending = null; f.run(); } else this.nextFind(); }
  }
  bubble(y, who, str) {
    const t = label(this, 936, y + 12, str, 21, { wrap: 310 }).setDepth(71), h = t.height + 24; const nm = label(this, 936, y - 9, who, 15, { style: '800', color: '#fbf3df' }).setDepth(72); const nb = this.add.graphics().setDepth(71); nb.fillStyle(who === 'Pim' ? 0xb0452c : 0x23756f, 1); nb.fillRoundedRect(929, y - 10, nm.width + 14, 24, 8);
    t.y += 8; const g = panel(this, 918, y, 344, h + 8, 0xffffff).setDepth(70); return { all: [t, g, nm, nb], h: h + 8 };
  }
  nextFind() {
    this.n++; this.cur?.forEach((o) => o.destroy()); this.cur = [];
    const f = this.beats[this.n]; if (!f) return go(this, 'Museum', this.args);
    this.go2.setText('');
    if (!f.quiet) {
      sfx('flag'); this.focus?.forEach((o) => o.destroy());
      const span = f.group ? (f.kind === 'ring' ? 500 : Math.max(120, ...f.group.map((a) => Math.hypot(a.x - f.x, a.y - f.y) * 2 + 90))) : f.kind === 'none' ? 440 : f.kind === 'rot' ? 136 : f.it ? Math.max(f.it.w, f.it.h) + 44 : 120;
      const ring = img(this, PX + f.x, PY + f.y, 'dashring').setDepth(20); const sc = span / 184 / 2; ring.setScale(sc, f.kind === 'ring' ? sc * 1.32 : sc); this.tweens.add({ targets: ring, scaleX: ring.scaleX * 1.05, scaleY: ring.scaleY * 1.05, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.focus = [ring];
      const flg = img(this, PX + f.x + 18, PY + f.y - 34, 'flag').setDepth(22), num = label(this, PX + f.x + 21, PY + f.y - 46, String(this.n + 1), 18, { font: F.head, ox: 0.5, oy: 0.5, color: '#fbf3df' }).setDepth(23); pop(this, flg); flg.y -= 40; this.tweens.add({ targets: flg, y: '+=40', duration: 260, ease: 'Bounce.Out' });
      this.time.delayedCall(10, () => num.setAlpha(1));
      const targets = f.group ? f.group : f.it ? [f.it] : []; for (const q of targets) { const im = this.view.items.get(q.uid); if (im) this.tweens.add({ targets: im, scale: 0.56, duration: 160, yoyo: true }); }
    }
    const a = this.bubble(28, 'Pim', f.pim); this.cur.push(...a.all); sfx('talkPim'); this.tweens.add({ targets: this.pim, y: '-=10', duration: 90, yoyo: true, repeat: 1 });
    const run = () => {
      const b = this.bubble(28 + a.h + 28, 'The Professor', f.prof); this.cur.push(...b.all); sfx('talkProf'); this.tweens.add({ targets: this.prof, y: '-=8', duration: 110, yoyo: true, repeat: 1 });
      let y = 28 + a.h + 28 + b.h + 16;
      if (!f.quiet) this.jot(f);
      if (learn(f.rule)) { const r = RULES.find((q) => q[0] === f.rule); const t = label(this, 936, y + 8, 'Noted: ' + r[1], 19, { wrap: 310, style: '800' }).setDepth(71); const g = panel(this, 918, y, 344, t.height + 16, 0xf2b33d).setDepth(70); this.cur.push(t, g); this.time.delayedCall(220, () => sfx('rule')); }
      this.go2.setText(this.n + 1 < this.beats.length ? 'Click to go on' : 'Click to visit the museum');
      const want = this.client.wishes.map((w) => (w[0] === 'MONSTER2' ? 'MONSTER' : w[0])); const good = this.R.gentle ? f.claim === 'PAIR' : want.includes(f.claim) || this.client.sandbox; this.ghost.setTexture(`g_${this.client.id}_${good ? 'happy' : this.R.gentle ? 'calm' : f.claim || f.kind === 'rot' ? 'talk' : 'calm'}`);
    };
    const t = this.time.delayedCall(this.R.gentle ? 1200 : 750, () => { this.pending = null; run(); }); this.pending = { t, run };
  }
  jot(f) {
    const lean = this.R.gentle; const y = 62 + this.list.length * (lean ? 50 : 76); const c = this.add.container(0, 0).setDepth(30); const v = this.R.gentle ? '' : f.claim ? VERDICT[f.claim] : f.kind === 'rot' ? 'Not important.' : 'No comment.';
    c.add(panel(this, 16, y, 296, lean ? 40 : 66)); c.add(label(this, 30, y + (lean ? 7 : v ? 6 : 20), `${this.list.length + 1}. ${f.label}`, 17, { style: '700', color: '#6d4433' })); const l = c.list[1]; if (l.width > 274) l.setFontSize(Math.max(13, Math.floor(17 * 274 / l.width)));
    if (v) c.add(label(this, 30, y + 29, v, 23, { font: F.head, color: f.claim ? '#b0452c' : '#8d7f73' })); c.x = -330; this.tweens.add({ targets: c, x: 0, duration: 240, ease: 'Back.Out' }); sfx('stamp'); this.list.push(c);
  }
}

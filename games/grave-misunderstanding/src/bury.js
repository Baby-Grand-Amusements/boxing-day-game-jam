import Phaser from 'phaser';
import { CLIENTS, ITEMS } from './items.js';
import { PIT, HEAD, SHOULDER, HIP, ARM, LEG, freshPose, rot, dist, clamp, boxDist, reach } from './geom.js';
import { slotOf, claimOf, SLOT_NAME, readGrave } from './reader.js';
import { needGhost, needEpoch } from './art.js';
import { GraveView, stage, img, label, panel, button, pop, F } from './view.js';
import { save, layouts, fails, knows } from './store.js';
import { corner, go } from './common.js';
import { sfx, music } from './audio.js';

export const PX = 620, PY = 404;
const BL = { x: 905, y: 22, w: 360, h: 566 };
const MEANS = { RULER: ['head', 'a crown'], WARRIOR: ['weapon', 'a weapon'], CONQUEROR: ['feet', 'a defeated enemy'], MONSTER: ['body', 'part of the body'], FEAST: ['drink', 'a feast'], HOLY: ['mask', 'something holy'], LOVED: ['chest', 'much loved'], FEARED: ['far', 'feared'], PAIR: ['pair', "somebody else's"] };

export class Bury extends Phaser.Scene {
  constructor() { super('Bury'); }
  create({ i = 0 }) {
    this.leaving = false; this.notes = null; this.filling = false;
    this.client = CLIENTS[i]; const cl = this.client;
    needGhost(this, cl); stage(this); this.cameras.main.fadeIn(250, 45, 27, 32); music(cl.last ? 'quiet' : 'bury');
    img(this, 640, 400, 'grass');
    this.pit = img(this, PX, PY, 'pit');
    this.input.mouse?.disableContextMenu();

    // left: who, and what they want
    corner(this, 14, 30);
    let y = 62;
    const nm = label(this, 32, y + 12, cl.name, 27, { font: F.head }); const jb = label(this, 32, y + 46, cl.job, 18, { color: '#6d4433' });
    let wy = y + 82; const ws = [];
    if (cl.wishes.length) { ws.push(label(this, 32, wy, cl.wishes.length > 1 ? 'WISHES' : 'WISH', 14, { style: '800', color: '#b0452c' })); wy += 23; }
    for (const [, t] of cl.wishes) { const g = this.add.graphics(); g.lineStyle(2.5, 0x2d1b20); g.strokeRoundedRect(33, wy + 5, 15, 15, 4); ws.push(g); const l = label(this, 57, wy, t, 19, { style: '700', wrap: 240, gap: -2 }); ws.push(l); wy += l.height + 1; }
    const card = panel(this, 16, y, 302, wy - y + 8); card.setDepth(-1); card.setDepth(0); [nm, jb, ...ws].forEach((o) => o.setDepth(1));
    const failed = fails[cl.id] || 0;
    const talk = failed && this.lastHint?.[cl.id] ? this.lastHint[cl.id] : cl.speech;
    const tx = label(this, 32, 0, talk, 20, { wrap: 270 });
    const by = Math.max(wy + 24, 516 - tx.height - 20); tx.y = by + 10;
    panel(this, 16, by, 302, tx.height + 20, 0xffffff, { tail: [150, by + tx.height + 20, 'down'] }).setDepth(0); tx.setDepth(1);
    this.ghost = img(this, 152, 664, `g_${cl.id}_calm`).setScale(0.5 * 0.98);
    if (cl.look.hair === 'tophat') { this.ghost.setScale(0.42); this.ghost.y = 672; }
    this.tweens.add({ targets: this.ghost, y: '+=10', duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // right: the blanket
    this.drawBlanket();
    label(this, BL.x + BL.w / 2, 600, 'Drag things into the grave.\nDrag the bones to pose them.\nTo turn something: scroll, Q or E, or its handle.', 18, { align: 'center', ox: 0.5, wrap: 370, style: '700' });
    this.fillBtn = button(this, 1126, 732, 262, 62, 'Fill it in', () => this.fillIn(), { size: 30 });
    button(this, 943, 732, 78, 50, 'Undo\nall', () => this.reset(), { size: 16, fill: 0xfbf3df, color: '#2d1b20' }).text.setAlign('center').setLineSpacing(-3);

    // the body, and the junk
    this.view = new GraveView(this, PX, PY); this.view.c.setDepth(10);
    const old = layouts[cl.id];
    this.pose = old ? structuredClone(old.pose) : freshPose();
    this.items = cl.items.map((id, n) => { const d = ITEMS[id]; return { uid: n, id, w: d.w, h: d.h, x: 0, y: 0, rot: 0, in: false, stick: null, ...(old ? structuredClone(old.items[n]) : {}) }; });
    this.pages = Math.ceil(this.items.length / (cl.sandbox ? 12 : 8)); this.page = 0;
    for (const it of this.items) { const im = this.view.item(it); im.it = it; }
    this.view.pose(this.pose); this.layoutHome(true); this.refreshHolds(); this.view.sort();

    this.turn = img(this, 0, 0, 'turn').setDepth(30).setVisible(false);
    this.chip = this.add.container(0, 0).setDepth(60).setVisible(false); this.chipBg = this.add.graphics(); this.chipA = label(this, 0, 0, '', 18, { style: '800', ox: 0.5 }); this.chipB = label(this, 0, 20, '', 17, { ox: 0.5, color: '#b0452c', style: '700' }); this.chip.add([this.chipBg, this.chipA, this.chipB]);
    this.sel = null; this.drag = null; this.hover = null; this.known = new Set(this.groupKeys());

    this.input.on('pointerdown', (p) => this.down(p)); this.input.on('pointermove', (p) => this.move(p)); this.input.on('pointerup', () => this.up()); this.input.on('pointerupoutside', () => this.up());
    this.input.on('gameout', () => { if (!this.drag) this.setHover(null); });
    this.input.on('wheel', (p, o, dx, dy) => { const it = this.drag?.it || (this.hover?.it?.in && this.hover.it); if (it && !this.notes) this.turnBy(it, clamp(dy, -60, 60) * 0.0035); });
    this.keys = this.input.keyboard.addKeys('Q,E');
    this.input.keyboard.on('keydown-ESC', () => { if (this.notes) { this.notes.destroy(); this.notes = null; } });
  }

  drawBlanket() {
    const g = this.add.graphics(), n = 9, cw = BL.w / n, rows = 14, ch = BL.h / rows;
    g.fillStyle(0x2d1b20, 0.2); g.fillRoundedRect(BL.x + 5, BL.y + 8, BL.w, BL.h, 10);
    g.fillStyle(0xfbf3df, 1); g.fillRoundedRect(BL.x, BL.y, BL.w, BL.h, 10);
    g.fillStyle(0xe8583a, 0.28); for (let a = 0; a < n; a += 2) g.fillRect(BL.x + a * cw, BL.y, cw, BL.h); for (let b = 0; b < rows; b += 2) g.fillRect(BL.x, BL.y + b * ch, BL.w, ch);
    g.lineStyle(3.5, 0x2d1b20); g.strokeRoundedRect(BL.x, BL.y, BL.w, BL.h, 10);
    if (this.client.sandbox) {
      this.pageTxt = label(this, BL.x + BL.w / 2, BL.y + BL.h - 26, '', 18, { ox: 0.5, oy: 0.5, style: '800' }).setDepth(2);
      const flip = (d) => { this.page = (this.page + d + this.pages) % this.pages; sfx('paper'); this.layoutHome(true); };
      button(this, BL.x + 60, BL.y + BL.h - 26, 84, 34, 'Back', () => flip(-1), { size: 17, fill: 0xfbf3df, color: '#2d1b20' }).setDepth(2);
      button(this, BL.x + BL.w - 60, BL.y + BL.h - 26, 84, 34, 'More', () => flip(1), { size: 17, fill: 0xfbf3df, color: '#2d1b20' }).setDepth(2);
    }
  }
  layoutHome(snap) {
    const sb = this.client.sandbox, cols = sb ? 3 : 2, per = sb ? 12 : 8, n = this.items.length, rows = sb ? 4 : Math.ceil(n / 2);
    const H = BL.h - (sb ? 56 : 10), cw = BL.w / cols, ch = H / rows;
    this.items.forEach((it, k) => {
      const q = k % per, page = Math.floor(k / per), s = Math.min(1, (cw - 26) / it.w, (ch - 18) / it.h);
      it.home = { x: BL.x + cw * ((q % cols) + 0.5) - PX, y: BL.y + 5 + ch * (Math.floor(q / cols) + 0.5) - PY, s, page };
      const im = this.view.items.get(it.uid);
      if (!it.in && this.drag?.it !== it) { it.x = it.home.x; it.y = it.home.y; it.rot = 0; if (snap) { im.setPosition(it.x, it.y).setScale(0.5 * s).setRotation(0); } im.setVisible(!sb || page === this.page); }
    });
    if (this.pageTxt) this.pageTxt.setText(`${this.page + 1} of ${this.pages}`);
  }

  // --- handling
  at(p) { return { x: p.worldX - PX, y: p.worldY - PY }; }
  pick(q) {
    let best = null, area = 1e9;
    for (const it of this.items) {
      if (!it.in && this.client.sandbox && it.home.page !== this.page) continue;
      const s = it.in ? 1 : it.home.s, t = { ...it, w: it.w * s, h: it.h * s }, pad = it.w * it.h < 3600 ? 12 : 3;
      if (boxDist(t, q) <= pad && it.w * it.h < area) { best = it; area = it.w * it.h; }
    }
    // the hand itself moves the arm, even when it's holding something
    if (best?.in && typeof best.stick?.k === 'number' && best.w * best.h > 2000 && dist(q, this.view.p[best.stick.k].hand) < 21) return { arm: best.stick.k };
    if (best) return { it: best };
    const seg = (a, b) => { const l = dist(a, b) || 1, t = clamp(((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / (l * l), 0, 1); return Math.hypot(q.x - a.x - (b.x - a.x) * t, q.y - a.y - (b.y - a.y) * t); };
    let limb = null, d = 21;
    for (const s of [0, 1]) {
      const a = reach(SHOULDER[s], this.pose.hands[s], ARM, this.pose.hands[s].s), l = reach(HIP[s], this.pose.feet[s], LEG, this.pose.feet[s].s);
      const hd = Math.min(seg(SHOULDER[s], a.mid) + 5, seg(a.mid, a.end), Math.max(0, dist(q, this.view.p[s].hand) - 20)); if (hd < d) { d = hd; limb = { arm: s }; }
      const fd = Math.min(seg(HIP[s], l.mid) + 4, seg(l.mid, l.end), Math.max(0, dist(q, this.view.p[s].foot) - 20)); if (fd < d) { d = fd; limb = { leg: s }; }
    }
    const h = this.pose.head; if (Math.hypot((q.x - h.x) / 48, (q.y - h.y) / 60) < 1 && d > 8) return { head: true };
    return limb;
  }
  setHover(h) {
    const same = h && this.hover && h.it === this.hover.it && h.arm === this.hover.arm && h.leg === this.hover.leg && h.head === this.hover.head;
    if (same || (!h && !this.hover)) return;
    this.tint(this.hover, 0xffffff); this.hover = h; this.tint(h, 0xffe08a); this.input.manager.canvas.style.cursor = h ? 'grab' : 'default';
  }
  tint(h, c) {
    if (!h) return; const v = this.view;
    if (h.it) { v.items.get(h.it.uid).setTint(c === 0xffffff ? c : 0xfff0c0); return; }
    const l = h.head ? [v.head] : h.arm !== undefined ? [v.p[h.arm].uarm, v.p[h.arm].farm, v.p[h.arm].hand] : [v.p[h.leg].thigh, v.p[h.leg].shin, v.p[h.leg].foot];
    l.forEach((i) => i.setTint(c));
  }
  down(p) {
    if (this.notes || this.filling || this.leaving) return;
    const q = this.at(p);
    if (this.turn.visible && Math.hypot(p.worldX - this.turn.x, p.worldY - this.turn.y) < 22) { const it = this.sel; this.drag = { turn: it, a0: Math.atan2(q.y - it.y, q.x - it.x), r0: it.rot }; return; }
    const h = this.pick(q); if (!h) { this.sel = null; return; }
    this.setHover(h); this.input.manager.canvas.style.cursor = 'grabbing';
    if (h.it) {
      const it = h.it, im = this.view.items.get(it.uid); this.sel = it;
      const s = it.in ? 1 : it.home.s; this.drag = { it, dx: (it.x - q.x) / s, dy: (it.y - q.y) / s, was: it.in, from: { x: it.x, y: it.y } }; if (Math.max(it.w, it.h) > 0 && s < 1) { it.x = q.x + this.drag.dx; it.y = q.y + this.drag.dy; }
      it.stick = null; it.in = true; this.tweens.killTweensOf(im); im._z = 100; this.view.sort(); this.tweens.add({ targets: im, scale: 0.54, duration: 110 }); sfx('lift');
    } else if (h.head) this.drag = { head: true, dx: this.pose.head.x - q.x, dy: this.pose.head.y - q.y };
    else { const t = h.arm !== undefined ? this.pose.hands[h.arm] : this.pose.feet[h.leg]; this.drag = { ...h, dx: t.x - q.x, dy: t.y - q.y }; sfx('bone'); }
    this.moved = { ...q };
  }
  move(p) {
    if (this.notes || this.filling) return;
    const q = this.at(p), D = this.drag;
    if (!D) { this.setHover(this.pick(q)); return; }
    if (D.turn) { const it = D.turn; it.rot = D.r0 + Math.atan2(q.y - it.y, q.x - it.x) - D.a0; this.restick(it); return; }
    if (D.it) { D.it.x = q.x + D.dx; D.it.y = q.y + D.dy; return; }
    const tx = clamp(q.x + D.dx, -PIT.w / 2 + 24, PIT.w / 2 - 24), ty = clamp(q.y + D.dy, -PIT.h / 2 + 26, PIT.h / 2 - 26);
    if (D.head) {
      const h = this.pose.head, d = Math.hypot(tx - HEAD.x, ty - HEAD.y);
      if (!h.off && d > 62) { h.off = true; sfx('pop'); this.puff(HEAD.x, HEAD.y + 60, 5); this.say('It comes off!'); }
      else if (h.off && d < 40) { h.off = false; sfx('bone'); }
      if (h.off) { h.x = tx; h.y = ty; h.rot = clamp((tx - HEAD.x) * 0.002, -0.4, 0.4); }
      else { h.x = HEAD.x + (tx - HEAD.x) * 0.22; h.y = HEAD.y + (ty - HEAD.y) * 0.12; h.rot = clamp((tx - HEAD.x) * 0.011, -0.55, 0.55); }
    } else {
      const s = D.arm ?? D.leg, root = (D.arm !== undefined ? SHOULDER : HIP)[s], L = D.arm !== undefined ? ARM : LEG, t = (D.arm !== undefined ? this.pose.hands : this.pose.feet)[s];
      const dx = tx - root.x, dy = ty - root.y, l = Math.hypot(dx, dy) || 1, k = clamp(l, 34, L[0] + L[1] - 2) / l; t.x = root.x + dx * k; t.y = root.y + dy * k;
    }
    if (Math.hypot(q.x - this.moved.x, q.y - this.moved.y) > 46) { this.moved = { ...q }; sfx('tick'); }
  }
  up() {
    const D = this.drag; if (!D) return; this.drag = null; this.input.manager.canvas.style.cursor = 'grab';
    if (D.it) {
      const it = D.it, im = this.view.items.get(it.uid);
      if (Math.abs(it.x) < PIT.w / 2 + 14 && Math.abs(it.y) < PIT.h / 2 + 14) {
        it.in = true; it.x = clamp(it.x, -PIT.w / 2 + 26, PIT.w / 2 - 26); it.y = clamp(it.y, -PIT.h / 2 + 28, PIT.h / 2 - 28);
        im._z = this.view.zOf(it); this.tweens.add({ targets: im, scaleX: 0.53, scaleY: 0.45, duration: 60, yoyo: true, onComplete: () => im.setScale(0.5) });
        sfx(ITEMS[it.id].sfx); this.puff(it.x, it.y + it.h * 0.3, 4); this.restick(it);
      } else this.sendHome(it);
      this.refreshHolds(); this.view.sort();
    } else if (!D.turn) sfx('bone');
    if (D.head) this.view.head.setTint(0xffffff);
    this.noticeGroups();
  }
  sendHome(it) {
    it.in = false; it.stick = null; it.rot = 0; it.x = it.home.x; it.y = it.home.y; if (this.sel === it) this.sel = null;
    const im = this.view.items.get(it.uid); im._z = this.view.zOf(it); im.busy = true;
    this.tweens.add({ targets: im, x: it.x, y: it.y, rotation: 0, scale: 0.5 * it.home.s, duration: 240, ease: 'Cubic.Out', onComplete: () => { im.busy = false; im.setVisible(!this.client.sandbox || it.home.page === this.page); } });
  }
  turnBy(it, a) { it.rot += a; this.restick(it); this._t = (this._t || 0) + Math.abs(a); if (this._t > 0.25) { this._t = 0; sfx('tick'); } }
  // held things stay the way up you put them, so a raised drink doesn't spill
  partFrame(k) { return k === 'head' ? { ...this.pose.head } : { x: this.pose.hands[k].x, y: this.pose.hands[k].y, rot: 0 }; }
  restick(it) {
    if (!it.in || this.drag?.it === it) return;
    const s = slotOf(it, this.pose); it.stick = null;
    const k = s.slot === 'hand' ? s.side : s.slot === 'head' || s.slot === 'face' ? 'head' : null; if (k === null) return;
    const f = this.partFrame(k), o = rot(it.x - f.x, it.y - f.y, -f.rot); it.stick = { k, x: o.x, y: o.y, r: it.rot - f.rot };
  }
  refreshHolds() { for (const s of [0, 1]) this.view.hold(s, this.items.some((i) => i.in && i.stick?.k === s)); this.view.sort(); }
  puff(x, y, n) { for (let i = 0; i < n; i++) { const f = this.add.image(PX + x + Phaser.Math.Between(-24, 24), PY + y, 'fleck').setTint(0xa9774f).setScale(0.5).setDepth(20); this.tweens.add({ targets: f, x: f.x + Phaser.Math.Between(-30, 30), y: f.y - Phaser.Math.Between(6, 30), alpha: 0, scale: 0.9, duration: 420, onComplete: () => f.destroy() }); } }
  say(t) { const l = label(this, PX, PY - 322, t, 26, { font: F.head, color: '#fbf3df', ox: 0.5, oy: 0.5 }).setDepth(50); l.setStroke('#2d1b20', 6); pop(this, l); this.tweens.add({ targets: l, y: '-=16', alpha: 0, delay: 1100, duration: 400, onComplete: () => l.destroy() }); }
  read() { return readGrave(this.inPit(), this.pose, this.client); }
  inPit() { return this.items.filter((i) => i.in).map(({ uid, id, x, y, rot, w, h }) => ({ uid, id, x, y, rot, w, h })); }
  groupKeys() { return this.items.some((i) => i.in) ? this.read().all.filter((f) => f.group).map((f) => f.kind + (f.kind === 'pair' ? f.what : '')) : []; }
  noticeGroups() {
    const r = this.items.some((i) => i.in) ? this.read().all.filter((f) => f.group) : []; const now = new Set();
    for (const f of r) { const k = f.kind + (f.kind === 'pair' ? f.what : ''); now.add(k); if (!this.known.has(k)) { this.say({ ring: "That's a ring", row: "That's a queue", pile: "That's a heap", pair: "That's a pair" }[f.kind]); sfx('flag'); for (const g of f.group) { const im = this.view.items.get(g.uid); if (im) this.tweens.add({ targets: im, scale: 0.58, duration: 130, yoyo: true, delay: 60 }); } } }
    this.known = now;
  }
  reset() { if (this.filling) return; sfx('soft'); this.pose = freshPose(); this.items.forEach((i) => i.in && this.sendHome(i)); this.refreshHolds(); this.known = new Set(); this.sel = null; }

  update(t, dt) {
    if (!this.view || this.leaving) return;
    this.view.pose(this.pose, 1 - Math.exp(-dt / 45));
    const turnIt = this.drag?.it || this.drag?.turn || (this.hover?.it?.in && this.hover.it) || this.sel;
    if (turnIt && turnIt.in && !this.notes && !this.filling) { if (this.keys.Q.isDown) this.turnBy(turnIt, -dt * 0.0032); if (this.keys.E.isDown) this.turnBy(turnIt, dt * 0.0032); }
    for (const it of this.items) {
      if (!it.in) continue; const im = this.view.items.get(it.uid);
      if (it.stick) { const f = this.partFrame(it.stick.k), o = rot(it.stick.x, it.stick.y, f.rot); it.x = f.x + o.x; it.y = f.y + o.y; it.rot = f.rot + it.stick.r; }
      if (!im.busy) { im.setPosition(it.x, it.y); im.rotation = it.rot; }
    }
    // turn handle
    const s = this.sel, show = s && s.in && !this.drag?.it && !this.filling; this.turn.setVisible(!!show);
    if (show) { const o = rot(s.w / 2 + 24, 0, s.rot); let X = PX + s.x + o.x, Y = PY + s.y + o.y; if (Y < 24 || X < PX - 285 || X > PX + 285) { X = PX + s.x - o.x; Y = PY + s.y - o.y; } this.turn.setPosition(X, Y); }
    this.updateChip();
  }
  updateChip() {
    const it = this.drag?.it || this.drag?.turn || this.hover?.it; const c = this.chip;
    let a = '', b = '', x = 0, y = 0;
    if (it && !this.filling) {
      const d = ITEMS[it.id]; a = `${d.noun[0].toUpperCase() + d.noun.slice(1)} · ${d.mat}`; const s = it.in ? 1 : it.home.s;
      const inside = it.in && Math.abs(it.x) < PIT.w / 2 + 14 && Math.abs(it.y) < PIT.h / 2 + 14;
      if (inside) {
        const sl = slotOf(it, this.pose); b = SLOT_NAME[sl.slot];
        if (d.rot && knows('ROT')) b += d.left ? ': only the buttons will last' : ": won't last"; else if (!d.rot) { const cm = claimOf(it, sl.slot, this.pose); const m = MEANS[cm]; if (m) { const rule = cm === 'RULER' && sl.slot === 'hand' ? 'orb' : cm === 'HOLY' && sl.slot === 'hand' ? 'device' : m[0]; if (knows(rule)) b += ': ' + (rule === 'orb' ? 'a royal orb' : m[1]); } }
      } else if (d.rot && knows('ROT')) b = d.left ? 'only the buttons will last' : "won't last";
      const half = (Math.abs(Math.cos(it.rot)) * it.h + Math.abs(Math.sin(it.rot)) * it.w) / 2 * s; x = PX + it.x; y = PY + it.y - half - (b ? 56 : 36); if (y < 6) y = PY + it.y + half + 10;
    } else if (this.hover && !this.drag && !this.filling) {
      const h = this.hover; a = h.head ? 'Skull' : h.arm !== undefined ? 'Arm' : 'Leg'; b = 'drag to pose'; const im = h.head ? this.view.head : h.arm !== undefined ? this.view.p[h.arm].hand : this.view.p[h.leg].foot; x = PX + im.x; y = PY + im.y + (h.head ? -112 : 34); if (y > 740) y = PY + im.y - 84;
    }
    c.setVisible(!!a); if (!a) return;
    if (this.chipA.text !== a) this.chipA.setText(a); if (this.chipB.text !== b) this.chipB.setText(b);
    const w = Math.max(this.chipA.width, this.chipB.width) + 20, h = b ? 50 : 30; c.setPosition(clamp(x, w / 2 + 4, 1276 - w / 2), clamp(y, 4, 745));
    this.chipBg.clear().fillStyle(0xfbf3df, 1).fillRoundedRect(-w / 2, -2, w, h, 9).lineStyle(2.5, 0x2d1b20, 1).strokeRoundedRect(-w / 2, -2, w, h, 9);
  }

  fillIn() {
    if (this.filling || this.notes) return; this.filling = true; this.setHover(null); this.sel = null;
    const cl = this.client; layouts[cl.id] = { pose: structuredClone(this.pose), items: this.items.map(({ x, y, rot, in: n, stick }) => ({ x, y, rot, in: n, stick })) };
    cl.epochs.forEach((e) => needEpoch(this, e[0]));
    this.ghost.setTexture(`g_${cl.id}_happy`);
    const m = this.add.graphics(); m.setDepth(40);
    const sp = img(this, PX + 330, 560, 'spade').setDepth(45).setAngle(-30); this.tweens.add({ targets: sp, angle: 25, x: PX + 250, duration: 130, yoyo: true, repeat: 5 });
    const spots = []; for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 6; gx++) spots.push([-225 + gx * 90 + (gy % 2) * 20 - 10, -315 + gy * 90]);
    Phaser.Utils.Array.Shuffle(spots);
    spots.forEach(([x, y], k) => { const c = img(this, PX + 300, PY + 160, 'clod').setDepth(41).setScale(0.3).setAlpha(0).setAngle(Phaser.Math.Between(0, 360)); this.tweens.add({ targets: c, x: PX + x, y: PY + y, scale: 1.12, alpha: { value: 1, duration: 60 }, delay: 40 + k * 26, duration: 260, ease: 'Quad.Out' }); if (k % 6 === 0) this.time.delayedCall(60 + k * 26, () => sfx('dirt')); });
    this.time.delayedCall(1650, () => { this.leaving = true; this.scene.start('Dig', { i: CLIENTS.indexOf(cl), items: this.inPit(), pose: this.pose }); });
  }
}

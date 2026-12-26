import Phaser from 'phaser';
import { ITEMS } from './items.js';
import { HEAD, SHOULDER, HIP, ARM, LEG, reach, bend } from './geom.js';

const HALF = Math.PI / 2;
export const F = { head: 'Caprasimo', body: 'Alegreya Sans' };
export const hex = (s) => parseInt(s.slice(1), 16);

// The 1280x800 stage is rendered at double size so everything stays crisp.
export const SCALE = 2;
export function stage(scene) {
  scene.cameras.main.setOrigin(0, 0).setZoom(SCALE).setScroll(0, 0);
}
export function img(scene, x, y, key) { return scene.add.image(x, y, key).setScale(0.5); }
export function label(scene, x, y, str, size = 20, o = {}) {
  const t = scene.add.text(x, y, str, { fontFamily: `"${o.font || F.body}"`, fontSize: size + 'px', fontStyle: o.font === F.head ? 'normal' : o.style || '500', color: o.color || '#2d1b20', align: o.align || 'left', wordWrap: o.wrap ? { width: o.wrap, useAdvancedWrap: true } : undefined, lineSpacing: o.gap ?? 1, padding: { x: 2, y: 3 } });
  t.setResolution(SCALE); t.setOrigin(o.ox ?? 0, o.oy ?? 0); return t;
}
export function panel(scene, x, y, w, h, fill = 0xfbf3df, o = {}) {
  const g = scene.add.graphics(); const r = o.r ?? 14;
  g.fillStyle(0x2d1b20, 0.18); g.fillRoundedRect(x + 3, y + 5, w, h, r);
  g.fillStyle(fill, o.alpha ?? 1); g.fillRoundedRect(x, y, w, h, r); g.lineStyle(o.lw ?? 3, 0x2d1b20, 1); g.strokeRoundedRect(x, y, w, h, r);
  if (o.tail) { const [tx, ty, dir] = o.tail; const w2 = 13; g.fillStyle(fill, 1); if (dir === 'down') { g.fillTriangle(tx - w2, ty - 3, tx + w2, ty - 3, tx + 4, ty + 22); g.lineBetween(tx - w2, ty, tx + 4, ty + 22); g.lineBetween(tx + w2, ty, tx + 4, ty + 22); } else { g.fillTriangle(tx + 3, ty - w2, tx + 3, ty + w2, tx - 22, ty + 4); g.lineBetween(tx, ty - w2, tx - 22, ty + 4); g.lineBetween(tx, ty + w2, tx - 22, ty + 4); } }
  return g;
}
export function button(scene, x, y, w, h, str, cb, o = {}) {
  const c = scene.add.container(x, y), g = scene.add.graphics();
  const fill = o.fill ?? 0xe8583a;
  const paint = (over) => { g.clear(); g.fillStyle(0x2d1b20, 1); g.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 13); g.fillStyle(over ? Phaser.Display.Color.IntegerToColor(fill).lighten(9).color : fill, 1); g.fillRoundedRect(-w / 2, -h / 2 + (over ? 2 : 0), w, h, 13); g.lineStyle(3, 0x2d1b20, 1); g.strokeRoundedRect(-w / 2, -h / 2 + (over ? 2 : 0), w, h, 13); };
  paint(false);
  const t = label(scene, 0, -1, str, o.size || 23, { font: F.head, color: o.color || '#fbf3df', ox: 0.5, oy: 0.5 });
  c.add([g, t]); c.setSize(w, h + 6); c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => { paint(true); t.y = 1; }); c.on('pointerout', () => { paint(false); t.y = -1; });
  c.on('pointerdown', (p, lx, ly, e) => { e?.stopPropagation(); if (c.dead) return; cb(); });
  c.text = t; return c;
}
export function pop(scene, obj, delay = 0) { const s = obj.scaleX; obj.setScale(s * 0.6).setAlpha(0); scene.tweens.add({ targets: obj, scale: s, alpha: 1, delay, duration: 260, ease: 'Back.Out' }); return obj; }

// A body and the things around it. The same joints wear bones in the grave and flesh in the painting.
export class GraveView {
  constructor(scene, x, y, { skin = 'b_', scale = 1 } = {}) {
    this.scene = scene; this.c = scene.add.container(x, y).setScale(scale); this.items = new Map(); this.flesh = skin !== 'b_';
    const mk = (n, z, ox = 0.5, oy = 0.5) => { const i = scene.add.image(0, 0, skin + n).setScale(0.5).setOrigin(ox, oy); i._z = z; this.c.add(i); return i; };
    this.torso = mk('torso', this.flesh ? 6 : 4); this.torso.setPosition(0, -30);
    this.p = [0, 1].map((s) => ({ thigh: mk('thigh', 2), shin: mk('shin', 1), foot: mk('foot', 3), uarm: mk('uarm', this.flesh ? 7 : 6), farm: mk('farm', 8), hand: mk('hand', 9) }));
    this.head = mk('head', 10); this.elbow = [null, null]; this.sort();
  }
  sort() { this.c.sort('_z'); }
  pose(pose, dt = 1) {
    const put = (im, a, b) => { im.setPosition((a.x + b.x) / 2, (a.y + b.y) / 2); im.rotation = Math.atan2(b.y - a.y, b.x - a.x) - HALF; };
    this.wrist = [];
    for (const s of [0, 1]) {
      const side = s ? 1 : -1, H = pose.hands[s], T = pose.feet[s];
      H.s = bend(SHOULDER[s], H, ARM, side, H.s); T.s = bend(HIP[s], T, LEG, side, T.s);
      const a = reach(SHOULDER[s], H, ARM, H.s), l = reach(HIP[s], T, LEG, T.s);
      const ease = (k, m) => { const o = (this[k] ||= {})[s]; const n = o ? { x: o.x + (m.x - o.x) * dt, y: o.y + (m.y - o.y) * dt } : m; this[k][s] = { ...n }; return n; };
      const el = ease('_e', a.mid), kn = ease('_k', l.mid), P = this.p[s];
      put(P.uarm, SHOULDER[s], el); put(P.farm, el, a.end); put(P.thigh, HIP[s], kn); put(P.shin, kn, l.end);
      P.hand.setPosition(a.end.x, a.end.y); P.hand.rotation = P.farm.rotation; const o = 12; P.hand.x += Math.cos(P.hand.rotation + HALF) * o; P.hand.y += Math.sin(P.hand.rotation + HALF) * o;
      P.foot.setPosition(l.end.x, l.end.y + 6); P.foot.rotation = Phaser.Math.Clamp((l.end.x - kn.x) * -0.006, -0.7, 0.7) + (side * -0.18);
      this.wrist[s] = P.farm.rotation;
    }
    this.head.setPosition(pose.head.x, pose.head.y); this.head.rotation = pose.head.rot;
  }
  item(it, key) {
    const i = this.scene.add.image(it.x, it.y, 'i_' + (key || it.id)).setScale(0.5); i.rotation = it.rot; i._z = this.zOf(it); this.items.set(it.uid, i); this.c.add(i); return i;
  }
  zOf(it) { if (it.w * it.h < 2000) return 62; return 30 + 20 * (1 - Math.min(1, (it.w * it.h) / 19000)); }
  hold(s, on) { this.p[s].hand._z = on ? 60 : 9; }
}

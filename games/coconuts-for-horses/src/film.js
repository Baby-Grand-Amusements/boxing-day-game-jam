import { tex, piece, clamp, G, cut, line, box } from './paper.js';
export const FW = 800, FH = 500, FX = 6000; // the film lives far off to the side; its own camera looks at it
export const quant = (t) => Math.floor(t * 12 + .0001) / 12; // twelve drawings a second, like the real thing

export class Film {
  constructor(scene, reel) {
    this.scene = scene; this.reel = reel; this.root = scene.add.container(FX, 0);
    this.shots = reel.shots.map(s => { const c = scene.add.container(0, 0); this.root.add(c); const update = s.card || s.title ? card(scene, c, s) : s.make(scene, c); c.setVisible(false); return { ...s, c, update }; });
    this.shake = scene.add.container(FX, 0); // letters and pencil marks sit above the picture
    this.irisG = scene.add.graphics({ x: FX, y: 0 });
    tex(scene, 'film-grain', 512, 512, g => { const d = g.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() < .3 ? Math.random() * 34 : 0; } g.putImageData(d, 0, 0); }, 1);
    this.grain = scene.add.tileSprite(FX, 0, FW, FH, 'film-grain').setOrigin(0);
    this.scr = scene.add.graphics({ x: FX, y: 0 });
    this.dark = scene.add.rectangle(FX, 0, FW, FH, 0x000000, 0).setOrigin(0);
    this.marks = scene.add.container(FX, 0);
    this.last = -1;
  }
  camera(x, y, w, h) { // the projector
    const S = this.scene.S, cam = this.scene.cameras.add(x * S, y * S, w * S, h * S);
    cam.setOrigin(0, 0).setZoom(w * S / FW).setScroll(FX, 0).setBackgroundColor('#0b0a09');
    try { const v = cam.filters.internal.addVignette(.5, .5, .95, .26); v.setColor?.(0x080604); } catch (e) { /* canvas fallback has no filters */ }
    return cam;
  }
  shotAt(t) { return this.shots.find(s => t >= s.t0 && t < s.t1) || this.shots[this.shots.length - 1]; }
  render(time) {
    const t = quant(time); if (t === this.last) return; this.last = t;
    const s = this.shotAt(t); for (const o of this.shots) o.c.setVisible(o === s);
    s.c.setPosition(0, 0).setScale(1); s.update(t); if (s.c.x || s.c.y) { s.c.setScale(1.035); s.c.x -= 14; s.c.y -= 9; } // a little slack, so a shake never shows the edge of the picture
    // weave, flicker, dust
    const r = (n) => { const x = Math.sin(t * 913.7 + n * 78.2) * 43758.5; return x - Math.floor(x); };
    this.root.setScale(1.008).setPosition(FX - 3.2 + r(1) * 1.4, -2.4 + r(2) * 1.6);
    this.grain.setTilePosition(r(3) * 512, r(4) * 512); this.dark.setAlpha(r(5) < .16 ? .09 : r(6) * .04);
    this.scr.clear();
    if (r(7) < .35) { this.scr.lineStyle(1, 0xffffff, .22); const x = r(8) * FW; this.scr.lineBetween(x, 0, x + 4, FH); }
    for (let i = 0; i < 3; i++) if (r(10 + i) < .3) { this.scr.fillStyle(r(20 + i) < .5 ? 0xffffff : 0x000000, .5); this.scr.fillCircle(r(30 + i) * FW, r(40 + i) * FH, 1 + r(50 + i) * 3); }
    this.irisG.clear(); if (s.iris) { const [x, y, rad] = s.iris(t); this.iris(x, y, rad); }
  }
  iris(x, y, r) {
    if (r > 900) return; const g = this.irisG, n = 56, R = 1500; r = Math.max(0, r); g.fillStyle(0x0b0a09, 1);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2 + .002, c = Math.cos, s = Math.sin;
      g.fillTriangle(x + c(a) * r, y + s(a) * r, x + c(a) * R, y + s(a) * R, x + c(b) * R, y + s(b) * R); g.fillTriangle(x + c(a) * r, y + s(a) * r, x + c(b) * R, y + s(b) * R, x + c(b) * r, y + s(b) * r);
    }
  }
  destroy() { for (const o of [this.root, this.shake, this.irisG, this.grain, this.scr, this.dark, this.marks]) o.destroy(true); }
}

function card(scene, c, s) {
  tex(scene, 'card-bg', FW, FH, g => { g.fillStyle = '#12100e'; g.fillRect(0, 0, FW, FH); line(g, '#cfc5ad', 3, box(26, 26, FW - 52, FH - 52, 3)); line(g, '#cfc5ad', 1, box(34, 34, FW - 68, FH - 68, 3)); for (const [x, y] of [[26, 26], [FW - 26, 26], [26, FH - 26], [FW - 26, FH - 26]]) { cut(g, '#12100e', box(x - 13, y - 13, 26, 26, 1), { shadow: 0, edge: .5 }); cut(g, '#cfc5ad', `M${x} ${y - 9} L${x + 9} ${y} L${x} ${y + 9} L${x - 9} ${y} Z`, { shadow: 0 }); } });
  piece(scene, c, 'card-bg', 0, 0);
  const S = scene.S, tx = (y, str, size, font, color = '#efe6cf') => { const o = scene.add.text(FW / 2, y, str, { fontFamily: font, fontSize: size, color, align: 'center', wordWrap: { width: 640 }, lineSpacing: 8 }).setOrigin(.5).setResolution(S * 1.2); c.add(o); return o; };
  if (s.title) { if (s.over) tx(126, s.over, 21, 'Special Elite', '#b9b09d'); tx(238, s.title, s.size || 54, 'Limelight'); if (s.sub) tx(378, s.sub, 20, 'Special Elite', '#b9b09d'); } else tx(250, s.card, s.size || 36, 'Special Elite');
  return () => {};
}

// Grease-pencil marks: a ring closes on whatever is about to need a sound.
export const LEAD = 1.15;
const PENCIL = 0xff5b2e;
export class Pencil {
  constructor(scene, film, cues) {
    this.g = scene.add.graphics(); film.marks.add(this.g); this.scene = scene; this.film = film; this.cues = cues; this.words = []; this.notes = [];
    for (const c of cues) c.word = null;
  }
  ring(x, y, r, seed, a, w = 4, from = 0, to = 1) {
    const g = this.g; g.lineStyle(w, PENCIL, a); g.beginPath(); const n = 34;
    for (let i = 0; i <= n * 1.06; i++) { const u = from + (to - from) * i / n, k = u * Math.PI * 2 - 1.4, rr = r + Math.sin(k * 3 + seed) * r * .025 + (i / n) * 2; const px = x + Math.cos(k) * rr, py = y + Math.sin(k) * rr * .96; if (i) g.lineTo(px, py); else g.moveTo(px, py); if (to < 1 && i >= n) break; }
    g.strokePath();
  }
  text(x, y, s, size, color = '#ff5b2e') { const t = this.scene.add.text(x, y, s, { fontFamily: 'Caveat Brush', fontSize: size, color, stroke: '#140f0c', strokeThickness: 7 }).setOrigin(.5).setResolution(this.scene.S * 1.2); this.film.marks.add(t); return t; }
  mark(cue, s, color) { const x = clamp(cue.at[0] + 62, 60, 720), y = clamp(cue.at[1] - 40, 40, 460); const o = this.text(x, y, s, 32, color); o.rotation = -.12; this.scene.tweens.add({ targets: o, y: y - 26, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Cubic.in', onComplete: () => o.destroy() }); }
  update(t) {
    this.g.clear(); const wob = Math.floor(t * 8);
    this.cues.forEach((c, i) => {
      const d = c.d || 0, on = t > c.t - LEAD && t < c.t + d + .3;
      if (!on) { if (c.word) { c.word.destroy(); c.word = null; } return; }
      const [x, y] = c.at, u = (c.t - t) / LEAD, prev = this.cues[i - 1], lead = !prev || c.t - (prev.t + (prev.d || 0)) > .9 || prev.w !== c.w;
      if (lead && !c.word) { c.word = this.text(clamp(x, 90, 710), y - 66 < 34 ? y + 72 : y - 66, c.w, 38); c.word.rotation = -.06; }
      if (u > 0) { const a = clamp((1 - u) * 3); this.ring(x, y, 36, i, a * .95, 3); this.ring(x, y, 36 + u * 78, i + wob, a * .9, 5); }
      else if (d && t < c.t + d) { this.ring(x, y, 36, i, .5, 3); this.ring(x, y, 44, i + wob, 1, 9, 0, clamp((t - c.t) / d, .02, .999)); }
      else if (!d) { const k = clamp(1 - (t - c.t) / .3); this.ring(x, y, 36 + (1 - k) * 10, i, k, 7); }
      if (c.word) c.word.setAlpha(t > c.t + d ? clamp(1 - (t - c.t - d) / .3) : clamp((1 - u) * 3));
    });
  }
}

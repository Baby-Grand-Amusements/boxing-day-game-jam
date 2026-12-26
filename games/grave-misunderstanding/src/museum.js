import Phaser from 'phaser';
import { CLIENTS } from './items.js';
import { readGrave } from './reader.js';
import { needGhost, needTheme, ARTHUR } from './art.js';
import { GraveView, stage, img, label, panel, button, pop, F } from './view.js';
import { save, persist, fails } from './store.js';
import { corner, go } from './common.js';
import { sfx, music } from './audio.js';

export class Museum extends Phaser.Scene {
  constructor() { super('Museum'); }
  create({ i, items, pose }) {
    this.leaving = false; this.notes = null; const cl = CLIENTS[i], R = (this.R = readGrave(items, pose, cl)); needGhost(this, cl); needTheme(this, R.theme); stage(this); this.cameras.main.fadeIn(300, 45, 27, 32); music(cl.last ? 'quiet' : 'museum');
    img(this, 640, 400, 'museum');
    // the painting
    const cx = 278, cy = 322, k = 0.77, W = 540 * k, H = 716 * k, g = this.add.graphics();
    g.fillStyle(0x000000, 0.25); g.fillRect(cx - W / 2 - 14, cy - H / 2 - 10, W + 42, H + 44); g.fillStyle(0xc98f35, 1); g.fillRect(cx - W / 2 - 22, cy - H / 2 - 22, W + 44, H + 44); g.lineStyle(3.5, 0x2d1b20); g.strokeRect(cx - W / 2 - 22, cy - H / 2 - 22, W + 44, H + 44); g.fillStyle(0xf2c76a, 1); g.fillRect(cx - W / 2 - 10, cy - H / 2 - 10, W + 20, H + 20);
    this.add.image(cx, cy, 'mural_' + R.theme).setScale(0.5 * k);
    if (R.gentle) { const cups = R.all.find((f) => f.kind === 'pair'); const side = cups && cups.x < 0 ? -1 : 1; const s = this.add.image(cx + side * 128 * k, cy - 4, 'silhouette').setScale(0.5 * k * 0.98).setAlpha(0); this.tweens.add({ targets: s, alpha: 0.95, delay: 2600, duration: 1800 }); }
    const v = new GraveView(this, cx, cy, { skin: 'f_' + R.theme + '_', scale: k }); v.pose(structuredClone(pose));
    for (const it of R.solid) if (!(R.gentle && it.id === 'buttons')) v.item(it); for (const s of [0, 1]) v.hold(s, R.solid.some((q) => q.s.slot === 'hand' && q.s.side === s)); v.sort();
    g.lineStyle(3, 0x2d1b20); this.add.graphics().lineStyle(3, 0x2d1b20).strokeRect(cx - W / 2, cy - H / 2, W, H);
    const pl = this.add.graphics(); pl.fillStyle(0xf2c76a, 1).fillRoundedRect(cx - 132, cy + H / 2 + 6, 264, 32, 6).lineStyle(2.5, 0x2d1b20).strokeRoundedRect(cx - 132, cy + H / 2 + 6, 264, 32, 6);
    label(this, cx, cy + H / 2 + 22, R.gentle ? 'Drawn by Pim' : "Artist's impression", 18, { ox: 0.5, oy: 0.5, style: '800' });

    // the plaque
    const px = 548, pw = 704; const T = label(this, px + 28, 78, R.title, R.title.length > 46 ? 37 : 46, { font: F.head, wrap: pw - 56, gap: -6 });
    let y = T.y + T.height + 4; const E = label(this, px + 28, y, R.gentle ? 'About 2026. Found under a wood, by a stream.' : `${R.era[0]}, about 3,000 years ago`, 19, { style: '700', color: '#b0452c' }); y += E.height + 8;
    const P = label(this, px + 28, y, R.plaque, 24, { wrap: pw - 56, gap: 2 }); y += P.height + 8; const G = label(this, px + 28, y, R.gift, 19, { wrap: pw - 56, style: 'italic 500', color: '#6d4433' }); y += G.height + 14;
    const bg = panel(this, px, 62, pw, y - 62, 0xfbf3df, { r: 6 }); [T, E, P, G].forEach((o) => this.children.bringToTop(o)); this.plaqueBottom = y;
    corner(this, px, 30);

    // the ghost, and the reviews
    const won = R.won && !cl.sandbox; let quote;
    if (cl.sandbox) quote = ['Well. I can lie with that.', "I'd visit me.", 'Not a word of it true. Lovely job.', "That's how I'd like to be remembered. By mistake."][(R.title.length + R.plaque.length) % 4];
    else if (won) { quote = cl.win; fails[cl.id] = 0; }
    else { const miss = cl.wishes.find((w) => !R.met[w[0]])[0], n = (fails[cl.id] = (fails[cl.id] || 0) + 1); quote = cl.hints[miss][Math.min(1, n - 1)]; if (cl.id === 'douglas' && !R.rotted.some((q) => q.id === 'papercrown')) quote = n > 1 ? cl.hints.RULER[1] : "That's not a king. A king wants something hard on top of his head. Or a nice orb, in the hand."; (this.scene.get('Bury').lastHint ||= {})[cl.id] = quote; }
    if (won || cl.sandbox) { save.titles[cl.id] = R.title; save.at = Math.max(save.at, i + 1); persist(); }
    const by = Math.max(y + 24, 470), qx = 704, qw = 548; const Q = label(this, qx + 20, by + 12, quote, 21, { wrap: qw - 40, style: '700' }); let qy = Q.y + Q.height + 6; const extra = [];
    cl.wishes.forEach(([key, t]) => { const ok = R.met[key]; const m = this.add.graphics(); m.fillStyle(ok ? 0x5e9350 : 0xe8583a, 1).fillRoundedRect(qx + 20, qy + 4, 20, 20, 5).lineStyle(2.5, 0x2d1b20).strokeRoundedRect(qx + 20, qy + 4, 20, 20, 5); m.lineStyle(3.5, 0xffffff); if (ok) { m.beginPath(); m.moveTo(qx + 24, qy + 14); m.lineTo(qx + 29, qy + 19); m.lineTo(qx + 36, qy + 9); m.strokePath(); } else { m.lineBetween(qx + 25, qy + 9, qx + 35, qy + 19); m.lineBetween(qx + 35, qy + 9, qx + 25, qy + 19); } extra.push(m, label(this, qx + 50, qy, t, 19)); qy += 27; });
    const gap = by - this.plaqueBottom;
    if (R.comments && gap > 118) { // the visitors' book
      const ch = 74, cy0 = this.plaqueBottom + (gap - ch) / 2 + 4;
      R.comments.forEach((t, n) => { const cc = this.add.container(724 + n * 352, cy0 + ch / 2).setAngle(n ? 1.6 : -1.4); cc.add(panel(this, -168, -ch / 2, 336, ch, n ? 0xf9dfa0 : 0xd6ece4, { r: 3, lw: 2.5 })); cc.add(label(this, -154, -ch / 2 + 5, 'Visitors\' book', 14, { style: '800', color: '#b0452c' })); cc.add(label(this, -154, -ch / 2 + 23, t, 18, { wrap: 312, gap: -3 })); cc.setAlpha(0); this.tweens.add({ targets: cc, alpha: 1, delay: 1100 + n * 350, duration: 250 }); });
    }
    const bub = panel(this, qx, by, qw, qy - by + 8, 0xffffff, { tail: [qx, by + 54, 'left'] }); [Q, ...extra].forEach((o) => this.children.bringToTop(o));
    const gh = img(this, 604, 650, `g_${cl.id}_${won || cl.sandbox ? 'happy' : 'sad'}`).setScale(cl.sandbox ? 0.38 : 0.42); this.tweens.add({ targets: gh, y: '-=12', duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.reveal = [bub, Q, ...extra, gh];

    // visitors
    ['visitor1', 'visitor3', 'visitor2'].forEach((n, q) => { const m = img(this, 90 + q * 120, 760 + (q % 2) * 14, n).setScale(0.62); this.tweens.add({ targets: m, x: `+=${60 - q * 30}`, duration: 5200 + q * 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); this.tweens.add({ targets: m, y: '-=6', duration: 420 + q * 60, yoyo: true, repeat: -1 }); });

    const btns = []; const by2 = 756;
    const again = () => go(this, 'Bury', { i }), next = () => go(this, i + 1 < CLIENTS.length ? 'Bury' : 'Title', { i: i + 1 });
    if (cl.sandbox) { btns.push(button(this, 1130, by2, 230, 52, 'Rearrange me', again, { size: 23 }), button(this, 905, by2, 190, 46, 'Save picture', () => this.snap(R.title), { size: 19, fill: 0xf2b33d, color: '#2d1b20' }), button(this, 735, by2, 120, 46, 'Finish', next, { size: 19, fill: 0xfbf3df, color: '#2d1b20' })); }
    else if (won) { btns.push(button(this, 1130, by2, 230, 52, cl.last ? 'One more grave' : 'Next client', next, { size: 23 }), button(this, 905, by2, 190, 46, 'Save picture', () => this.snap(R.title), { size: 19, fill: 0xf2b33d, color: '#2d1b20' }), button(this, 735, by2, 120, 46, 'Redo', again, { size: 19, fill: 0xfbf3df, color: '#2d1b20' })); }
    else { btns.push(button(this, 1130, by2, 230, 52, 'Try again', again, { size: 23 }), button(this, 905, by2, 190, 46, 'Save picture', () => this.snap(R.title), { size: 19, fill: 0xf2b33d, color: '#2d1b20' }), button(this, 735, by2, 120, 46, 'Leave it', () => { save.at = Math.max(save.at, i + 1); save.titles[cl.id] = R.title; persist(); next(); }, { size: 19, fill: 0xfbf3df, color: '#2d1b20' })); }
    this.btns = btns;

    if (R.gentle) this.arthur(btns, gh, bub, [Q, ...extra]);
    else { [...this.reveal, ...btns].forEach((o) => { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, delay: 700, duration: 250 }); }); this.time.delayedCall(700, () => sfx(won || cl.sandbox ? 'win' : 'lose')); if (won) this.time.delayedCall(750, () => this.confetti()); }
    this.input.keyboard.on('keydown-ENTER', () => { if (!this.notes && btns[0].alpha === 1) (won ? next : again)(); });
  }
  confetti() { const e = this.add.particles(0, 0, 'conf', { x: { min: 520, max: 1270 }, y: -10, lifespan: 2600, speedY: { min: 140, max: 300 }, speedX: { min: -50, max: 50 }, rotate: { start: 0, end: 540 }, scale: { min: 0.5, max: 0.9 }, tint: [0xe8583a, 0xf2b33d, 0x5fc0b5, 0xf4a7c0], quantity: 3, frequency: 30, duration: 1100 }); this.time.delayedCall(4500, () => e.destroy()); }
  arthur(btns, gh, bub, texts) {
    const hide = [bub, ...texts, ...btns]; hide.forEach((o) => o.setAlpha(0)); gh.setAlpha(0); btns.forEach((b) => (b.dead = true));
    this.tweens.add({ targets: gh, alpha: 1, delay: 2400, duration: 900 }); this.time.delayedCall(2500, () => sfx('gentle'));
    this.tweens.add({ targets: [bub, ...texts], alpha: 1, delay: 3600, duration: 500 });
    const art = { id: 'arthur', look: ARTHUR }; needGhost(this, art); const a = img(this, 1190, 640, 'g_arthur_happy').setScale(0.42).setAlpha(0), cup = img(this, 1128, 668, 'i_cup').setAlpha(0);
    this.time.delayedCall(6600, () => { this.tweens.add({ targets: [bub, ...texts], alpha: 0, duration: 400 }); this.tweens.add({ targets: [a, cup], alpha: 1, duration: 1400, delay: 500 }); this.tweens.add({ targets: a, y: '-=12', duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); this.tweens.add({ targets: cup, y: '-=12', duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); });
    const say = (x, y, w, t, tail) => { const l = label(this, x + 18, y + 11, t, 22, { wrap: w - 32, style: '700' }); const p = panel(this, x, y, w, l.height + 20, 0xffffff, { tail }); this.children.bringToTop(l); [l, p].forEach((o) => { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, duration: 350 }); }); };
    const y0 = this.plaqueBottom + 26; this.time.delayedCall(8900, () => { sfx('talkProf'); say(984, y0, 250, "It's gone four, Edith.", [1178, y0 + 47, 'down']); });
    this.time.delayedCall(11200, () => { sfx('talkPim'); this.tweens.add({ targets: gh, x: 700, duration: 900, ease: 'Sine.InOut' }); const y1 = Math.min(y0 + 80, 470); say(700, y1, 260, 'Put the kettle on, then.', [740, y1 + 47, 'down']); });
    this.time.delayedCall(13200, () => { sfx('gentle'); this.tweens.add({ targets: btns, alpha: 1, duration: 500, onComplete: () => btns.forEach((b) => (b.dead = false)) }); });
  }
  snap(title) { sfx('flag'); this.btns.forEach((b) => b.setVisible(false)); this.game.renderer.snapshot((im) => { this.btns.forEach((b) => b.setVisible(true)); const a = document.createElement('a'); a.href = im.src; a.download = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png'; a.click(); }); }
}

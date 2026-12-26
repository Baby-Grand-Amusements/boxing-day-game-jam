import { Base } from '../ui.js';
import { review } from '../reviews.js';
import { REELS, save, store } from '../take.js';
import { fx, ctx } from '../audio.js';
import { cut, box, piece, tex } from '../paper.js';

export class Review extends Base {
  constructor() { super('Review'); }
  init(d) { this.take = d.take; this.no = d.reel; }
  create() {
    this.setup(); const v = review(this.take), r = REELS[this.no]; save.done = Math.max(save.done, this.no + 1); store();
    piece(this, null, tex(this, 'desk', 1280, 720, g => { g.fillStyle = '#8a5a33'; g.fillRect(0, 0, 1280, 720); for (let i = 0; i < 9; i++) cut(g, i % 2 ? '#8f5f37' : '#85552f', box(-5, i * 82, 1290, 80, 0), { shadow: .2, edge: .06 }); g.strokeStyle = 'rgba(50,24,8,.25)'; g.lineWidth = 7; g.stroke(new Path2D('M1150 120 a62 62 0 1 0 1 1')); }), 0, 0);
    const p = this.add.container(436, 362).setRotation(-.018); piece(this, p, tex(this, 'paper-np', 760, 690, g => { cut(g, '#efe5cd', 'M10 12 L748 8 L752 676 L8 680 Z', { shadow: .6 }); g.strokeStyle = '#3a3028'; g.lineWidth = 3; g.strokeRect(34, 92, 690, .5); g.lineWidth = 1; g.strokeRect(34, 98, 690, .5); g.strokeRect(34, 556, 690, .5); }), 0, 0, 380, 345);
    const T = (x, y, s, z, o = {}) => { const q = this.text(x, y, s, 'Old Standard TT', z, '#241d17', o); p.add(q); return q; }; p.add(this.text(0, -294, 'THE EVENING THIMBLE', 'Limelight', 40, '#241d17')); T(0, -236, 'PICTURES     ·     KNITTING     ·     SHIPPING FORECAST', 15);
    const h = T(0, -212, v.head, v.head.length > 44 ? 36 : 42, { bold: true, wrap: 670, align: 'center', oy: 0, gap: 0 }); T(0, -212 + h.height + 18, `“${r.short}” opened last night to ${v.n.silent > v.total * .6 ? 'some people' : v.n.bold > v.total * .4 ? 'a room that will not be the same' : 'a full house'}.`, 19, { italic: true });
    let y = -212 + h.height + 48; for (const q of v.quotes) { const a = T(-320, y, `“${q.s}”`, 24, { ox: 0, oy: 0, wrap: 640, gap: 3 }); if (y + a.height + 26 > 208) { a.destroy(); break; } const b = T(320, y + a.height + 4, `— ${q.by}`, 17, { ox: 1, oy: 0, italic: true }); y += a.height + b.height + 18; }
    const n = v.n; T(0, 252, `${v.total} noises wanted     ${n.true} true to life     ${n.bold + n.pick} bold     ${n.silent} silent`, 19, { bold: true }); T(0, 292, n.silent > v.total * .6 ? 'Verdict: a rest for the ears.' : n.bold > v.total * .5 ? 'Verdict: Art. Bring the children, or don’t.' : n.bold + n.pick > 3 ? 'Verdict: mostly real, and better where it isn’t.' : n.silent === 0 ? `Verdict: flawless. The ${['horse', 'goose', 'soup'][this.no]} has an agent now.` : 'Verdict: you would swear you were there.', 20, { italic: true });
    this.tweens.add({ targets: p, scale: { from: .3, to: 1 }, rotation: { from: -5, to: -.018 }, duration: 520, ease: 'Cubic.out' }); fx('paper', .9, ctx.currentTime + .25);
    // a card from somebody in row C
    const c = this.sheet(1050, 262, 340, 280, .035, '#dfe7ea'); c.add([this.text(0, -108, 'left on seat C4', 'Special Elite', 15, '#5b6b78'), this.text(0, -8, v.ida, 'Caveat Brush', 25, '#24425c', { align: 'center', wrap: 312, gap: 2 }), this.text(120, 110, 'Ida', 'Caveat Brush', 30, '#c03a28')]); c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, y: { from: 320, to: 262 }, delay: 900, duration: 420, ease: 'Cubic.out' });
    const last = this.no === 2; this.button(1050, 494, last ? 'Lock up for the night\n(Enter)' : 'Next picture (Enter)', () => (last ? this.go('Home') : this.go('Studio', { reel: this.no + 1 })), { w: 300, h: last ? 76 : 60, key: ['ENTER'] }); this.button(970, 588, 'Watch again', () => this.go('Screening', { reel: this.no, take: this.take }), { w: 150, h: 46, size: 17, color: '#d9c7a4' }); this.button(1134, 588, 'Redo it', () => this.go('Studio', { reel: this.no, quick: true }), { w: 150, h: 46, size: 17, color: '#d9c7a4' });
    this.text(1050, 658, 'Esc: title', 'Special Elite', 15, '#f0dfba'); this.muteButton(1190, 26); this.mb.setColor('#f0dfba'); this.fadeIn();
  }
}

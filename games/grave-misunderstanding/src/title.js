import Phaser from 'phaser';
import { CLIENTS } from './items.js';
import { needGhost } from './art.js';
import { stage, img, label, button, F } from './view.js';
import { save, wipe } from './store.js';
import { corner, go } from './common.js';
import { sfx, music } from './audio.js';

export class Title extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    this.leaving = false; this.notes = null; stage(this); this.cameras.main.fadeIn(350, 45, 27, 32); music('museum'); img(this, 640, 400, 'titlebg');
    const a = label(this, 640, 118, 'Grave', 104, { font: F.head, ox: 0.5, oy: 0.5, color: '#fbf3df' }), b = label(this, 640, 212, 'Misunderstanding', 104, { font: F.head, ox: 0.5, oy: 0.5, color: '#fbf3df' });
    [a, b].forEach((t) => { t.setStroke('#2d1b20', 16); t.setPadding(14, 12, 14, 18); t.setShadow(0, 7, '#2d1b20', 0, true, false); });
    const done = save.at >= CLIENTS.length || !!save.titles.you, at = Math.min(save.at, CLIENTS.length - 1), cur = CLIENTS[at];
    label(this, 640, 292, done ? 'All seven, thoroughly misunderstood. Pick a stone to visit again.' : 'You bury people exactly how they want to be remembered.\nThree thousand years later, somebody digs them up and gets it wrong.', 23, { ox: 0.5, align: 'center', style: '700' });
    const w = 168, x0 = 640 - 3 * w;
    CLIENTS.forEach((c, i) => {
      const x = x0 + i * w, y = 588 + (i % 2) * 14, open = i <= save.at, t = save.titles[c.id]; const s = img(this, x, y, 'stone').setScale(0.52);
      if (i === at && !done) { needGhost(this, c); const g = img(this, x + 4, y - 74, `g_${c.id}_calm`).setScale(0.32); this.children.moveBelow(g, s); this.tweens.add({ targets: g, y: '-=12', duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); }
      const n = label(this, x - 2, y - 14, open ? c.name.replace(' ', '\n') : '?', open ? 19 : 34, { font: F.head, ox: 0.5, oy: 0.5, align: 'center', color: open ? '#2d1b20' : '#9b9284', gap: -4 });
      if (t) label(this, x, y + 90, t, 15, { ox: 0.5, align: 'center', wrap: 158, style: '800', gap: -2 });
      if (!open) s.setTint(0xd8d8d0); else { s.setInteractive({ useHandCursor: true }); s.on('pointerover', () => { s.setTint(0xfff0b8); this.tweens.add({ targets: [s, n], y: '-=5', duration: 80, yoyo: true }); sfx('tick'); }); s.on('pointerout', () => s.clearTint()); s.on('pointerdown', () => { sfx('stamp'); go(this, 'Bury', { i }); }); }
    });
    button(this, 640, 420, 260, 64, done ? 'My grave again' : save.at ? 'Next grave' : 'Start digging', () => { sfx('stamp'); go(this, 'Bury', { i: at }); }, { size: 29 });
    corner(this, 14, 30, { home: false });
    if (save.at) { let sure = false; const r = button(this, 1190, 30, 150, 32, 'Start over', () => { if (!sure) { sure = true; r.text.setText('Forget it all?'); sfx('click'); return; } wipe(); sfx('dirt'); go(this, 'Title'); }, { size: 15, fill: 0xfbf3df, color: '#2d1b20' }); }
    this.input.keyboard.on('keydown-ENTER', () => { if (!this.notes) go(this, 'Bury', { i: at }); });
  }
}

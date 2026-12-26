import Phaser from 'phaser';
import { Base } from '../ui.js';
import { build, BUILD_STEPS, hit, unlock, fx } from '../audio.js';
import { Film } from '../film.js';
import { REELS, save } from '../take.js';
import { cut, box, ell, piece, tex, coconut } from '../paper.js';
import { redHat } from '../reels/home.js';

export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    const S = this.S = this.scale.width / 1280, w = this.scale.width, h = this.scale.height; this.t = this.add.text(w / 2, h / 2 - 30 * S, 'threading the projector', { fontFamily: 'Special Elite', fontSize: 24 * S, color: '#e8d9b8' }).setOrigin(.5);
    this.add.rectangle(w / 2, h / 2 + 20 * S, 300 * S, 6 * S, 0x3a2c25); this.bar = this.add.rectangle(w / 2 - 150 * S, h / 2 + 20 * S, 1, 6 * S, 0xffcf5c).setOrigin(0, .5); this.it = build(); this.n = 0; this.r = 0;
  }
  update() {
    const total = BUILD_STEPS + REELS.length * 4; const t0 = performance.now(); if (this.over) return;
    while (performance.now() - t0 < 24 && !this.audioDone) { if (this.it.next().done) this.audioDone = true; else this.n++; }
    if (this.audioDone) { if (this.r < REELS.length) { const f = new Film(this, REELS[this.r++]); f.destroy(); this.n += 4; } else { this.over = true; redHat(this); this.scene.start('Title'); } } // cut out every puppet now, not mid-film
    this.bar.width = 300 * this.S * Math.min(1, this.n / total);
  }
}

export class Title extends Base {
  constructor() { super('Title'); }
  create() {
    this.setup();
    piece(this, null, tex(this, 'title-bg', 1280, 720, g => {
      g.fillStyle = '#2a1b1d'; g.fillRect(0, 0, 1280, 720); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, b = a + .115; cut(g, '#3a2426', `M640 560 L${640 + Math.cos(a) * 1300} ${560 + Math.sin(a) * 1300} L${640 + Math.cos(b) * 1300} ${560 + Math.sin(b) * 1300} Z`, { shadow: 0, edge: 0 }); }
      cut(g, '#a8743f', 'M-10 596 L1290 590 L1290 740 L-10 740 Z', { shadow: .7 }); cut(g, '#c08a50', 'M-10 594 L1290 588 L1290 604 L-10 610 Z', { shadow: 0 });
    }), 0, 0);
    this.text(640, 64, 'THE PICTURES HAVE LOST THEIR SOUND', 'Special Elite', 21, '#cdb68c');
    const T = (y, s, z, c) => { this.text(643, y + 5, s, 'Limelight', z, '#120b0b'); return this.text(640, y, s, 'Limelight', z, c); }; T(146, 'COCONUTS', 104, '#ffd27a'); T(222, 'for', 40, '#f3e9d2'); T(296, 'HORSES', 104, '#f3e9d2');
    const h = tex(this, 'co-big', 250, 190, g => { coconut(g, 250, 190); });
    this.a = piece(this, null, h, 520, 590, 125, 176); this.b = piece(this, null, h, 760, 590, 125, 176); this.k = 0; this.n = 0; const z = this.add.zone(640, 510, 520, 200).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => this.knock());
    const again = save.done > 0; this.hint = this.text(640, 632, again ? (save.done >= 4 ? 'Knock to go again, or pick a can' : 'Knock to carry on') : 'Click the coconuts', 'Caveat Brush', 34, '#2a1810'); this.text(640, 690, 'Best with sound. The film has words painted on it, so it works without.', 'Special Elite', 16, '#4a2c14');
    if (again) this.cans();
    for (const k of ['ENTER', 'SPACE', 'ONE']) this.input.keyboard.on('keydown-' + k, (e) => { if (!e.repeat) this.knock(); });
    this.muteButton(1190, 30); this.fadeIn();
  }
  knock() {
    if (this.leaving) return; unlock(); this.n++; this.k = 1; hit({ n: 'coconuts', x: this.n % 2 ? .35 : .65, s: 1, v: this.n });
    const w = this.text(this.n % 2 ? 420 : 860, 410 - (this.n % 3) * 16, 'CLOP', 'Caveat Brush', 72, '#ffd27a').setStroke('#1a1210', 14).setRotation(this.n % 2 ? -.12 : .12); this.tweens.add({ targets: w, scale: { from: 1.4, to: 1 }, duration: 120 }); this.tweens.add({ targets: w, alpha: 0, delay: 500, duration: 300, onComplete: () => w.destroy() });
    if (this.n === 1) this.hint.setText('Again'); if (this.n === 2) this.hint.setText('Once more. You’re a horse now'); if (this.n === 3) { this.hint.setText('You’re hired'); const d = save.done; this.time.delayedCall(650, () => (d === 3 ? this.go('Home') : this.go('Studio', { reel: d >= 4 ? 0 : d }))); }
  }
  cans() {
    REELS.slice(0, Math.min(4, save.done + 1)).forEach((r, i) => {
      const left = i < 2, x = left ? 128 : 1152, y = 190 + (i % 2) * 190, c = this.add.container(x, y); piece(this, c, tex(this, 'can', 170, 170, g => { cut(g, '#8b93a1', ell(85, 82, 74)); cut(g, '#a5adba', ell(85, 82, 62), { shadow: .2 }); cut(g, '#f3e9d2', box(18, 60, 134, 46)); }), 0, 0, 85, 82); c.add(this.text(0, 1, r.short, 'Special Elite', 16, '#2a1810', { align: 'center' }));
      const mk = (dx, s, fn) => { const t = this.text(dx, 96, s, 'Special Elite', 17, '#ffcf5c').setInteractive({ useHandCursor: true }); t.on('pointerover', () => t.setColor('#fff')); t.on('pointerout', () => t.setColor('#ffcf5c')); t.on('pointerup', () => { unlock(); fx('tick'); fn(); }); c.add(t); };
      const has = save.takes[r.id]; mk(has ? -44 : 0, 'Perform', () => (i === 3 ? this.go('Home') : this.go('Studio', { reel: i }))); if (has) mk(48, 'Watch', () => this.go('Screening', { reel: i, take: has, replay: true }));
    });
  }
  update(time, dt) { this.k = Math.max(0, this.k - dt / 260); const o = this.n % 2; const idle = this.n ? 0 : Math.max(0, Math.sin(time * .003)) ** 8 * .3, k = Math.max(this.k, idle); this.a.setPosition(520 + k * 26, 590 - (o ? k * 54 : 0)).setRotation(k * (o ? .2 : .06)); this.b.setPosition(760 - k * 26, 590 - (o ? 0 : k * 54)).setRotation(-k * (o ? .06 : .2)); }
}

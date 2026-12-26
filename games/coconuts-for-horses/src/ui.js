import Phaser from 'phaser';
import { cut, box, ell, line, piece, tex } from './paper.js';
import { fx, isMuted, toggleMute, unlock } from './audio.js';

export class Base extends Phaser.Scene {
  setup() {
    this.S = this.scale.width / 1280; this.cameras.main.setOrigin(0, 0).setZoom(this.S).setScroll(0, 0);
    this.input.on('pointerdown', unlock); this.input.keyboard.on('keydown', unlock);
    this.input.keyboard.on('keydown-M', () => this.mute()); this.input.keyboard.on('keydown-ESC', () => { if (this.scene.key !== 'Title') this.go('Title'); });
    this.leaving = false;
  }
  go(key, data) { if (this.leaving) return; this.leaving = true; this.cameras.cameras.forEach(c => c.fadeOut(260, 12, 9, 7)); this.time.delayedCall(280, () => this.scene.start(key, data)); }
  fadeIn() { this.cameras.cameras.forEach(c => c.fadeIn(320, 12, 9, 7)); }
  text(x, y, s, font, size, color = '#2a1c12', o = {}) { return this.add.text(x, y, s, { fontFamily: font, fontSize: size, color, align: o.align || 'left', wordWrap: o.wrap ? { width: o.wrap } : undefined, lineSpacing: o.gap ?? 4, fontStyle: o.bold ? 'bold' : o.italic ? 'italic' : '' }).setOrigin(o.ox ?? .5, o.oy ?? .5).setResolution(this.S * 1.2); }
  button(x, y, label, fn, { w = 230, h = 54, color = '#ffcf5c', size = 21, key } = {}) {
    const c = this.add.container(x, y), k = piece(this, c, tex(this, `btn-${w}-${h}-${color}`, w + 20, h + 20, g => { cut(g, color, `M12 10 L${w + 6} 7 L${w + 9} ${h + 6} L10 ${h + 9} Z`, { shadow: .45 }); }), 0, 0, (w + 20) / 2, (h + 20) / 2);
    c.add(this.text(0, 0, label, 'Special Elite', size, '#2a1810', { align: 'center' })); const z = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true }); c.add(z); c.fn = () => { if (!c.visible || this.leaving) return; unlock(); fx('tick', .9); fn(); };
    z.on('pointerover', () => c.setScale(1.05)); z.on('pointerout', () => c.setScale(1)); z.on('pointerdown', () => k.setTint(0xe0b850)); z.on('pointerup', () => { k.clearTint(); c.fn(); }); if (key) for (const q of [].concat(key)) this.input.keyboard.on('keydown-' + q, (e) => { if (!e.repeat) c.fn(); }); return c;
  }
  muteButton(x = 1204, y = 30) { this.mb = this.text(x, y, '', 'Special Elite', 17, '#d9c7a4').setInteractive({ useHandCursor: true }); this.mb.on('pointerdown', () => this.mute()); this.showMute(); }
  showMute() { this.mb?.setText(isMuted() ? 'Sound off (M)' : 'Sound on (M)'); }
  mute() { toggleMute(); this.showMute(); }
  sheet(x, y, w, h, rot = 0, color = '#f3e9d2') { const c = this.add.container(x, y).setRotation(rot); piece(this, c, tex(this, `sheet-${w}-${h}-${color}`, w + 24, h + 24, g => { cut(g, color, `M12 11 L${w + 10} 8 L${w + 13} ${h + 12} L10 ${h + 9} Z`, { shadow: .5 }); }), 0, 0, (w + 24) / 2, (h + 24) / 2); return c; }
  room(night) {
    piece(this, null, tex(this, 'room', 1280, 720, g => {
      g.fillStyle = '#4b3a34'; g.fillRect(0, 0, 1280, 720); let r = 9; const q = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
      for (let y = 0; y < 470; y += 30) for (let x = (y / 30) % 2 ? -36 : 0; x < 1280; x += 72) { const v = 60 + q() * 16 | 0; cut(g, `rgb(${v + 22},${v},${v - 10})`, box(x + 1, y + 1, 69, 27, 2), { shadow: 0, edge: .05 }); }
      cut(g, '#241a17', box(278, 2, 724, 462, 5), { shadow: .7 });
      cut(g, '#a8743f', 'M-10 462 L1290 462 L1290 740 L-10 740 Z', { shadow: .6 }); for (let i = 0; i < 26; i++) { const y = 470 + q() * 250, x = q() * 1200; line(g, 'rgba(70,36,14,.22)', 1.5, `M${x} ${y} q${60 + q() * 120} ${q() * 8 - 4} ${140 + q() * 200} 0`); } cut(g, '#c08a50', 'M-10 460 L1290 460 L1290 473 L-10 473 Z', { shadow: 0 });
      for (let i = 0; i < 6; i++) { const x = 6 + 211.4 * i; cut(g, '#f0e2c2', `M${x + 18} 662 L${x + 192} 659 L${x + 195} 713 L${x + 15} 715 Z`, { shadow: .3 }); }
    }), 0, 0);
    if (night) this.add.rectangle(0, 0, 1280, 720, 0x0d1424, .4).setOrigin(0);
  }
}
// The backs of people's heads. Ida is the one with the red feather.
export function audience(scene) {
  const kinds = [g => { cut(g, '#211a24', 'M8 150 Q10 104 46 96 Q20 60 46 34 Q70 16 94 34 Q120 60 94 96 Q130 104 132 150 Z', { edge: .12 }); }, g => { cut(g, '#1b161f', 'M4 150 Q8 106 44 98 Q26 78 32 52 L16 52 L16 44 L38 42 L42 8 L98 8 L102 42 L124 44 L124 52 L108 52 Q114 78 96 98 Q132 106 136 150 Z', { edge: .12 }); }, g => { cut(g, '#261e29', 'M8 150 Q14 108 48 98 Q18 92 22 54 Q28 14 70 14 Q112 14 118 54 Q122 92 92 98 Q126 108 132 150 Z', { edge: .12 }); cut(g, '#2e2532', ell(70, 26, 20, 14), { edge: .12 }); }, g => { cut(g, '#1e1822', 'M8 150 Q12 104 46 96 Q26 72 34 48 Q4 52 6 40 Q40 36 44 18 Q70 6 96 18 Q100 36 134 40 Q136 52 106 48 Q114 72 94 96 Q128 104 132 150 Z', { edge: .12 }); }];
  const seat = tex(scene, 'seat', 150, 70, g => cut(g, '#5a1f24', 'M8 70 L12 18 Q75 2 138 18 L142 70 Z', { edge: .15 })); kinds.forEach((d, i) => tex(scene, 'head' + i, 140, 160, d));
  tex(scene, 'headI', 150, 170, g => { cut(g, '#3a3140', 'M12 162 Q16 116 52 108 Q30 90 34 66 L116 66 Q120 90 98 108 Q132 116 138 162 Z', { edge: .2 }); cut(g, '#e7dfd2', 'M42 66 L108 66 Q112 96 76 100 Q38 96 42 66 Z', { edge: .2 }); cut(g, '#2c3f57', 'M22 72 Q28 60 44 58 Q46 34 76 34 Q106 34 108 58 Q124 60 128 72 Q76 84 22 72 Z', { edge: .25 }); cut(g, '#d8432e', 'M100 58 Q104 20 134 6 Q138 36 112 62 Z', { edge: .4 }); });
  const out = []; const row = (y, x0, dx, n, sc, seed) => { for (let i = 0; i < n; i++) { const x = x0 + i * dx, c = scene.add.container(x, y).setScale(sc); const I = seed === 1 && i === 5; const h = piece(scene, c, I ? 'headI' : 'head' + ((i * 7 + seed * 3) % 4), 0, 0, I ? 75 : 70, I ? 160 : 148); piece(scene, c, seat, 0, 44, 75, 60); out.push({ c, h, y0: 0, ida: I, ph: (i * 2.39 + seed) % 6.28, joy: 0, sp: .8 + ((i * 37) % 10) / 22 }); } };
  row(668, 40, 120, 11, .82, 2); row(736, -10, 143, 10, 1, 1); return out;
}
export const curtainTex = (s) => tex(s, 'curtain', 700, 720, g => { const gr = g.createLinearGradient(0, 0, 700, 0); for (let i = 0; i <= 14; i++) gr.addColorStop(i / 14, i % 2 ? '#8e2029' : '#5a1119'); g.fillStyle = gr; g.fill(new Path2D(`M0 0 L700 0 L700 700 ${Array.from({ length: 14 }, (_, i) => `Q${700 - i * 50 - 25} 724 ${700 - i * 50 - 50} 700`).join(' ')} Z`)); cut(g, '#d8a840', box(0, 672, 700, 10), { shadow: .3 }); }, 1);

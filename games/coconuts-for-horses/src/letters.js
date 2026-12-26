import { PROPS } from './props.js';
import { clamp } from './paper.js';
// The painted noises. Every sound in a take is also a word on the film.
export class Letters {
  constructor(scene, film, reel) { this.scene = scene; this.film = film; this.reel = reel; this.list = []; this.i = 0; this.n = 0; }
  spawn(e) {
    if (e.soft) return; const P = PROPS[e.p], c = this.reel.cues[e.cue], n = this.n++, word = e.n === 'slam' ? P.word2 : P.word;
    let x, y; if (e.at) [x, y] = e.at; else if (c) { const [ox, oy] = c.any ? [0, -30] : c.d ? [0, -84] : [[-132, -34], [122, -74], [-104, -112], [138, 6]][n % 4]; x = c.at[0] + ox; y = c.at[1] + oy; if (c.la) [x, y] = c.la; } else { x = 130 + (n * 197) % 540; y = 90 + (n * 83) % 90; }
    const size = e.size || (c || e.at ? (c?.any ? 120 : c?.d ? 72 : 66) : 42);
    const o = this.scene.add.text(clamp(x, 150, 650), clamp(y, 60, 440), word, { fontFamily: 'Caveat Brush', fontSize: size, color: P.color, stroke: '#1a1210', strokeThickness: size * .2 }).setOrigin(.5).setResolution(this.scene.S * 1.1).setRotation(((n * 29) % 24 - 12) / 60);
    this.film.marks.add(o); this.list.push({ o, e, word, t: e.t, r: o.rotation });
  }
  play(t, ev) { while (this.i < ev.length && ev[this.i].t <= t) this.spawn(ev[this.i++]); this.update(t); }
  update(t) {
    this.list = this.list.filter(({ o, e, word, t: t0, r }) => {
      const u = t - t0, long = e.k === 'hold', d = long ? (e.done === undefined ? Math.max(e.d, .1) : e.d) : e.linger || .3, end = d + .55; if (u > end || u < -.5) { o.destroy(); return false; }
      const pop = u < .1 ? 1.45 - u * 4.5 : 1; o.setAlpha(clamp((end - u) / .3));
      if (long) { const lv = e.c[Math.min(e.c.length - 1, Math.floor(Math.max(0, u) / .06))][1], show = word.slice(0, Math.max(2, Math.ceil(word.length * clamp(u / Math.min(1.2, Math.max(.25, d))))) ); if (o.text !== show) o.setText(show); o.setScale(pop * (.8 + lv * .4)).setRotation(r + (u < d ? Math.sin(Math.floor(u * 14) * 2.4) * .04 * (1 + lv) : 0)); } else o.setScale(pop);
      return true;
    });
  }
  clear() { this.list.forEach(l => l.o.destroy()); this.list = []; }
}

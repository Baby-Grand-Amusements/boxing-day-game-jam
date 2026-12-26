// The house pianist. Bars are eight eighth-notes: a note name, or "." for nothing.
import { note, ctx } from './audio.js';
const N = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const midi = (s) => { const m = s.match(/^([A-G][#b]?)(\d)$/); return N[m[1]] + 12 * (+m[2] + 1); };
const CH = {
  C: ['C3', 'G2', 'E4 G4 C5'], C7: ['C3', 'G2', 'E4 G4 Bb4'], G7: ['G2', 'D3', 'F4 G4 B4'], A7: ['A2', 'E3', 'C#4 G4 A4'], D7: ['D3', 'A2', 'F#4 A4 C5'], F: ['F2', 'C3', 'F4 A4 C5'], Fm: ['F2', 'C3', 'F4 Ab4 C5'],
  Am: ['A2', 'E3', 'E4 A4 C5'], Dm: ['D3', 'A2', 'F4 A4 D5'], E7: ['E3', 'B2', 'E4 G#4 D5'], Em: ['E3', 'B2', 'E4 G4 B4'], Bo: ['B2', 'F3', 'D4 F4 Ab4'], G: ['G2', 'D3', 'D4 G4 B4'], Bm: ['B2', 'F#3', 'D4 F#4 B4'], D: ['D3', 'A2', 'F#4 A4 D5'],
};
const push = (out, t, names, vel, dur, hand) => names.split(' ').forEach((n, i) => out.push({ t: t + i * .006, m: midi(n), v: vel, d: dur, hand }));

const stride = (out, t, beat, chord, v = .5) => { const [a, b, c] = CH[chord]; push(out, t, a, v, beat, 'L'); push(out, t + beat, c, v * .55, beat * .5, 'R'); push(out, t + 2 * beat, b, v * .9, beat, 'L'); push(out, t + 3 * beat, c, v * .55, beat * .5, 'R'); };
const waltz = (out, t, beat, chord, v = .45) => { const [a, , c] = CH[chord]; push(out, t, a, v, beat * 1.6, 'L'); push(out, t + beat, c, v * .5, beat * .7, 'R'); push(out, t + 2 * beat, c, v * .42, beat * .7, 'R'); };
const tune = (out, t, step, bar, v = .62) => bar.trim().split(/\s+/).forEach((n, i) => { if (n !== '.') out.push({ t: t + i * step, m: midi(n), v: v * (i % 4 ? .85 : 1), d: step * 2.2, hand: 'R' }); });
const tremolo = (out, t0, t1, names, v, step = .125) => { const ms = names.split(' '); for (let t = t0, i = 0; t < t1 - .01; t += step, i++) out.push({ t, m: midi(ms[i % ms.length]), v: v * (.6 + .4 * (t - t0) / (t1 - t0)), d: step * 1.5, hand: 'L' }); };
const stab = (out, t, names, v = .7, d = .9) => push(out, t, names, v, d, 'R');

function western() {
  const o = [], b = .5, bar = (i) => i * 2;
  stride(o, bar(0), b, 'C'); tune(o, bar(0), .25, 'E5 . G5 A5 . G5 E5 C5');
  stride(o, bar(1), b, 'G7'); tune(o, bar(1), .25, 'D5 E5 F5 D5 . B4 G4 .');
  [['C', 'E5 . E5 G5 . A5 G5 .'], ['A7', 'C#5 . E5 G5 . A5 . G5'], ['D7', 'F#5 . A5 . F#5 D5 . C5'], ['G7', 'B4 . . . G4 . . .']].forEach(([c, m], i) => { stride(o, bar(2 + i), b, c); tune(o, bar(2 + i), .25, m); });
  tremolo(o, 12, 15, 'C3 Eb3 F#3 A3', .34); stab(o, 15, 'C3 F#3 A3 Eb4 C5', .75, 1.6);
  stab(o, 17, 'G4', .4, .3); stab(o, 17.5, 'F#4', .4, .5); tune(o, 18, .25, 'G4 . A4 . B4 . C5 .', .5); push(o, 18, 'G2', .5, 1.5, 'L');
  // a bartender's tango, very quiet
  for (const t of [20, 22]) { push(o, t, 'A2', .4, .7, 'L'); push(o, t + .75, 'E3', .3, .3, 'L'); push(o, t + 1, 'A2', .35, .5, 'L'); push(o, t + 1.5, 'E3', .3, .4, 'L'); }
  tremolo(o, 24, 28, 'A2 C3 Eb3 F#3', .4); stab(o, 28, 'A3 C4 Eb4 F#4 A4', .8, .6);
  [['C', 'C5 E5 G5 C6 G5 E5 C5 E5'], ['A7', 'A4 C#5 E5 A5 E5 C#5 A4 C#5'], ['D7', 'D5 F#5 A5 D6 . C6 B5 A5']].forEach(([c, m], i) => { stride(o, 28 + i * 2, b, c, .6); tune(o, 28 + i * 2, .25, m, .6); });
  tremolo(o, 34, 35.5, 'E3 F3', .3, .125); stab(o, 35.75, 'E5 F5 B5', .45, .4); tremolo(o, 36, 37.5, 'F3 F#3', .34); stab(o, 37.75, 'F5 F#5 C6', .45, .4);
  stab(o, 39, 'G4', .35, .3); stab(o, 39.5, 'G4 Bb4', .3, .4); tune(o, 40, .25, 'C5 . B4 . A4 . G4 .', .45); push(o, 40, 'F2', .45, 1.8, 'L');
  [['C', 'E5 . G5 A5 . G5 E5 C5'], ['F', 'F5 . A5 C6 . A5 F5 .'], ['G7', 'G5 F5 E5 D5 . E5 D5 B4'], ['C', 'C5 . E5 . C6 . . .']].forEach(([c, m], i) => { stride(o, 42 + i * 2, b, c); tune(o, 42 + i * 2, .25, m); });
  return o;
}
function snow() {
  const o = [], b = 2 / 3, w = (t, c, m, v) => { waltz(o, t, b, c); if (m) tune(o, t, b / 2, m, v); };
  w(0, 'Am', 'E5 . . . A5 .'); w(2, 'E7', 'G#5 . . F5 E5 .');
  w(4, 'Am', 'C5 . B4 . A4 .'); tremolo(o, 6, 8.67, 'A2 E3 A3 C4', .36); w(8.6667, 'E7', '');
  w(10, 'Am', 'E5 . . D5 C5 .'); w(12, 'Dm', 'D5 . . C5 B4 .'); w(14, 'E7', 'B4 . D5 . C5 .'); push(o, 16, 'A2 E3', .4, .6, 'L'); stab(o, 17.3333, 'Bb4 B4', .35, .3);
  w(18, 'F', 'A5 . G5 . F5 .'); tremolo(o, 20, 23.3333, 'D3 F3 Ab3 B3', .34, 1 / 6); stab(o, 23.3333, 'D3 Ab3 B3 F4 B4', .8, 1.6);
  stab(o, 26, 'E4', .35, .3); stab(o, 26.6667, 'D#4', .35, .7);
  w(28, 'Am', 'E5 . . . C5 .'); w(30, 'Bo', ''); tremolo(o, 31.3333, 34.6667, 'B2 F3 Ab3 D4', .45, 1 / 6);
  w(34.6667, 'G7', 'D5 E5 F5 G5 A5 B5');
  [['C', 'C6 . . B5 A5 G5'], ['F', 'A5 . . G5 F5 E5'], ['C', 'G5 . . E5 C5 E5'], ['G7', 'D5 . . . G5 .']].forEach(([c, m], i) => w(38 + i * 2, c, m, .7));
  w(46, 'Am', 'C6 . B5 . A5 .'); w(48, 'G7', 'G5 . F5 . D5 .'); w(50, 'C', 'C5 . E5 . C6 .');
  return o;
}
function soup() {
  const o = [], creep = (t, a = 'A2', e = 'E3', v = .42) => { push(o, t, a, v, .4, 'L'); push(o, t + .5, e, v * .7, .3, 'L'); push(o, t + 1, a, v, .4, 'L'); push(o, t + 1.5, 'Eb3', v * .8, .4, 'L'); };
  stab(o, 0, 'A2 E3 A3 C4 E4 A4', .85, 1.8); tune(o, 2, .25, 'A4 . Bb4 . A4 . Eb4 .', .6); push(o, 2, 'A2', .5, 1.5, 'L');
  creep(4); tremolo(o, 5, 7, 'A2 Bb2 E3 Bb3', .4); creep(7.5); creep(9.5, 'Bb2', 'F3'); tune(o, 8, .25, 'E5 . F5 . E5 . Bb4 .', .35); tune(o, 10, .25, 'E5 F5 E5 F5 G5 F5 E5 Bb4', .4);
  stab(o, 12, 'D4 F4', .4, .4); stab(o, 12.5, 'C4 E4', .4, .4); stab(o, 13, 'B3 D4', .4, .8);
  stab(o, 15, 'A2 E3 A3 C4', .6, .6); stab(o, 16, 'B2 F3 B3 D4', .7, .6); stab(o, 17, 'C3 F#3 C4 Eb4', .8, .6); tremolo(o, 17.5, 19, 'C3 F#3 A3 Eb4', .55, .0833333);
  // nothing at all under the roar
  stab(o, 21, 'A2 A3', .35, .4);
  for (let i = 0; i < 3; i++) { creep(22 + i * 2, i === 1 ? 'Bb2' : 'A2', 'E3', .6); tune(o, 22 + i * 2, .25, ['E5 . E5 F5 E5 . C5 .', 'F5 . F5 G5 F5 . D5 .', 'A5 G#5 G5 F#5 F5 E5 D#5 E5'][i], .6); }
  stab(o, 28, 'A2 E3 A3 C4 E4', .7, .5); tremolo(o, 28.5, 31, 'A2 C3 Eb3 F#3', .5);
  tune(o, 31, .25, 'A4 . B4 . C5 D5', .45); { const run = 'C6 B5 A5 G5 F5 E5 D5 C5 B4 A4 G4 F4 E4 D4 C4 B3'.split(' '); run.forEach((n, i) => push(o, 32.5 + i * .125, n, .5, .2, 'R')); }
  stab(o, 35, 'C4', .35, .3); tune(o, 36, .25, 'E5 . . . G5 . . .', .3); stab(o, 38, 'C4 E4', .35, .8);
  tune(o, 39, .25, 'G4 . G4 . C5 . E5 .', .55); push(o, 39, 'C3 G3', .5, 1.5, 'L');
  [['C', 'E5 . G5 . C6 . G5 .'], ['F', 'A5 . C6 . A5 F5 . .'], ['G7', 'G5 F5 D5 B4 . D5 F5 .'], ['C', 'E5 . C5 . G4 . . .']].forEach(([c, m], i) => { stride(o, 41 + i * 2, .5, c); tune(o, 41 + i * 2, .25, m); });
  stab(o, 50, 'C3 G3 E4 G4 C5', .7, .5); stab(o, 50.5, 'G2 F4 B4 D5', .6, .5); stab(o, 51, 'C2 C3 E4 G4 C5 E5', .8, 2.4);
  return o;
}
function home() { // slow, and mostly gaps
  const o = [], b = .75, w = (t, c, m) => { const [a, , ch] = CH[c]; push(o, t, a, .3, 2, 'L'); push(o, t + b, ch, .13, 1.6, 'R'); if (m) tune(o, t, b / 2, m, .32); };
  [['G', 'D5 . . . B4 .'], ['Em', 'G4 . . . . .'], ['Am', 'C5 . . B4 A4 .'], ['D', 'A4 . . . . .'], ['G', 'D5 . . . G5 .'], ['Bm', 'F#5 . . . D5 .'], ['C', 'E5 . . D5 C5 .'], ['D', 'D5 . . . . .'], ['Em', 'B4 . . . E5 .'], ['C', 'D5 . . C5 G4 .'], ['Am', 'A4 . . B4 C5 .'], ['D7', 'A4 . . . . .'], ['G', 'B4 . . . D5 .'], ['C', 'E5 . . . . .'], ['G', 'D5 . . . B4 .'], ['D', 'A4 . . . . .'], ['G', 'G4 . . . . .']].forEach(([c, m], i) => w(3 + i * 2.25, c, m));
  return o;
}
const SCORES = { western, snow, soup, home };
const cache = {};
export const score = (n) => (cache[n] ||= SCORES[n]().sort((a, b) => a.t - b.t));

// Feeds notes to the audio clock a little ahead of time.
export class Pianist {
  constructor(name, clock, { sketch = false, gain = 1 } = {}) { this.notes = score(name).filter(n => !sketch || n.hand === 'L'); this.clock = clock; this.i = 0; this.gain = gain; this.live = []; }
  seek(t) { this.i = this.notes.findIndex(n => n.t >= t); if (this.i < 0) this.i = this.notes.length; }
  update() {
    const t = this.clock.now();
    while (this.i < this.notes.length && this.notes[this.i].t < t + .35) {
      const n = this.notes[this.i++]; if (n.t < t - .15) continue;
      this.live.push(note(n.m, n.v * this.gain, this.clock.at(n.t), n.d));
      if (this.live.length > 40) this.live.shift();
    }
  }
  hush() { this.i = this.notes.length; for (const l of this.live) { try { l.g.gain.cancelScheduledValues(ctx.currentTime); l.g.gain.setTargetAtTime(0, ctx.currentTime, .06); l.s.stop(ctx.currentTime + .4); } catch (e) { /* already done */ } } }
}

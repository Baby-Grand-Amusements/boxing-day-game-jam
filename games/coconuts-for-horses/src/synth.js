// Every sound in the game is made here, as plain arrays of samples.
// Nothing in this file touches the browser, so it can be measured from node.
export const SR = 44100;
const TAU = Math.PI * 2;

let seed = 7;
export const reseed = (n) => { seed = n; };
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const noise = () => rnd() * 2 - 1;
const buf = (sec) => new Float32Array(Math.ceil(sec * SR));

// two-pole resonator / simple filters, applied in place
function bandpass(x, f, q) {
  const w = TAU * f / SR, a = Math.sin(w) / (2 * q), a0 = 1 + a;
  const b0 = a / a0, b2 = -a / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - a) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
function lowpass(x, f) {
  const k = 1 - Math.exp(-TAU * f / SR); let a = 0, b = 0;
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { a += k * (x[i] - a); b += k * (a - b); y[i] = b; }
  return y;
}
function highpass(x, f) {
  const l = lowpass(x, f), y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = x[i] - l[i];
  return y;
}
const mix = (out, x, g = 1, at = 0) => {
  const o = Math.floor(at * SR);
  for (let i = 0; i < x.length && i + o < out.length; i++) if (i + o >= 0) out[i + o] += x[i] * g;
  return out;
};
const nz = (sec, env) => { const b = buf(sec); for (let i = 0; i < b.length; i++) b[i] = noise() * env(i / SR); return b; };
export function norm(x, peak = 0.9) {
  let m = 0; for (const v of x) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < x.length; i++) x[i] *= peak / m;
  return x;
}
function fadeEnd(x, sec = 0.02) { const n = Math.floor(sec * SR); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; }
// crossfade the tail into the head so a texture loops without a click
function loopify(x, sec = 0.15) {
  const n = Math.floor(sec * SR), len = x.length - n, y = x.slice(0, len);
  for (let i = 0; i < n; i++) { const a = i / n; y[i] = x[i] * Math.sqrt(a) + x[len + i] * Math.sqrt(1 - a); }
  return y;
}
const partials = (sec, list) => {
  const b = buf(sec);
  for (const [f, g, d] of list) for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += Math.sin(TAU * f * t) * g * Math.exp(-t / d); }
  return b;
};

// ---------- the props ----------
const make = {
  // hollow shell: short, woody, one strong low-mid cavity note
  coconuts(v) {
    const f = [620, 690, 560][v % 3];
    const b = partials(0.22, [[f, 1, .028], [f * 1.72, .45, .016], [f * 2.9, .2, .008]]);
    mix(b, bandpass(nz(.05, t => Math.exp(-t / .006)), 1700, 1.2), 1.4);
    return b;
  },
  clip(v) { // the quieter other half of a clip-clop
    const f = [860, 930, 800][v % 3];
    return partials(0.16, [[f, 1, .02], [f * 1.6, .4, .012]]);
  },
  celery(v) { // a cluster of bright cracks
    const b = buf(.34);
    for (let i = 0; i < 9 + v * 2; i++) {
      const at = i === 0 ? 0 : Math.pow(rnd(), 1.8) * .17;
      mix(b, bandpass(nz(.03, t => Math.exp(-t / .0035)), 1500 + rnd() * 3600, 2), (i === 0 ? 3 : .7 + rnd()), at);
    }
    mix(b, highpass(nz(.25, t => Math.exp(-t / .05)), 2500), .12);
    for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * 3.5);
    return b;
  },
  cabbage(v) { // a low, leafy thump
    const b = buf(.4); let ph = 0;
    for (let i = 0; i < b.length; i++) { const t = i / SR; ph += TAU * (112 + (170 - v * 14) * Math.exp(-t / .03)) / SR; b[i] = Math.sin(ph) * Math.exp(-t / .085) * 1.2; }
    mix(b, lowpass(nz(.12, t => Math.exp(-t / .018)), 1100), 1.6);
    mix(b, bandpass(nz(.14, t => Math.exp(-t / .03)), 1900, .7), 1.1, .004);
    return b;
  },
  slam() {
    const b = buf(.6);
    mix(b, partials(.5, [[104, .8, .09], [187, .9, .08], [291, .8, .06], [512, .5, .04]]));
    mix(b, lowpass(nz(.3, t => Math.exp(-t / .03)), 1900), 1.7);
    for (const at of [.09, .15, .2]) mix(b, bandpass(nz(.04, t => Math.exp(-t / .006)), 2600, 3), .7, at); // the latch rattling
    return b;
  },
  ruler(v) { // a wooden ruler off the edge of a table: pitch climbs as it settles
    const b = buf(.95); let ph = 0; const f0 = 128 + v * 14;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR; ph += TAU * (f0 + 150 * (1 - Math.exp(-t / .4))) / SR;
      const s = Math.sin(ph); b[i] = (Math.tanh(s * 3.2) * .7 + Math.sin(ph * 5) * .22 + Math.sin(ph * 9) * .12) * Math.exp(-t / .24);
    }
    mix(b, bandpass(nz(.03, t => Math.exp(-t / .004)), 2100, 1), 1.5);
    return b;
  },
  duck(v) { // squeak in ... squeak out
    const b = buf(.36); let ph = 0; const k = 1 + v * .07;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR; let f, a;
      if (t < .13) { f = 1050 + 900 * Math.sin(Math.PI * t / .16); a = Math.sin(Math.PI * t / .13); }
      else if (t < .17) { f = 900; a = 0; }
      else { const u = (t - .17) / .19; f = 1500 - 600 * u; a = Math.sin(Math.PI * Math.min(1, u)) * .55; }
      ph += TAU * f * k / SR;
      b[i] = (Math.sin(ph) + .5 * Math.sin(2 * ph) + .33 * Math.sin(3 * ph) + noise() * .12) * a;
    }
    return bandpass(b, 2100, .6);
  },
  cornstarch(v) { // packed snow: dense squeaky grains
    const b = buf(.32);
    for (let i = 0; i < 70; i++) mix(b, bandpass(nz(.012, t => Math.exp(-t / .002)), 2600 + rnd() * 2600, 3), .4 + rnd(), Math.pow(rnd(), 1.1) * .24);
    mix(b, lowpass(nz(.2, t => Math.sin(Math.PI * Math.min(1, t / .2))), 500), .6);
    return b;
  },
  gloves(v) { // soft leather: two quick puffs of air
    const b = buf(.24);
    mix(b, bandpass(nz(.12, t => Math.exp(-t / .022) * Math.min(1, t / .004)), 720 + v * 60, .8), 2);
    mix(b, bandpass(nz(.1, t => Math.exp(-t / .02) * Math.min(1, t / .006)), 1050, .8), 1.1, .085);
    return b;
  },
  plunger(v) { // wet suction, then a pop
    const b = buf(.5); let ph = 0; const wob = buf(.5);
    for (let i = 0; i < wob.length; i++) {
      const t = i / SR; const f = t < .24 ? 130 + 480 * Math.pow(t / .24, 2) : 250 - 180 * Math.min(1, (t - .24) / .12);
      ph += TAU * f / SR; const a = t < .24 ? .25 + .75 * t / .24 : Math.exp(-(t - .24) / .05);
      wob[i] = Math.sin(ph) * a * (1 + .5 * Math.sin(TAU * 31 * t));
    }
    mix(b, wob, 1);
    mix(b, bandpass(nz(.24, t => (t / .24) * (.5 + .5 * Math.sin(TAU * 38 * t))), 950 + v * 90, 2), 2.2);
    return b;
  },
  // ---------- held props: loops whose level and speed follow the hand ----------
  creak() { // stick-slip hinge
    const b = buf(2.4); let at = 0;
    while (at < 2.35) {
      const u = at / 2.4, r = 34 + 22 * Math.sin(u * TAU) + 10 * Math.sin(u * TAU * 3);
      mix(b, bandpass(nz(.02, t => Math.exp(-t / .0016)), 720 + 260 * Math.sin(u * TAU), 7), 3 + rnd(), at);
      mix(b, bandpass(nz(.02, t => Math.exp(-t / .001)), 1880 + 200 * Math.sin(u * TAU), 9), 1.6, at);
      at += 1 / r;
    }
    return loopify(b);
  },
  sheet() { // thunder sheet: rolling low metal
    const n = nz(3.4, () => 1), b = buf(3.4);
    for (const [f, q, g] of [[88, 3, 1.5], [142, 4, 1.8], [217, 5, 2], [341, 6, 1.7], [560, 8, 1.3], [910, 9, .9]]) mix(b, bandpass(n, f, q), g);
    for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= .62 + .25 * Math.sin(TAU * 5.3 * t) + .13 * Math.sin(TAU * 8.9 * t + 1); }
    return loopify(b, .3);
  },
  wind() {
    const n = nz(4.3, () => 1), b = buf(4.3);
    const a = bandpass(n, 420, 5), c = bandpass(n, 610, 7), d = bandpass(n, 830, 9);
    for (let i = 0; i < b.length; i++) { const t = i / SR; const s = Math.sin(TAU * t / 4), k = Math.sin(TAU * t / 2 + 1); b[i] = a[i] * (.7 - .3 * s) + c[i] * (.6 + .4 * s) + d[i] * (.35 + .35 * k); }
    return loopify(b, .3);
  },
  horn() { // reedy bulb horn, held
    const b = buf(1.1);
    for (let i = 0; i < b.length; i++) { const t = i / SR; let s = 0; for (let h = 1; h < 12; h++) s += Math.sin(TAU * 236 * h * t) * [0, 1, .8, .9, .7, .8, .5, .4, .3, .22, .15, .1][h]; b[i] = Math.tanh(s * .7); }
    return loopify(bandpass(b, 850, .5), .1);
  },
  straw() { // blowing bubbles in gravy
    const b = buf(2.8); let at = 0;
    while (at < 2.6) {
      const f0 = 170 + rnd() * 330, d = .045 + rnd() * .05, x = buf(d); let ph = 0;
      for (let i = 0; i < x.length; i++) { const u = i / x.length; ph += TAU * f0 * (1 + 1.3 * u * u) / SR; x[i] = Math.sin(ph) * Math.sin(Math.PI * u); }
      mix(b, x, .5 + rnd() * .6, at); at += .03 + rnd() * .07;
    }
    mix(b, bandpass(nz(2.8, () => 1), 300, 1), .12);
    return loopify(b, .15);
  },
  whistle() { // slide whistle: breathy sine at a fixed pitch, bent on playback
    const b = buf(1.1), n = bandpass(nz(1.1, () => 1), 1000, 6);
    for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = Math.sin(TAU * 1000 * t + .25 * Math.sin(TAU * 5 * t)) + .16 * Math.sin(TAU * 2000 * t) + n[i] * .5; }
    return loopify(b, .1);
  },
  // ---------- the room ----------
  projector() {
    const b = buf(1);
    for (let i = 0; i < 24; i++) { mix(b, bandpass(nz(.02, t => Math.exp(-t / .002)), i % 2 ? 1500 : 2100, 2), 1, i / 24); }
    mix(b, lowpass(nz(1, () => 1), 200), .4);
    return b;
  },
  beep() { return fadeEnd(partials(.14, [[880, 1, 9]])); },
  tick() { return partials(.05, [[1900, 1, .006], [900, .5, .008]]); },
  paper() { const b = buf(.4); for (let i = 0; i < 40; i++) mix(b, highpass(nz(.03, t => Math.exp(-t / .006)), 2000), rnd(), rnd() * .32); return b; },
  switchoff() { return mix(partials(.2, [[320, .5, .02], [1400, 1, .006]]), partials(.1, [[1100, .8, .008]]), 1, .05); },
  tap() { // a hand flat on a wooden table
    return mix(partials(.3, [[165, 1, .06], [292, .6, .04]]), lowpass(nz(.05, t => Math.exp(-t / .008)), 1500), 1.4);
  },
  cough() {
    const b = buf(.7);
    for (const [at, g] of [[0, 1], [.27, .7]]) {
      const x = nz(.2, t => Math.min(1, t / .008) * Math.exp(-t / .045));
      mix(b, bandpass(x, 620, 2), 3 * g, at); mix(b, bandpass(x, 1250, 3), 2 * g, at);
      const y = buf(.15); let ph = 0; for (let i = 0; i < y.length; i++) { const t = i / SR; ph += 150 / SR; y[i] = ((ph % 1) - .5) * Math.exp(-t / .04); }
      mix(b, bandpass(y, 620, 2), 1.4 * g, at + .01);
    }
    return b;
  },
  laugh(v) { // a dozen people going ha-ha-ha at slightly different speeds
    const len = 1.9, out = buf(len);
    for (let p = 0; p < 11; p++) {
      const x = buf(len), f0 = (p % 2 ? 190 + rnd() * 90 : 105 + rnd() * 50), rate = 4.3 + rnd() * 1.6, off = rnd() * .22; let ph = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR - off; if (t < 0) continue;
        const k = (t * rate) % 1, n = Math.floor(t * rate);
        const env = (k < .55 ? Math.sin(Math.PI * k / .55) : 0) * Math.exp(-t / (.55 + v * .15));
        ph += f0 * (1.25 - .06 * n - .15 * k) / SR;
        x[i] = (((ph % 1) - .5) + noise() * .35) * env;
      }
      const s = p % 2 ? 1.16 : 1, y = buf(len);
      mix(y, bandpass(x, 760 * s, 5), 2); mix(y, bandpass(x, 1230 * s, 7), 1.3); mix(y, bandpass(x, 2600 * s, 7), .5);
      mix(out, y, .6 + rnd() * .6);
    }
    return fadeEnd(out, .2);
  },
  gasp() {
    const b = buf(.9);
    for (let p = 0; p < 6; p++) { const x = nz(.55, t => Math.sin(Math.PI * Math.min(1, t / .5)) * (t / .5)); mix(b, bandpass(x, 900 + rnd() * 900, 3), 1, rnd() * .15); }
    return b;
  },
  applause() {
    const len = 4.2, b = buf(len);
    for (let p = 0; p < 34; p++) {
      const r = 3.4 + rnd() * 2, f = 900 + rnd() * 1300; let at = rnd() * .5; const stop = 2.2 + rnd() * 1.9;
      const clap = bandpass(nz(.05, t => Math.exp(-t / .008)), f, 1.4);
      while (at < stop) { mix(b, clap, .5 + rnd() * .5, at); at += (1 / r) * (.92 + rnd() * .16); }
    }
    return fadeEnd(b, .4);
  },
};
// variations per prop; everything else has one
const VARS = { coconuts: 3, clip: 3, celery: 3, cabbage: 3, ruler: 3, duck: 3, cornstarch: 3, gloves: 3, plunger: 3, laugh: 3 };
// peaks chosen so that props sit at similar loudness (see the measurements in ENTRY.md)
const PEAK = { coconuts: .85, clip: .45, celery: .9, cabbage: .95, slam: .95, ruler: .7, duck: .5, cornstarch: .9, gloves: .9, plunger: .7, creak: .75, sheet: .85, wind: .6, horn: .5, straw: .7, whistle: .4, projector: .5, beep: .4, tick: .3, paper: .35, switchoff: .5, tap: .9, cough: .5, laugh: .6, gasp: .4, applause: .7 };

export const NAMES = Object.keys(make);
export function render(name) {
  const n = VARS[name] || 1, out = [];
  for (let v = 0; v < n; v++) { reseed(101 + v * 977 + name.length * 31 + name.charCodeAt(0)); out.push(norm(make[name](v), PEAK[name] ?? .6)); }
  return out;
}

// A slightly tired upright piano. One recorded-sounding note, for any midi pitch.
export function pianoNote(midi) {
  reseed(500 + midi);
  const f = 440 * Math.pow(2, (midi - 69) / 12), len = Math.min(2.4, 2.6 - (midi - 36) * .025), b = buf(len);
  const N = Math.min(14, Math.floor(9000 / f));
  for (const [det, g] of [[1, 1], [1.0035, .7], [.9972, .5]]) for (let h = 1; h <= N; h++) {
    const fh = f * det * h * Math.sqrt(1 + .0004 * h * h), a = g * Math.pow(h, -1.25) * (h % 7 === 0 ? .3 : 1), d = (1.3 - (midi - 36) * .012) / (1 + h * .28), p = rnd() * TAU;
    const c = 2 * Math.cos(TAU * fh / SR); let y1 = Math.sin(p), y2 = Math.sin(p - TAU * fh / SR);
    const k = Math.exp(-1 / (d * SR)); let e = a;
    for (let i = 0; i < b.length; i++) { b[i] += y1 * e; e *= k; const y = c * y1 - y2; y2 = y1; y1 = y; }
  }
  mix(b, bandpass(nz(.03, t => Math.exp(-t / .005)), 1400, 1), 1.2);
  for (let i = 0; i < 90; i++) b[i] *= i / 90;
  return fadeEnd(norm(b, .5), .15);
}

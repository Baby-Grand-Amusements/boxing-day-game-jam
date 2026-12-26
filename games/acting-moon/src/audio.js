// All sound is made on the spot. It hangs off Phaser's own sound manager, so game mute applies.
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// a small lullaby in three: [note, beats]
const TUNE = [
  [[69, 2], [72, 1]], [[69, 2], [65, 1]], [[74, 2], [72, 1]], [[67, 3]],
  [[72, 2], [76, 1]], [[74, 2], [69, 1]], [[70, 1], [69, 1], [67, 1]], [[67, 3]],
  [[69, 2], [72, 1]], [[76, 2], [73, 1]], [[74, 1], [77, 1], [69, 1]], [[74, 2], [70, 1]],
  [[72, 2], [69, 1]], [[70, 1], [67, 1], [64, 1]], [[65, 3]], [],
];
const CHORDS = [
  [41, 57, 60], [38, 57, 62], [46, 58, 62], [36, 55, 64], [45, 60, 64], [38, 57, 65], [43, 58, 62], [36, 58, 64],
  [41, 57, 60], [45, 61, 64], [38, 57, 65], [46, 58, 65], [36, 57, 65], [36, 58, 64], [41, 57, 60], [41, 57, 60],
];

export class Sound {
  constructor(manager) {
    this.ok = false;
    this.m = manager;
    const ctx = (this.ctx = manager.context);
    if (!ctx) return;
    this.ok = true;
    this.out = ctx.createGain(); this.out.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5;
    this.out.connect(comp); comp.connect(manager.destination || ctx.destination);
    this.music = ctx.createGain(); this.music.gain.value = 0.5; this.music.connect(this.out);
    // a bit of night air
    const len = ctx.sampleRate * 2.4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    this.verb = ctx.createConvolver(); this.verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.35; this.verb.connect(wet); wet.connect(this.out);
    const musWet = ctx.createGain(); musWet.gain.value = 0.7; this.music.connect(musWet); musWet.connect(this.verb);
    // sea
    const nb = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)); const nd = nb.getChannelData(0); let b = 0;
    for (let i = 0; i < nd.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); nd[i] = b * 5; }
    const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true;
    this.seaF = ctx.createBiquadFilter(); this.seaF.type = 'lowpass'; this.seaF.frequency.value = 400;
    this.seaG = ctx.createGain(); this.seaG.gain.value = 0; src.connect(this.seaF); this.seaF.connect(this.seaG); this.seaG.connect(this.out); src.start();
    // the moon's hum, louder when close
    this.hum = ctx.createOscillator(); this.hum.type = 'sine'; this.hum.frequency.value = 65; this.humG = ctx.createGain(); this.humG.gain.value = 0;
    this.hum2 = ctx.createOscillator(); this.hum2.type = 'triangle'; this.hum2.frequency.value = 98; this.hum.connect(this.humG); this.hum2.connect(this.humG); this.humG.connect(this.out); this.hum.start(); this.hum2.start();
    this.bar = 0; this.next = 0; this.layers = 1;
  }
  get live() { return this.ok && this.ctx.state === 'running'; }

  update(energy, near, layers) {
    if (!this.live) return;
    const t = this.ctx.currentTime;
    this.seaG.gain.setTargetAtTime(0.05 + Math.min(0.17, energy * 0.0045), t, 0.15);
    this.seaF.frequency.setTargetAtTime(260 + Math.min(1700, energy * 45), t, 0.15);
    this.humG.gain.setTargetAtTime(near * near * 0.07, t, 0.15);
    this.hum.frequency.setTargetAtTime(58 + near * 24, t, 0.2); this.hum2.frequency.setTargetAtTime(87 + near * 40, t, 0.2);
    this.layers = layers;
    const beat = 0.56;
    if (this.next < t - 1) this.next = t + 0.3;
    while (this.next < t + 0.4) {
      const pass = Math.floor(this.bar / 16), i = this.bar % 16, t0 = this.next, ch = CHORDS[i];
      let b = 0;
      const rest = pass % 3 === 2 && i < 8; // let it breathe now and then
      if (!rest) for (const [n, l] of TUNE[i]) { this.box(hz(n + 12), t0 + b * beat, 0.13); if (layers > 4 && l > 1) this.box(hz(n), t0 + b * beat + beat, 0.05); b += l; }
      this.pluck(hz(ch[0]), t0, 0.16);
      this.box(hz(ch[1]), t0 + beat, 0.045); this.box(hz(ch[2]), t0 + beat * 2, 0.045);
      if (layers > 2) this.pad(ch, t0, beat * 3.1, 0.018);
      this.next += beat * 3; this.bar++;
    }
  }
  env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  tone(type, f, t, a, peak, d, dest, slide) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + a + d);
    this.env(g, t, a, peak, d); o.connect(g); g.connect(dest || this.out); o.start(t); o.stop(t + a + d + 0.05); return o;
  }
  box(f, t, v) { this.tone('sine', f, t, 0.004, v, 1.5, this.music); this.tone('sine', f * 3.01, t, 0.002, v * 0.18, 0.35, this.music); }
  pluck(f, t, v) { this.tone('triangle', f, t, 0.01, v, 1.1, this.music); }
  pad(ch, t, d, v) { for (const n of ch) for (const q of [-4, 4]) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = hz(n + (n < 50 ? 12 : 0)); o.detune.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(this.music); o.start(t); o.stop(t + d + 0.1); } }
  hiss(t, d, f0, f1, v, q = 1) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); this.env(g, t, 0.02, v, d); s.connect(f); f.connect(g); g.connect(this.out); g.connect(this.verb); s.start(t, Math.random() * 2); s.stop(t + d + 0.1);
  }
  voice(f0, f1, f2, d, form, v, type = 'sawtooth') {
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = type; f.type = 'bandpass'; f.Q.value = 2.2;
    o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + d * 0.35); o.frequency.linearRampToValueAtTime(f2, t + d);
    f.frequency.setValueAtTime(form * 0.6, t); f.frequency.linearRampToValueAtTime(form, t + d * 0.4); f.frequency.linearRampToValueAtTime(form * 0.7, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.07); g.gain.setValueAtTime(v, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d);
    o.connect(f); f.connect(g); g.connect(this.out); g.connect(this.verb); o.start(t); o.stop(t + d + 0.05); return o;
  }
  play(k, x = 1) {
    if (!this.live) return;
    const t = this.ctx.currentTime, r = 0.94 + Math.random() * 0.12;
    switch (k) {
      case 'splash': this.hiss(t, 0.5, 1500 * r, 350, 1.3 * x); break;
      case 'paper': this.hiss(t, 0.16, 2600 * r, 4200, 1.1, 0.7); this.hiss(t + 0.09, 0.14, 3400, 2200, 0.8, 0.7); break;
      case 'click': this.tone('sine', 660, t, 0.003, 0.2, 0.09); break;
      case 'moo': { const o = this.voice(135 * r, 170 * r, 112 * r, 1.15, 620, 0.5); const l = this.ctx.createOscillator(), lg = this.ctx.createGain(); l.frequency.value = 6; lg.gain.value = 3; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 1.2); break; }
      case 'baa': for (let i = 0; i < 5; i++) this.tone('sawtooth', (330 + (i % 2) * 34) * r, t + i * 0.075, 0.01, 0.1, 0.075); break;
      case 'quack': this.voice(330 * r, 300, 210, 0.16, 1300, 0.34); break;
      case 'pip': this.tone('sine', 1250 * r, t, 0.004, 0.2, 0.09, null, 1900); break;
      case 'plop': this.tone('sine', 420 * r, t, 0.005, 0.32, 0.13, null, 980); break;
      case 'bump': this.tone('triangle', 110, t, 0.004, 0.32, 0.16, null, 55); this.hiss(t, 0.14, 700, 250, 0.2); break;
      case 'horn': this.voice(174, 176, 172, 0.7, 520, 0.3); this.voice(220, 222, 218, 0.7, 520, 0.2); break;
      case 'howl': this.voice(300, 610, 420, 1.7, 720, 0.32, 'triangle'); break;
      case 'crash': for (let i = 0; i < 4; i++) this.tone('square', 2100 + Math.random() * 2600, t + i * 0.025, 0.001, 0.045, 0.14); this.hiss(t, 0.18, 5200, 3000, 1, 0.8); break;
      case 'bell': for (const [m, v, d] of [[1, 0.26, 4], [2.02, 0.15, 2.6], [2.76, 0.1, 1.8], [5.4, 0.05, 0.8], [0.5, 0.16, 5]]) { this.tone('sine', 196 * m, t, 0.004, v, d); this.tone('sine', 196 * m, t, 0.004, v * 0.5, d, this.verb); } break;
      case 'whale': this.voice(170, 330, 190, 2.3, 520, 0.34, 'triangle'); this.tone('sine', 620, t + 0.5, 0.5, 0.05, 1.4, this.verb, 340); break;
      case 'whoop': this.voice(420, 980, 700, 0.75, 1200, 0.26, 'triangle'); break;
      case 'zap': this.tone('sine', 220, t, 0.05, 0.12, 0.5, null, 560); break;
      case 'good': [72, 77, 81, 84].forEach((n, i) => this.tone('sine', hz(n), t + i * 0.1, 0.005, 0.15, 0.9, this.music)); break;
      case 'bad': [65, 61, 58].forEach((n, i) => this.tone('triangle', hz(n), t + i * 0.17, 0.01, 0.16, 0.5, this.music)); break;
      case 'stamp': this.tone('sine', 120, t, 0.003, 0.4, 0.13, null, 50); this.hiss(t, 0.06, 900, 500, 0.3); break;
      case 'dawn': [65, 69, 72, 76, 79].forEach((n, i) => this.tone('sine', hz(n), t + i * 0.19, 0.04, 0.12, 2.4, this.music)); break;
      default:
    }
  }
}

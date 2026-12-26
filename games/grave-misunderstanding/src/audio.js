// All sound is synthesised, and plays through Phaser's own sound manager (so its mute works).
let ctx, out, musicBus, mgr, noiseBuf, tune = null, timer = null, nextT = 0, step = 0;

export function initAudio(game) {
  mgr = game.sound; ctx = mgr.context; if (!ctx) return;
  out = ctx.createGain(); out.gain.value = 0.55;
  const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(mgr.destination || ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = 0.5; musicBus.connect(out);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  mgr.mute = localStorage.getItem('gm_mute') === '1';
}
export const isMuted = () => !!mgr?.mute;
export function toggleMute() { if (!mgr) return; mgr.mute = !mgr.mute; try { localStorage.setItem('gm_mute', mgr.mute ? '1' : '0'); } catch {} }

const ready = () => ctx && ctx.state === 'running' && !mgr.mute;
function tone(f, t, dur, { type = 'sine', vol = 0.2, to, bus = out, attack = 0.004 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.03);
}
function noise(t, dur, { f = 800, q = 1, vol = 0.2, type = 'bandpass', to } = {}) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur); b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const r = (a, b) => a + Math.random() * (b - a);

const FX = {
  metal(t) { const f = r(620, 760); for (const [m, v] of [[1, 0.12], [2.76, 0.07], [5.4, 0.04]]) tone(f * m, t, 0.5 / Math.sqrt(m), { vol: v }); noise(t, 0.05, { f: 3000, vol: 0.12 }); },
  ceramic(t) { const f = r(1500, 1800); tone(f, t, 0.28, { vol: 0.13 }); tone(f * 2.4, t, 0.14, { vol: 0.05 }); },
  plastic(t) { tone(r(260, 330), t, 0.09, { type: 'triangle', vol: 0.26, to: 150 }); noise(t, 0.05, { f: 1500, vol: 0.12 }); },
  squeak(t) { tone(700, t, 0.13, { type: 'square', vol: 0.06, to: 1500 }); tone(1500, t + 0.14, 0.16, { type: 'square', vol: 0.05, to: 640 }); },
  heavy(t) { tone(110, t, 0.35, { vol: 0.5, to: 45 }); noise(t, 0.12, { f: 220, vol: 0.4, type: 'lowpass' }); },
  soft(t) { noise(t, 0.14, { f: 380, vol: 0.35, type: 'lowpass' }); },
  paper(t) { noise(t, 0.12, { f: 4200, vol: 0.12 }); noise(t + 0.06, 0.08, { f: 5200, vol: 0.08 }); },
  wood(t) { tone(r(300, 360), t, 0.1, { type: 'triangle', vol: 0.3, to: 220 }); },
  bone(t) { tone(r(880, 1120), t, 0.09, { type: 'triangle', vol: 0.16 }); tone(r(1300, 1500), t + 0.05, 0.07, { type: 'triangle', vol: 0.1 }); },
  lift(t) { tone(330, t, 0.07, { type: 'triangle', vol: 0.12, to: 520 }); },
  tick(t) { tone(r(900, 1300), t, 0.035, { type: 'triangle', vol: 0.07 }); },
  pop(t) { tone(220, t, 0.16, { vol: 0.35, to: 900 }); noise(t, 0.04, { f: 1800, vol: 0.2 }); },
  dirt(t) { noise(t, 0.2, { f: 500, to: 180, vol: 0.5, type: 'lowpass' }); },
  brush(t) { noise(t, 0.09, { f: r(2200, 3400), vol: 0.07, q: 0.7 }); },
  epoch(t) { noise(t, 0.4, { f: 300, to: 900, vol: 0.25, type: 'lowpass' }); tone(98, t, 0.3, { vol: 0.35, to: 60 }); },
  flag(t) { tone(392, t, 0.1, { type: 'triangle', vol: 0.2 }); tone(587, t + 0.07, 0.16, { type: 'triangle', vol: 0.18 }); },
  stamp(t) { noise(t, 0.09, { f: 260, vol: 0.6, type: 'lowpass' }); tone(140, t, 0.12, { vol: 0.35, to: 80 }); },
  click(t) { tone(520, t, 0.05, { type: 'triangle', vol: 0.18 }); },
  rule(t) { [659, 784, 988].forEach((f, i) => tone(f, t + i * 0.07, 0.3, { vol: 0.1 })); },
  win(t) { [392, 494, 587, 784, 988].forEach((f, i) => { tone(f, t + i * 0.1, 0.5, { type: 'triangle', vol: 0.18 }); tone(f / 2, t + i * 0.1, 0.4, { vol: 0.12 }); }); },
  lose(t) { [330, 311, 294, 220].forEach((f, i) => tone(f, t + i * 0.18, i === 3 ? 0.6 : 0.2, { type: 'triangle', vol: 0.16 })); },
  gentle(t) { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.32, 1.8, { vol: 0.09, attack: 0.02 })); },
  talkPim(t) { for (let i = 0; i < 3; i++) tone(r(480, 620), t + i * 0.07, 0.06, { type: 'triangle', vol: 0.09 }); },
  talkProf(t) { for (let i = 0; i < 4; i++) tone(r(170, 240), t + i * 0.08, 0.075, { type: 'sawtooth', vol: 0.05 }); },
};
export function sfx(name) { if (!ready() || !FX[name]) return; try { FX[name](ctx.currentTime + 0.005); } catch {} }

// waltzes, in eighths-of-a-bar. 0 is a rest.
const N = (n) => 440 * 2 ** ((n - 69) / 12);
const TUNES = {
  bury: { beat: 0.34, type: 'triangle', vol: 0.15, len: 0.5,
    mel: [74, 0, 77, 81, 0, 77, 76, 0, 73, 69, 0, 0, 74, 0, 77, 82, 81, 79, 81, 0, 0, 0, 0, 0, 79, 0, 82, 86, 0, 82, 81, 0, 77, 74, 0, 0, 76, 77, 76, 73, 0, 69, 74, 0, 0, 0, 0, 0],
    bass: [38, 45, 38, 33, 43, 38, 45, 45, 43, 38, 45, 38, 33, 45, 38, 38] },
  museum: { beat: 0.42, type: 'sine', vol: 0.12, len: 1.1,
    mel: [74, 0, 0, 78, 0, 81, 79, 0, 76, 73, 0, 0, 71, 0, 0, 74, 0, 78, 76, 0, 0, 0, 0, 0, 79, 0, 0, 83, 0, 79, 78, 0, 74, 71, 0, 0, 76, 0, 73, 69, 0, 73, 74, 0, 0, 0, 0, 0],
    bass: [38, 38, 45, 45, 47, 47, 45, 45, 43, 43, 38, 47, 40, 45, 38, 38] },
  quiet: { beat: 0.62, type: 'sine', vol: 0.12, len: 1.9,
    mel: [79, 0, 0, 83, 0, 0, 81, 0, 78, 74, 0, 0, 76, 0, 0, 79, 0, 0, 78, 0, 0, 0, 0, 0, 76, 0, 0, 79, 0, 0, 74, 0, 0, 71, 0, 0, 72, 0, 74, 78, 0, 0, 79, 0, 0, 0, 0, 0],
    bass: [43, 43, 50, 50, 48, 48, 50, 50, 48, 48, 43, 40, 45, 50, 43, 43] },
};
export function music(name) {
  if (tune === name) return; tune = name; step = 0; nextT = 0;
  if (!timer) timer = setInterval(() => {
    const T = TUNES[tune]; if (!T || !ctx || ctx.state !== 'running') return;
    if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.1;
    while (nextT < ctx.currentTime + 1.3) {
      const m = T.mel[step % T.mel.length], bar = Math.floor(step / 3) % T.bass.length, b = T.bass[bar], beat = step % 3;
      if (m) { tone(N(m), nextT, T.beat * T.len * 3, { type: T.type, vol: T.vol, bus: musicBus }); if (tune !== 'bury') tone(N(m) * 2.01, nextT, T.beat * T.len, { vol: T.vol * 0.25, bus: musicBus }); }
      if (beat === 0) tone(N(b), nextT, T.beat * 1.8, { type: 'triangle', vol: 0.2, bus: musicBus });
      else if (tune !== 'quiet' || beat === 1) for (const q of [12, 19]) tone(N(b + q), nextT, T.beat * 0.7, { type: 'sine', vol: 0.045, bus: musicBus });
      step++; nextT += T.beat;
    }
  }, 250);
}

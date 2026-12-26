import { NAMES, SR, render, pianoNote } from './synth.js';

const AC = window.AudioContext || window.webkitAudioContext;
export const ctx = new AC({ latencyHint: 'interactive' });
const bufs = {}, piano = {};
let master, props, music, room, muted = false;
export const buses = () => ({ master, props, music, room });
const PIANO_NOTES = []; for (let m = 33; m <= 90; m += 3) PIANO_NOTES.push(m);

const toBuffer = (x) => { const b = ctx.createBuffer(1, x.length, SR); b.copyToChannel(x, 0); return b; };

function wire() {
  master = ctx.createGain(); master.gain.value = .9;
  const lim = ctx.createDynamicsCompressor();
  lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12;
  master.connect(lim); lim.connect(ctx.destination);
  const bus = (g) => { const n = ctx.createGain(); n.gain.value = g; n.connect(master); return n; };
  props = bus(1); music = bus(.42); room = bus(.7);
  try { muted = localStorage.getItem('cfh-mute') === '1'; } catch (e) { /* private window */ }
  master.gain.value = muted ? 0 : .9;
}

// One small piece of work per call, so the loading bar can move.
export function* build() {
  wire();
  for (const n of NAMES) { bufs[n] = render(n).map(toBuffer); yield; }
  for (const m of PIANO_NOTES) { piano[m] = toBuffer(pianoNote(m)); yield; }
}
export const BUILD_STEPS = NAMES.length + PIANO_NOTES.length;

export const unlock = () => { if (ctx.state !== 'running') ctx.resume().catch(() => {}); };
export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted; master.gain.setTargetAtTime(muted ? 0 : .9, ctx.currentTime, .02);
  try { localStorage.setItem('cfh-mute', muted ? '1' : '0'); } catch (e) { /* fine */ }
  return muted;
}

function src(name, v, rate, dest, gain, when, pan = 0, loop = false) {
  const list = bufs[name], s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = list[((v % list.length) + list.length) % list.length]; s.playbackRate.value = rate; s.loop = loop;
  g.gain.value = gain; s.connect(g);
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); } else g.connect(dest);
  s.start(Math.max(when, ctx.currentTime)); return { s, g };
}
export const fx = (name, gain = 1, when = ctx.currentTime, rate = 1, v = (Math.random() * 3) | 0) => src(name, v, rate, room, gain, when);

// A struck prop. x (0..1) is where along the prop you hit it, s (0..1) how hard.
export function hit(e, when = ctx.currentTime) {
  const rate = Math.pow(2, ((e.x ?? .5) - .5) * .8);
  return src(e.n, e.v || 0, rate, props, .55 + .45 * (e.s ?? .8), when, ((e.x ?? .5) - .5) * .3);
}
// A held prop. set(level, pitch) follows the hand.
const HOLD = { door: 'creak', sheet: 'sheet', wind: 'wind', horn: 'horn', straw: 'straw', whistle: 'whistle' };
export function hold(p, level, pitch, when = ctx.currentTime) {
  const { s, g } = src(HOLD[p], 0, pitch, props, 0, when, 0, true);
  const t0 = Math.max(when, ctx.currentTime);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(level, t0 + .025);
  return {
    set(l, r, t = ctx.currentTime) { g.gain.setTargetAtTime(l, t, .04); s.playbackRate.setTargetAtTime(r, t, .03); },
    stop(t = ctx.currentTime) { t = Math.max(t, ctx.currentTime); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .025); s.stop(t + .2); },
  };
}
// Replays a recorded held prop exactly, curve and all.
export function replayHold(e, when) {
  const h = hold(e.p, e.c[0][1], e.c[0][2], when);
  for (const [dt, l, r] of e.c) h.set(l, r, Math.max(ctx.currentTime, when + dt));
  h.stop(when + e.d); return h;
}
export function note(midi, vel, when, dur = 1) {
  let k = PIANO_NOTES[0]; for (const m of PIANO_NOTES) if (Math.abs(m - midi) < Math.abs(k - midi)) k = m;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = piano[k]; s.playbackRate.value = Math.pow(2, (midi - k) / 12);
  const t = Math.max(when, ctx.currentTime);
  g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + dur, .09); s.connect(g); g.connect(music); s.start(t); s.stop(t + dur + .7);
  return { s, g };
}
export function loopRoom(name, gain) {
  const { s, g } = src(name, 0, 1, room, 0, ctx.currentTime, 0, true); g.gain.setTargetAtTime(gain, ctx.currentTime, .1);
  return { stop() { g.gain.setTargetAtTime(0, ctx.currentTime, .1); s.stop(ctx.currentTime + .6); } };
}
export function meter() { // for measuring the real mix while testing
  const a = ctx.createAnalyser(); a.fftSize = 2048; master.connect(a); const d = new Float32Array(2048);
  return () => { a.getFloatTimeDomainData(d); let m = 0, r = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); r += v * v; } return [m, Math.sqrt(r / d.length)]; };
}

// Film time comes from the audio clock, so picture and sound can't drift apart.
export class FilmClock {
  constructor() { this.t0 = 0; this.manual = null; this.perf0 = 0; this.fallback = false; }
  start(lead = 0) {
    this.t0 = ctx.currentTime + lead; this.perf0 = performance.now() / 1000 + lead; this.a0 = ctx.currentTime; this.manual = null; this.fallback = false;
  }
  // if a browser refuses to run audio at all, the film still has to move
  now() {
    if (this.manual !== null) return this.manual;
    if (!this.fallback && ctx.state !== 'running' && ctx.currentTime === this.a0 && performance.now() / 1000 - this.perf0 > 1.2) this.fallback = true;
    return this.fallback ? performance.now() / 1000 - this.perf0 : ctx.currentTime - this.t0;
  }
  // what you see is matched to what you hear, not to when it was sent to the speakers
  picture() { return this.now() - (this.manual === null ? Math.min(.25, ctx.outputLatency || 0) : 0); }
  at(filmT) { return this.t0 + filmT; }
}

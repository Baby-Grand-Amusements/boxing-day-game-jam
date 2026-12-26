// Development only: contact sheets of the films. Never part of the built game.
import { Film } from './film.js';
import { REELS } from './take.js';
const h0 = window.__cfh; h0.t0 = performance.now();
window.__cfh.sheet = async (reel, times, cols = 4) => {
  if (h0.scene().scene.key === "Boot") return "booting"; const h = h0, s = h.scene(), film = new Film(s, REELS[reel]), cam = film.camera(0, 0, 640, 400), W = 1280 / cols, H = W * .625, S = s.S;
  const out = document.createElement('canvas'); out.width = 1280; out.height = Math.ceil(times.length / cols) * H; const g = out.getContext('2d');
  for (let i = 0; i < times.length; i++) { film.last = -1; film.render(times[i]); await new Promise(r => h.game.renderer.snapshotArea(0, 0, 640 * S, 400 * S, im => { g.drawImage(im, (i % cols) * W, Math.floor(i / cols) * H, W - 3, H - 3); r(); })); g.fillStyle = '#ff0'; g.font = '14px monospace'; g.fillText(times[i], (i % cols) * W + 4, Math.floor(i / cols) * H + 14); }
  s.cameras.remove(cam); film.destroy(); document.getElementById('sheet')?.remove(); out.id = 'sheet'; out.style.cssText = 'position:fixed;left:0;top:0;width:1280px;z-index:9'; out.onclick = () => out.remove(); document.body.append(out); return 'ok';
};
// When the test pane is hidden the browser stops giving out animation frames. Keep the loop going from a worker timer.
let last = performance.now(); (function raf() { last = performance.now(); requestAnimationFrame(raf); })(); h0.synthetic = 0;
new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)']))).onmessage = () => { const n = performance.now(); if (n - last > 120) { h0.synthetic++; h0.game.loop.step(n); } };
h0.ready = () => new Promise(r => { const i = setInterval(() => { if (h0.scene()?.scene.key === 'Title') { clearInterval(i); setTimeout(() => r(performance.now()), 500); } }, 50); setTimeout(() => r('timeout'), 30000); });

// Plays the current reel by itself. pick(cue) says which prop to use; late is how late the hands are.
h0.auto = (pick = c => c.p, late = .06) => new Promise(done => {
  const s = h0.scene(), cues = s.reel.cues.map(c => ({ ...c })); const T = s.table; const i = setInterval(() => {
    if (s.state !== 'rec') { if (s.state === 'done') { clearInterval(i); done(s.done.res.map(r => r.s[0]).join('')); } return; }
    const t = s.clock.picture(); for (const c of cues) { const id = pick(c), sl = id && T.slots.find(q => q.id === id); if (!sl) continue;
      if (!c.a && t >= c.t + late) { c.a = 1; if (c.w === 'BAM' || c.w === 'SLAM') { if (sl.P.slam) continue; } sl.key = true; T.press(sl, .5); c.rel = t + (c.d ? c.d - .02 : .09); c.sl = sl; }
      if (c.rel && t >= c.rel) { c.rel = 0; c.sl.key = false; T.release(c.sl); } }
  }, 8); });
// Freeze at a film time so a screenshot can catch it; __cfh.ctx.resume() carries on.
h0.freeze = (t) => new Promise(r => { h0.ctx.resume(); const i = setInterval(() => { const n = h0.scene().clock?.picture?.() ?? -9; if (n >= t) { clearInterval(i); h0.ctx.suspend(); setTimeout(() => r([h0.scene().scene.key, +n.toFixed(2)]), 60); } }, 4); setTimeout(() => { clearInterval(i); r('late'); }, 40000); });
h0.boot = async () => { await h0.ready(); };
h0.play = async (reel, pick, late) => { h0.scene().go('Studio', { reel, quick: true }); await new Promise(r => setTimeout(r, 1500)); h0.scene().lead(); h0.R = null; h0.auto(pick, late).then(x => { h0.R = x; }); };
// Write a finished take straight into the screening, without sitting through the recording.
h0.fake = (reel, pick = c => c.p, go = 'Screening') => { const r = REELS[reel], ev = [], P = h0.props, res = r.cues.map(c => { const p = pick(c); if (!p) return { s: 'silent', p: null }; return { s: c.any ? 'pick' : p === c.p ? 'true' : 'bold', p }; });
  r.cues.forEach((c, i) => { const p = res[i].p; if (!p) return; const q = P[p]; if (q.slam && /SLAM|BAM/.test(c.w)) { ev.push({ p, k: 'hit', n: 'slam', t: c.t, x: .5, s: 1, v: 0, cue: i }); return; } if (q.hold) { const d = c.d || .4, cc = []; for (let u = 0; u < d; u += .06) cc.push([u, .8, p === 'whistle' ? 1.7 - u / d : 1]); ev.push({ p, k: 'hold', t: c.t, d, c: cc, cue: i }); } else ev.push({ p, k: 'hit', n: q.n, t: c.t, x: .5, s: .9, v: i, cue: i }); });
  ev.sort((a, b) => a.t - b.t); const tk = { reel: r.id, ev, res, extra: 0 }; h0.save.takes[r.id] = tk; h0.scene().go(go, { reel, take: tk }); };
import { PROPS } from './props.js'; import { save } from './take.js'; h0.props = PROPS; h0.save = save;
import * as A from './audio.js'; h0.A = A;
// Record the real output against the film clock, for measuring.
h0.capture = (from, to, tap) => new Promise(done => { const c = A.ctx, sp = c.createScriptProcessor(1024, 1, 1), n = Math.ceil((to - from) * c.sampleRate), b = new Float32Array(n), t0 = h0.scene().clock.t0; tap.connect(sp); sp.connect(c.destination);
  sp.onaudioprocess = e => { const at = Math.round((e.playbackTime - 2048 / c.sampleRate - t0 - from) * c.sampleRate), d = e.inputBuffer.getChannelData(0); for (let i = 0; i < d.length; i++) if (at + i >= 0 && at + i < n) b[at + i] = d[i]; if (at > n) { sp.disconnect(); try { tap.disconnect(sp); } catch (x) { /* gone */ } done(b); } }; });

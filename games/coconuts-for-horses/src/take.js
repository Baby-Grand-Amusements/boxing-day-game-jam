import { western } from './reels/western.js';
import { snow } from './reels/snow.js';
import { soup } from './reels/soup.js';
import { home } from './reels/home.js';
export const REELS = [western, snow, soup, home];
for (const r of REELS) r.cues.sort((a, b) => a.t - b.t);

// What the player has made so far, kept in this browser only.
const KEY = 'coconuts-for-horses';
export const save = { done: 0, takes: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private window */ } };

// Listens to the performance and works out which picture each noise belongs to.
export class Take {
  constructor(reel) { this.reel = reel; this.ev = []; this.res = reel.cues.map(() => ({ s: 'silent', p: null })); this.extra = 0; }
  add(e, t) {
    e.t = t; this.ev.push(e); if (e.soft) return null;
    let best = -1, cost = 9;
    this.reel.cues.forEach((c, i) => {
      const d = c.d || 0, off = t - c.t; if (off < -.45 || off > (d ? d * .85 : .32)) return; if (!d && off < -.32) return;
      if (this.res[i].s === 'true' || (this.res[i].s !== 'silent' && !d && c.p !== e.p)) return;
      const k = (d && off > 0 ? .02 : Math.abs(off)) - (c.p === e.p ? .15 : 0); if (k < cost) { cost = k; best = i; }
    });
    if (best < 0) { // more noise inside a long sound still belongs to it
      best = this.reel.cues.findIndex(c => c.d && t >= c.t - .2 && t < c.t + c.d + .1); if (best >= 0) { e.cue = best; return null; }
      this.extra++; return null;
    }
    const c = this.reel.cues[best], was = this.res[best].s; e.cue = best; e.off = t - c.t; if (c.d && e.off > .4) e.off = 0;
    const s = c.any ? 'pick' : c.p === e.p ? 'true' : 'bold'; if (was === 'silent' || s === 'true') this.res[best] = { s, p: e.p, slam: e.n === 'slam' };
    return was === 'silent' || s === 'true' ? { cue: c, i: best, s } : null;
  }
  finish() { // Miss Pruitt in editing moves the late ones most of the way back
    let nud = 0; for (const e of this.ev) { if (!e.soft) nud = e.off ? e.off * .7 : 0; e.t = Math.max(0, e.t - nud); delete e.done; if (e.d) e.d = Math.min(e.d, 12); }
    this.ev.sort((a, b) => a.t - b.t); return { reel: this.reel.id, ev: this.ev.map(e => ({ ...e, t: +e.t.toFixed(3), x: e.x && +e.x.toFixed(2), s: e.s && +e.s.toFixed(2) })), res: this.res, extra: this.extra };
  }
}
export const tally = (tk) => { const n = { true: 0, bold: 0, pick: 0, silent: 0 }; tk.res.forEach(r => { n[r.s]++; }); return n; };
// what mostly made the noise for a given thing in the picture
export function voiceOf(id, groups) {
  const tk = save.takes[id], reel = REELS.find(r => r.id === id); if (!tk) return null; const c = {};
  reel.cues.forEach((q, i) => { const p = tk.res[i]?.p; if (groups.includes(q.g) && p) c[p] = (c[p] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || null;
}

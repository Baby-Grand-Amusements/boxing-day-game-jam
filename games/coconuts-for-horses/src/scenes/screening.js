import { Base, audience, curtainTex } from '../ui.js';
import { Film } from '../film.js';
import { Letters } from '../letters.js';
import { FilmClock, ctx, fx, hit, replayHold } from '../audio.js';
import { Pianist } from '../music.js';
import { REELS } from '../take.js';
import { piece } from '../paper.js';

export class Screening extends Base {
  constructor() { super('Screening'); }
  init(d) { this.no = d.reel; this.take = d.take; this.replay = d.replay; }
  create() {
    this.setup(); const r = this.reel = REELS[this.no]; this.add.rectangle(0, 0, 1280, 720, 0x140d10).setOrigin(0); this.glow = this.add.rectangle(640, 300, 960, 600, 0xf3ecdc, .05);
    this.film = new Film(this, r); this.cam = this.film.camera(212, 24, 856, 535); this.letters = new Letters(this, this.film, r);
    // everything in front of the screen needs its own camera, above the projector's
    const F = 12000, front = this.cameras.add(0, 0, this.scale.width, this.scale.height).setOrigin(0, 0).setZoom(this.S).setScroll(F, 0); this.front = front; const G = this.add.container(F, 0); curtainTex(this);
    this.cl = piece(this, G, 'curtain', 0, -20, 0, 0, 1); this.cr = piece(this, G, 'curtain', 1280, -20, 700, 0, 1); this.cr.setFlipX(true); this.heads = audience(this); this.heads.forEach(h => G.add(h.c)); G.add(this.sk = this.text(1262, 18, this.replay ? 'Esc: back' : 'Enter: skip to the reviews', 'Special Elite', 14, '#c9a98f', { ox: 1 })); this.mb = this.text(18, 18, '', 'Special Elite', 14, '#c9a98f', { ox: 0 }); G.add(this.mb); this.showMute(); this.mb.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.mute());
    this.sk.setInteractive({ useHandCursor: true }).on('pointerup', () => this.end()); this.input.keyboard.on('keydown-ENTER', () => this.end());
    this.clock = new FilmClock(); this.clock.start(2.1); this.piano = new Pianist(r.id, this.clock, { gain: 1 }); this.ei = 0; this.last = { laugh: -9, cough: -9, gasp: -9 }; this.live = []; this.clapped = false; fx('cough', .35, ctx.currentTime + .5);
    this.miss = r.cues.map((c, i) => ({ t: c.t + (c.d || 0) + .5, i })).filter(m => this.take.res[m.i]?.s === 'silent'); this.film.render(0); this.open = 0; this.events.once('shutdown', () => this.stopAll()); this.fadeIn();
  }
  stopAll() { this.piano.hush(); this.live.forEach(l => { try { l.stop ? l.stop() : l.s.stop(); } catch (e) { /* finished */ } }); }
  end() { if (this.replay) this.go('Title'); else this.go('Review', { take: this.take, reel: this.no }); }
  feel(kind, t, amount) { // what the room does
    if (kind === 'laugh') { this.heads.forEach(h => { if (!h.ida) h.joy = Math.max(h.joy, amount * (.5 + ((h.ph * 7) % 1) * .8)); }); if (t - this.last.laugh > 1.7) { this.last.laugh = t; fx('laugh', .28 + amount * .3, this.clock.at(t + .14)); } }
    if (kind === 'gasp' && t - this.last.gasp > 5) { this.last.gasp = t; fx('gasp', .4, this.clock.at(t + .1)); this.heads.forEach(h => { if (!h.ida) h.lean = 1; }); }
    if (kind === 'cough' && t - this.last.cough > 4.5) { this.last.cough = t; fx('cough', .45, ctx.currentTime); const h = this.heads[(Math.floor(t * 3) * 5) % 9]; h.cough = 1; }
  }
  update(time, dt) {
    const t = this.clock.now(), pic = this.clock.picture(), ev = this.take.ev; this.piano.update();
    while (this.ei < ev.length && ev[this.ei].t < t + .25) { // sounds go to the audio clock early, so a dropped frame can't move them
      const e = ev[this.ei++], when = this.clock.at(e.t); if (e.t < t - .1) continue; this.live.push(e.k === 'hold' ? replayHold(e, when) : hit(e, when)); if (e.soft) continue; const r = e.cue !== undefined && this.take.res[e.cue], c = r && this.reel.cues[e.cue];
      this.time.delayedCall(Math.max(0, (e.t - t) * 1000), () => { if (this.leaving) return; this.heads.find(h => h.ida).joy = Math.min(1, .55 + (r && r.s !== 'true' ? .5 : 0)); if (!r) return; if (r.s === 'pick') this.feel('laugh', e.t, 1); else if (r.s === 'bold' && r.p === e.p) this.feel('laugh', e.t, .6); else if (/POW|SLAM|BAM|CRUMP|boing/.test(c.w)) this.feel('gasp', e.t); });
    }
    while (this.miss.length && this.miss[0].t < t) this.feel('cough', this.miss.shift().t);
    if (pic >= 0) { this.film.render(Math.min(pic, this.reel.len - .05)); this.letters.play(pic, ev); }
    this.open = Math.min(1, Math.max(0, (t + 1.7) / 1.5)); if (t > this.reel.len + .6) this.open = Math.max(0, 1 - (t - this.reel.len - .6) / 1.2); const o = this.open * this.open * (3 - 2 * this.open); this.cl.x = -500 * o; this.cr.x = 1280 + 500 * o; this.cl.scaleX = this.cr.scaleX = 1; this.glow.setAlpha(.04 + .03 * Math.sin(time * .02));
    if (t > this.reel.len - 1.2 && !this.clapped) { this.clapped = true; const n = this.take.res.filter(r => r.s !== 'silent').length / this.take.res.length; if (n > .35) { fx('applause', .35 + n * .5); this.clap = 1; } else fx('cough', .5); }
    for (const h of this.heads) { h.joy = Math.max(0, h.joy - dt / (h.ida ? 700 : 1500)); h.lean = Math.max(0, (h.lean || 0) - dt / 1200); h.cough = Math.max(0, (h.cough || 0) - dt / 500); const cl = this.clap && t < this.reel.len + 2.4 ? .35 : 0, j = Math.max(h.joy, cl); h.h.y = -Math.abs(Math.sin(time * .012 * h.sp + h.ph)) * j * 20 - h.lean * 12 - h.cough * 9 + Math.sin(time * .0011 + h.ph) * 1.5; h.h.rotation = Math.sin(time * .006 * h.sp + h.ph) * j * .1 + h.cough * .14; }
    if (t > this.reel.len + 2.6) this.end();
  }
}

import { Base } from '../ui.js';
import { Film, FW, FH } from '../film.js';
import { Table, PROPS } from '../props.js';
import { Letters } from '../letters.js';
import { FilmClock, fx, ctx, hit, loopRoom } from '../audio.js';
import { Pianist } from '../music.js';
import { save, store, voiceOf } from '../take.js';
import { home, LAST } from '../reels/home.js';
import { GUESS } from '../reviews.js';
import { piece } from '../paper.js';

// The fourth reel. No rings, no public. It plays once, live, and then it listens.
export class Home extends Base {
  constructor() { super('Home'); }
  create() {
    this.setup(); this.room(true); this.clock = new FilmClock(); this.state = 'can'; this.ev = []; this.roar = voiceOf('soup', ['roar']); const ids = [...home.table]; if (this.roar && !ids.includes(this.roar)) ids[5] = this.roar;
    this.film = new Film(this, { ...home, cues: [] }); this.cam = this.film.camera(290, 14, 700, 437.5); this.table = new Table(this, ids, { onEvent: (e) => this.noise(e) }); this.letters = new Letters(this, this.film, { cues: [] }); this.live = {}; this.film.scene.live = { hit: -9, hold: 0, tap: -9, joy: 0, n: 0 };
    this.cap = this.text(640, 432, '', 'Special Elite', 25, '#f3e9d2', { align: 'center' }); this.muteButton(1146, 28); this.text(1140, 440, 'Esc: leave', 'Special Elite', 13, '#8d93a3');
    this.capF = this.add.text(FW / 2, FH - 52, '', { fontFamily: 'Special Elite', fontSize: 31, color: '#fff8e6', stroke: '#12100e', strokeThickness: 9, align: 'center' }).setOrigin(.5).setResolution(this.S * 1.2); this.film.marks.add(this.capF);
    this.cam.setVisible(false); const c = this.add.container(640, 250); const s = this.sheet(0, 0, 560, 350, -.01, '#e6e2d6'); c.add(s); s.add([this.text(0, -128, 'No telegram tonight.', 'Limelight', 30, '#3a4656'), this.text(0, -14, 'There’s a can on your table with no label.\n\nNo rings on this one, and no public.\nPlay whatever you hear, or don’t.', 'Special Elite', 21, '#2a2a2e', { align: 'center', gap: 8 })]);
    const b = this.button(0, 124, 'Thread it (Enter)', () => { c.destroy(); this.begin(); }, { w: 250, key: ['ENTER'] }); c.add(b); this.events.once('shutdown', () => { this.proj?.stop(); this.piano?.hush(); this.table.letGo(); }); this.fadeIn();
  }
  begin() { if (this.state !== 'can') return; this.state = 'film'; this.cam.setVisible(true); this.table.live = true; this.clock.start(1); this.proj = loopRoom('projector', .07); this.piano = new Pianist('home', this.clock, { gain: 1.25 }); this.round = 0; this.phrase = []; this.quiet = 0; }
  noise(e) {
    const t = this.clock.picture(); e.t = t; if (e.soft) return; const L = this.film.scene.live; if (t < LAST) { e.at = [150 + (this.letters.n * 197) % 500, 96 + (this.letters.n * 67) % 70]; e.size = 44; this.ev.push({ p: e.p, t }); }
    else { e.at = [200 + (this.letters.n * 61) % 150, 292 - (this.letters.n * 37) % 60]; e.size = 54; if (e.k === 'hit') { L.hit = t; L.n++; } }
    this.letters.spawn(e); if (this.state === 'listen') { this.phrase.push({ p: e.p, t, e }); this.quiet = 0; }
  }
  say(s) { this.capF.setText(s).setAlpha(0); this.tweens.killTweensOf(this.capF); this.tweens.add({ targets: this.capF, alpha: 1, duration: 260 }); }
  tap(at) { fx('tap', .8, this.clock.at(at)); this.time.delayedCall(Math.max(0, (at - this.clock.now()) * 1000), () => { if (this.leaving) return; this.film.scene.live.tap = this.clock.picture(); const e = { p: 'coconuts', k: 'hit', t: this.clock.picture(), at: [560 + (this.letters.n * 41) % 90, 300 - (this.letters.n * 29) % 40], size: 34 }; this.letters.spawn(e); const o = this.letters.list[this.letters.list.length - 1]; o.o.setText('tap').setColor('#ff8a70'); }); }
  update(time, dt) {
    this.table.update(Math.min(dt, 100)); if (this.state === 'can') return; const t = this.clock.picture(), L = this.film.scene.live; this.piano.update(); if (t >= 0) this.film.render(t); L.hold = this.table.slots.some(s => s.on && s.v) ? 1 : 0; this.letters.update(t);
    if (this.state === 'film' && t > LAST + 2.6) { this.state = 'listen'; this.idle = 0; this.say('Her hand is flat on the table.\nPlay her something.'); }
    else if (this.state === 'listen') {
      this.quiet += dt / 1000; if (L.hold) this.quiet = 0; if (this.quiet > 1.5 && this.phrase.length) this.reply(); else if (!this.phrase.length && this.quiet > 16) { this.quiet = 0; this.idle++; if (this.idle === 1) this.say('Anything on the table. She’ll feel it.'); else this.reply(); }
    } else if (this.state === 'ask' && t > this.until) { this.state = 'listen'; this.quiet = 0; this.phrase = []; if (this.round < 2) this.say('“Another.”'); }
    else if (this.state === 'shave' && t > this.until) { this.state = 'bits'; this.phrase = []; this.b0 = this.letters.n; this.quiet = 0; this.say('…'); }
    else if (this.state === 'bits') { this.quiet += dt / 1000; const n = this.letters.n - this.b0; if (n >= 2 || (n === 1 && this.quiet > 2.2) || this.quiet > 14) { this.state = 'end'; this.endT = t; L.joy = 2; L.end = t; [0, .45, .9].forEach((d, i) => this.time.delayedCall(350 + d * 1000, () => { if (this.leaving) return; this.letters.spawn({ p: 'duck', k: 'hit', t: this.clock.picture(), at: [520 + i * 50, 236 - i * 74], size: 44 + i * 16, linger: 1.4 - i * .3 }); const o = this.letters.list[this.letters.list.length - 1].o; o.setText('HA').setColor('#ff7a5c'); this.letters.list[this.letters.list.length - 1].e.k = 'ha'; })); this.say(n ? '' : 'It’s all right. She knows how it goes.'); if (!n) { this.tap(this.clock.now() + .6); this.tap(this.clock.now() + 1); } } else if (n === 0 && this.quiet > 6) this.capF.setText('(two more)'); }
    else if (this.state === 'end') { const u = t - this.endT; this.film.irisG.clear(); if (u > 1.8) this.film.iris(410, 300, Math.max(0, 620 * (1 - (u - 1.8) / 2.6))); this.film.last = -1; if (u > 5) { save.done = 4; save.home = this.ev.reduce((o, e) => { o[e.p] = (o[e.p] || 0) + 1; return o; }, {}); store(); this.go('Credits'); } }
  }
  reply() { // she taps back the rhythm you gave her, and says what it was
    const L = this.film.scene.live, now = this.clock.now() + .15, ph = this.phrase.slice(0, 9); this.round++; const p = ph.length ? ph[ph.length - 1].p : null; let at = now;
    if (ph.length) { ph.forEach((q, i) => { at = now + Math.min(q.t - ph[0].t, 4.5); if (i === 0 || q.t - ph[i - 1].t > .07) this.tap(at); }); L.joy = 1; this.say(p === this.roar ? '“The MONSTER.”' : GUESS[p]); }
    this.until = at + 2.4; this.state = 'ask'; if (this.round >= 2) { this.time.delayedCall((at + 2.2 - this.clock.now()) * 1000, () => { if (this.leaving) return; this.say('“Now me.”'); }); const s = at + 3.6; this.state = 'shave'; [0, .4, .6, .8, 1.2].forEach(d => this.tap(s + d)); this.until = s + 1.45; }
  }
}

export class Credits extends Base {
  constructor() { super('Credits'); }
  create() {
    this.setup(); this.add.rectangle(0, 0, 1280, 720, 0x12100e).setOrigin(0); const v = (id, g) => { const p = voiceOf(id, g); return p ? cap(PROPS[p].made) : 'Itself (silent)'; }, cap = (s) => s[0].toUpperCase() + s.slice(1);
    this.text(420, 62, 'THE PLAYERS', 'Limelight', 40, '#ffd27a'); const rows = [['The horse', v('western', ['horse'])], ['The hero’s fists', v('western', ['punch'])], ['The knives', v('western', ['knife'])], ['The barman’s glass', v('western', ['glass'])], ['The snow', v('snow', ['snow'])], ['The goose', v('snow', ['goose'])], ['The uncle’s door', v('snow', ['door'])], ['The storm', v('soup', ['thunder'])], ['The Professor, falling', v('soup', ['faller'])], ['The monster', v('soup', ['monster'])], ['The monster’s roar', v('soup', ['roar'])], ['The duck', v('soup', ['duck'])]];
    rows.forEach(([a, b], i) => { const y = 122 + i * 36; const o = [this.text(400, y, a, 'Special Elite', 20, '#b9b09d', { ox: 1 }), this.text(440, y, b, 'Special Elite', 20, '#f3e9d2', { ox: 0 })]; o.forEach(q => { q.setAlpha(0); this.tweens.add({ targets: q, alpha: 1, delay: 400 + i * 230, duration: 300 }); }); });
    const y = 580; [this.text(420, y, 'Sound and painted letters by', 'Special Elite', 19, '#b9b09d'), this.text(420, y + 42, 'YOU', 'Limelight', 54, '#ffd27a')].forEach(q => { q.setAlpha(0); this.tweens.add({ targets: q, alpha: 1, delay: 3400, duration: 500 }); });
    const c = this.sheet(986, 270, 430, 390, .02, '#dfe7ea'); piece(this, c, 'red-hat', -150, -192, 45, 40).setScale(.62).setRotation(-.1);
    const m = save.home || {}, n = Object.values(m).reduce((a, b) => a + b, 0), top = Object.keys(m).sort((a, b) => m[b] - m[a])[0]; const first = n === 0 ? 'You left the walk home quiet.\nI think that was right.' : n < 10 ? `You hardly touched the walk home.\nJust a little ${PROPS[top].word}. I liked that.` : n < 45 ? `So that’s what the street sounds like.\nI’d wondered. Mostly ${PROPS[top].word}.` : `The whole street went ${PROPS[top].word}!\nThe neighbours must have been furious.`;
    c.add(this.text(0, -8, `${first}\n\nPeople ask what a deaf woman wants\nwith a seat at the talkies.\nI tell them I know somebody in the\nsound business, who paints it where\nI can see it.\n\nSame seat tomorrow.`, 'Caveat Brush', 25, '#24425c', { align: 'center', gap: 1 })); c.add(this.text(150, 166, 'Ida', 'Caveat Brush', 34, '#c03a28')); c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, delay: 4200, duration: 600 });
    this.button(986, 540, 'Back to the title (Enter)', () => this.go('Title'), { w: 290, key: ['ENTER'] }); this.text(986, 604, 'Your three pictures are in the cans there.\nWatch them any time, or make new ones.', 'Special Elite', 16, '#8f8676', { align: 'center', gap: 6 }); this.muteButton(1190, 26); this.fadeIn(); hit({ n: 'coconuts', x: .4, s: .6, v: 0 }, ctx.currentTime + 3.4); hit({ n: 'coconuts', x: .6, s: .6, v: 1 }, ctx.currentTime + 3.75);
  }
}

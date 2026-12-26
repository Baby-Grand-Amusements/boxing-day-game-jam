import { Base } from '../ui.js';
import { Film, Pencil, FH, FW, LEAD } from '../film.js';
import { Table, PROPS } from '../props.js';
import { FilmClock, fx, loopRoom, ctx } from '../audio.js';
import { Pianist } from '../music.js';
import { REELS, Take, save, store, tally } from '../take.js';
import { cut, ell, line, box, piece, tex, after, before, Horse } from '../paper.js';

const WIRE = [
  'TO SOUND DEPARTMENT\n\nPICTURES TALK NOW. OURS DO NOT.\nSOUND TRUCK HAS DRIVEN INTO LAKE.\nYOU ARE THE SOUND DEPARTMENT NOW.\nHAVE SENT COCONUTS.\n\nPEMBERWICK, HEAD OF PICTURES',
  'TO SOUND DEPARTMENT\n\nPUBLIC DID NOT ASK FOR MONEY BACK.\nTHIS IS A FIRST. NEXT PICTURE IS\nVERY SAD. HAVE CONFISCATED DUCK.\n\nPEMBERWICK, HEAD OF PICTURES',
  'TO SOUND DEPARTMENT\n\nMONSTER PICTURE. BUDGET FOR ROAR\nWAS NOT APPROVED. PLEASE ROAR WITH\nWHAT YOU HAVE. DUCK RETURNED\nWITH APOLOGIES TO DUCK.\n\nPEMBERWICK, HEAD OF PICTURES',
];
const HOW = [
  ['The film plays silent.', 'When an orange ring closes, make that noise. If the ring fills up, hold the noise.', 'Then we show it to the public.', 'You also paint each noise on the film\nas a word. Nobody asked you to.'],
  ['Same as before: rings, noises, public.', 'Wrong noises are allowed if you mean them.', 'Where the pencil says “you pick”, there is no right one.'],
  ['Nothing on this table is a roar.', 'So nothing on this table is the wrong roar.', 'Go big.'],
];

export class Studio extends Base {
  constructor() { super('Studio'); }
  init(d) { this.no = d.reel || 0; this.quick = d.quick; }
  create() {
    this.setup(); this.reel = REELS[this.no]; this.room(); this.clock = new FilmClock(); this.state = 'note';
    this.film = new Film(this, this.reel); this.cam = this.film.camera(290, 14, 700, 437.5); this.table = new Table(this, this.reel.table, { onEvent: (e) => this.noise(e) });
    // left wall: what to do. right wall: buttons.
    const L = this.sheet(140, 226, 244, 384, -.02); L.add(this.text(0, -168, 'HOW IT GOES', 'Special Elite', 19, '#7a3b1e')); let y = -142; HOW[this.no].forEach((s, i) => { const t = this.text(-102, y, `${this.no === 2 ? '' : i < 3 ? i + 1 + '. ' : ''}${s}`.replace(/\n/g, ' '), 'Special Elite', 17, '#2a1c12', { ox: 0, oy: 0, wrap: 206 }); L.add(t); y += t.height + 12; });
    this.lamp = this.add.circle(1140, 92, 13, 0x5a1c18); this.lampT = this.text(1140, 122, 'RECORDING', 'Special Elite', 16, '#8f7560'); this.muteButton(1146, 28); this.side = this.text(1140, 212, '', 'Special Elite', 18, '#f0dfba', { align: 'center', wrap: 240 });
    this.roll = this.button(1140, 356, 'ROLL FILM\n(Enter)', () => this.lead(), { h: 82, size: 23, key: ['ENTER'] }); this.roll.setVisible(false);
    this.show = this.button(1140, 270, 'SHOW THE PUBLIC\n(Enter)', () => this.publish(), { h: 82, size: 20, key: ['ENTER'] }).setVisible(false); this.redo = this.button(1140, 368, 'Another take (R)', () => this.go('Studio', { reel: this.no, quick: true }), { h: 48, size: 18, color: '#d9c7a4' }).setVisible(false);
    this.input.keyboard.on('keydown-R', () => { if (['rec', 'done', 'lead'].includes(this.state)) this.go('Studio', { reel: this.no, quick: true }); });
    this.leave = this.text(1140, 440, 'Esc: leave      R: start take again', 'Special Elite', 13, '#b39a78');
    this.strip(); this.events.once('shutdown', () => { this.proj?.stop(); this.piano?.hush(); this.table.live = true; this.table.letGo(); });
    if (this.quick) this.tryOut(); else this.note(); this.fadeIn();
  }
  note() {
    this.cam.setVisible(false); fx('paper', .8, ctx.currentTime + .15); this.leave.setVisible(false); const c = this.noteC = this.add.container(640, 300).setDepth(50), sh = this.sheet(0, 0, 560, 400, .012, '#f6e7b8'); c.add(sh);
    sh.add([this.text(0, -168, 'TELEGRAM', 'Limelight', 32, '#7a3b1e'), this.text(0, -26, WIRE[this.no], 'Special Elite', 21, '#2a1c12', { align: 'center', gap: 7 })]); const b = this.button(0, 152, 'To the table (Enter)', () => { c.destroy(); this.tryOut(); }, { w: 270 }); c.add(b); this.input.keyboard.once('keydown-ENTER', () => { if (this.state === 'note') b.fn(); });
    this.tweens.add({ targets: c, y: { from: -300, to: 268 }, duration: 520, ease: 'Back.out' });
  }
  // a scrap of film to practise on
  strip() {
    const c = this.test = this.add.container(6000, 0); this.film.marks.addAt(c, 0); const bg = piece(this, c, tex(this, 'test-strip', FW, FH, g => { cut(g, '#8f8676', box(0, 0, FW, FH, 0), { shadow: 0 }); cut(g, '#a59c89', ell(400, 250, 210)); line(g, '#5e564a', 2, 'M400 0 L400 500 M0 250 L800 250'); cut(g, '#d9d0bd', box(236, 330, 328, 12)); }), 0, 0); c.x = 0; bg.x = 0;
    this.testHorse = new Horse(this, c, null).at(385, 338, .82); this.tt = [this.add.text(400, 52, 'Practice strip', { fontFamily: 'Limelight', fontSize: 38, color: '#f3ecdc' }), this.add.text(400, 414, 'Hit the coconuts when the ring closes', { fontFamily: 'Special Elite', fontSize: 26, color: '#f3ecdc' }), this.add.text(400, 452, 'Click the props, or press 1 to 6', { fontFamily: 'Special Elite', fontSize: 22, color: '#d9d0bd' })].map(t => t.setStroke('#1a1613', 7).setOrigin(.5).setResolution(this.S * 1.2)); c.add(this.tt); if (this.no) this.tt[1].setText('Try everything on the table'); this.testCue = [];
    for (let i = 0; i < 400; i++) this.testCue.push({ t: 2 + i * 2, k: 'hit', w: this.no ? 'any noise' : 'clop', at: [440, 326] }); this.testPencil = new Pencil(this, this.film, this.testCue);
  }
  tryOut() {
    this.state = 'try'; this.cam.setVisible(true); this.leave.setVisible(true).setText('Esc: leave'); this.table.live = true; this.clock.start(); this.tried = new Set(); this.film.render(0); this.roll.setVisible(true); this.side.setText(`Reel ${this.no + 1} of 3\n“${this.reel.name}”\n\nTry the props first.`); this.tweens.add({ targets: this.roll, scale: { from: .9, to: 1 }, duration: 300, ease: 'Back.out' }); this.side.y = 212;
  }
  noise(e) {
    const t = this.clock.picture();
    if (this.state === 'try') { if (e.soft) return; this.tried.add(e.p); const c = this.testCue.find(q => Math.abs(q.t - t) < .3); if (c && !c.hit) { c.hit = true; this.testPencil.mark(c, this.no || e.p === 'coconuts' ? 'yes!' : 'bold!', '#ffe9a8'); } const left = this.reel.table.filter(p => !this.tried.has(p)); this.side.setText(`Reel ${this.no + 1} of 3\n“${this.reel.name}”\n\n${left.length ? `${left.length} left to try` : 'You’ve met everybody.'}`); const P = PROPS[e.p]; const s = this.table.slots.find(q => q.id === e.p); if (P.how && s) s.sub.setText(P.how); return; }
    if (this.state !== 'rec') return; const r = this.take.add(e, t); if (!r) return; const M = { true: ['yes', '#ffffff'], bold: [['bold!', 'well now', 'ooh', 'really?', 'ha!'][r.i % 5], '#ffd27a'], pick: ['THAT’S IT!', '#ffd27a'] }[r.s]; this.pencil.mark(r.cue, ...M);
  }
  lead() {
    if (this.state !== 'try') return; this.state = 'lead'; this.roll.setVisible(false); this.test.setVisible(false); this.testPencil.g.setVisible(false); this.testCue.forEach(c => c.word?.setVisible(false)); this.side.setText('Quiet, please.'); this.leave.setText('R: start again      Esc: leave');
    this.proj = loopRoom('projector', .16); this.clock.start(3.05); [0, 1, 2].forEach(i => fx('beep', .5, ctx.currentTime + .05 + i, i === 2 ? 1.5 : 1)); this.leader = this.add.container(0, 0); this.film.marks.add(this.leader); const bg = this.add.rectangle(0, 0, FW, FH, 0xcfc5ad).setOrigin(0); this.lg = this.add.graphics(); this.ln = this.add.text(400, 250, '3', { fontFamily: 'Limelight', fontSize: 190, color: '#262220' }).setOrigin(.5).setResolution(this.S); this.leader.add([bg, this.lg, this.ln]);
    this.lampT.setColor('#ffb4a0'); this.pencil = new Pencil(this, this.film, this.reel.cues); this.take = new Take(this.reel); this.piano = new Pianist(this.reel.id, this.clock, { sketch: true, gain: .55 });
  }
  update(time, dt) {
    this.table.update(Math.min(dt, 100)); if (this.state === 'note') return; const t = this.clock.picture();
    if (this.state === 'try') { this.testPencil.update(t); const n = this.testCue.filter(c => Math.abs(c.t - t) < 1.2).map(c => c.t); const k = Math.max(0, ...n.map(x => after(t, x, .3))), w = Math.max(0, ...n.map(x => before(t, x, .5))); this.testHorse.pose(0, [9]); this.testHorse.l[3].rotation = -w * .7; this.testHorse.b.y = -k * 3; return; }
    if (this.state === 'lead') {
      this.lg.clear(); this.ln.setText(String(Math.max(1, Math.ceil(-t)))); this.lg.lineStyle(4, 0x443e36).strokeCircle(400, 250, 170).strokeCircle(400, 250, 190); this.lg.lineBetween(400, 0, 400, 500); this.lg.lineBetween(0, 250, 800, 250); const a = -Math.PI / 2 + (1 - ((-t) % 1)) * Math.PI * 2; this.lg.fillStyle(0x443e36, .25).slice(400, 250, 460, -Math.PI / 2, a, false).fillPath(); this.lamp.setFillStyle(Math.floor(time / 250) % 2 ? 0xff3b2a : 0x5a1c18);
      this.piano.update(); if (t >= 0) { this.state = 'rec'; this.leader.destroy(); this.lamp.setFillStyle(0xff3b2a); this.side.setText(''); }
    }
    if (this.state === 'rec') { this.film.render(t); this.pencil.update(t); this.piano.update(); this.lamp.setAlpha(.75 + .25 * Math.sin(time * .006)); if (t < 4) this.side.setText('Eyes on the film.'); else { const g = tally(this.take), n = this.reel.cues.length; this.side.setText(`${n - g.silent} of ${n} noises\n\n${this.reel.cues.some(c => c.t > t - LEAD) ? '' : 'Nearly there.'}`); } if (t >= this.reel.len) this.cut(); }
  }
  cut() {
    this.state = 'done'; this.table.letGo(); this.piano.hush(); this.proj.stop(); this.proj = null; this.done = this.take.finish(); this.lamp.setAlpha(1).setFillStyle(0x5a1c18); this.lampT.setColor('#8f7560'); const g = tally(this.done), n = this.reel.cues.length; const cover = this.add.rectangle(0, 0, FW, FH, 0x12100e, .92).setOrigin(0); this.film.marks.add(cover);
    const add = (y, s, f, z, c) => { const o = this.add.text(400, y, s, { fontFamily: f, fontSize: z, color: c, align: 'center', lineSpacing: 8 }).setOrigin(.5).setResolution(this.S * 1.2); this.film.marks.add(o); }; add(120, 'Cut!', 'Limelight', 84, '#efe6cf');
    add(262, g.silent > n * .6 ? 'That was very quiet.\nYou could show it, or try another take.' : `${g.true + g.pick} sounded like themselves${g.bold ? `\n${g.bold} sounded like something else` : ''}${g.silent ? `\n${g.silent} got away` : ''}`, 'Special Elite', 27, '#efe6cf'); add(410, this.no === 0 ? 'Miss Pruitt in editing has nudged your late ones into place.\nShe says you owe her a coffee.' : this.no === 1 ? 'Miss Pruitt has nudged your late ones into place.\nThat’s two coffees.' : 'Miss Pruitt has nudged your late ones into place.\nShe has stopped counting coffees.', 'Special Elite', 19, '#b9b09d');
    this.side.setText(''); this.show.setVisible(true); this.redo.setVisible(true); this.leave.setText('Esc: leave');
  }
  publish() { save.takes[this.reel.id] = this.done; store(); this.go('Screening', { reel: this.no, take: this.done }); }
}

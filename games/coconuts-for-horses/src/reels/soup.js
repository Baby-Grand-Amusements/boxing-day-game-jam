import { G, FW, FH } from './common.js';
import { cut, line, ell, box, strip, flat, piece, tex, kf, after, before, any, Person } from '../paper.js';

const RISE = [15, 16, 17], ROAR = 19, STOMP = [23, 24.5, 26], CAR = 27.5, SPLOP = 34.5, DUCK = [36.5, 37], DUNK = [42.5, 43.5], BURP = 49;
const PROF = { id: 'prof', o: { coat: G.white, shirt: G.pale, tie: G.ink, hat: 'bald', nose: 'long', glasses: true, brow: G.white, trim: G.light, legs: G.dark, buttons: true } };
const cue = (list, o) => list.map(t => ({ t, k: 'hit', ...o }));

class Monster { // a very large amount of minestrone
  constructor(s, c) {
    this.s = s; this.c = s.add.container(0, 0); c.add(this.c);
    tex(s, 'm-body', 380, 420, g => {
      cut(g, G.mid, 'M20 414 Q-6 300 52 230 Q40 120 110 70 Q190 6 280 66 Q350 120 332 226 Q392 310 360 414 Q330 384 300 414 Q268 380 236 414 Q200 380 164 414 Q130 384 98 414 Q60 384 20 414 Z');
      cut(g, G.light, 'M70 240 Q60 130 124 88 Q190 40 262 84 Q316 126 306 226 Q260 262 190 256 Q120 262 70 240 Z', { shadow: .15 });
      for (const [x, y, r] of [[90, 330, 0], [290, 300, 1], [200, 366, 2], [140, 290, 1], [320, 364, 0]]) { if (r === 0) { cut(g, G.white, ell(x, y, 24)); cut(g, G.pale, ell(x, y, 15), { shadow: 0 }); } if (r === 1) { cut(g, G.dark, `M${x - 18} ${y - 14} L${x + 16} ${y - 18} L${x + 20} ${y + 14} L${x - 14} ${y + 18} Z`); } if (r === 2) { line(g, G.white, 13, `M${x - 40} ${y - 8} Q${x - 20} ${y - 34} ${x} ${y - 8} T${x + 40} ${y - 8}`); } }
      cut(g, G.dark, 'M136 84 Q120 40 150 14 Q166 40 158 78 Z M236 74 Q240 26 280 18 Q276 54 256 84 Z'); // celery horns
    });
    tex(s, 'm-eye', 70, 70, g => { cut(g, G.white, ell(35, 35, 30)); }); tex(s, 'm-pup', 26, 26, g => cut(g, G.black, ell(13, 13, 11), { shadow: 0 }));
    tex(s, 'm-mouth', 200, 130, g => { cut(g, G.black, 'M8 40 Q100 0 192 40 Q196 124 100 126 Q4 124 8 40 Z', { shadow: 0 }); cut(g, G.dim, 'M50 110 Q100 70 150 110 Q100 128 50 110 Z', { shadow: 0 }); for (const x of [40, 74, 108, 142]) cut(g, G.white, `M${x - 10} 30 L${x + 16} 28 L${x + 4} 54 Z`, { shadow: 0 }); });
    tex(s, 'm-arm', 90, 230, g => { cut(g, G.mid, 'M20 10 Q50 -4 70 18 Q86 110 70 180 L84 214 L62 206 L52 226 L38 206 L18 216 L24 184 Q0 100 20 10 Z'); });
    const p = (k, x, y, px, py) => piece(s, this.c, k, x, y, px, py);
    this.aB = p('m-arm', 140, -250, 45, 16); this.body = p('m-body', 0, 0, 190, 414); this.e = [p('m-eye', -52, -268, 35, 35), p('m-eye', 40, -268, 35, 35)]; this.pp = [p('m-pup', -52, -268, 13, 13), p('m-pup', 40, -268, 13, 13)]; this.mouth = p('m-mouth', -4, -186, 100, 60); this.aF = p('m-arm', -146, -250, 45, 16);
    this.pose({});
  }
  at(x, y, sc = 1) { this.c.setPosition(x, y).setScale(sc); return this; }
  pose({ open = .12, look = 0, up = 0, arms = 0, wob = 0, smile = 0, blink = 0 }) {
    this.mouth.setScale(this.mouth.k * (1 - open * .1), this.mouth.k * Math.max(.1, open)); this.pp.forEach((p, i) => p.setPosition((i ? 40 : -52) + look * 14, -268 + up * 12)); this.aF.rotation = .25 + arms; this.aB.rotation = -.25 - arms; this.body.setScale(this.body.k * (1 + wob * .06), this.body.k * (1 - wob * .06)); this.mouth.rotation = smile * .02; this.e.forEach(e => e.setScale(e.k, e.k * (1 - blink * .85))); this.pp.forEach(e => e.setVisible(blink < .5)); return this;
  }
}
const city = (s, c) => {
  flat(s, c, 'c-sky', FW, FH, g => { cut(g, G.dark, box(0, 0, FW, FH, 0), { shadow: 0 }); cut(g, G.pale, ell(660, 90, 46)); let p = 'M-10 420 '; for (let i = 0; i < 20; i++) { const h = 90 + (i * 61) % 130; p += `L${i * 44 - 10} ${420 - h} L${i * 44 + 32} ${420 - h} `; } cut(g, G.ink, p + 'L860 420 Z'); for (let i = 0; i < 60; i++) if ((i * 7) % 3) cut(g, G.light, box(8 + (i * 47) % 790, 280 + (i * 29) % 130, 7, 10, 0), { shadow: 0, edge: 0 }); });
};
const block = (s, c, i, x, h, col) => piece(s, c, tex(s, 'c-b' + i, 130, h + 20, g => { cut(g, col, box(6, 8, 116, h + 10)); for (let y = 26; y < h - 30; y += 38) for (const wx of [20, 54, 88]) cut(g, (y + wx + i) % 5 < 2 ? G.white : G.ink, box(wx, y, 20, 24), { shadow: 0 }); cut(g, G.ink, box(50, h - 24, 28, 40)); }), x, 440, 64, h + 16);
const bolt = (s, c) => piece(s, c, tex(s, 'l-bolt', 90, 200, g => cut(g, G.white, 'M52 4 L10 104 L42 98 L20 194 L84 78 L50 84 L76 6 Z')), 0, 0, 45, 0);

export const soup = {
  id: 'soup', no: 3, name: 'It Came from the Soup', short: 'The Soup', beat: .5, len: 54,
  table: ['sheet', 'straw', 'plunger', 'cabbage', 'whistle', 'duck'],
  cues: [
    { t: 5, d: 2, k: 'hold', p: 'sheet', w: 'THUNDER', g: 'thunder', at: [600, 130] }, { t: 8.5, d: 2.5, k: 'hold', p: 'straw', w: 'bubble bubble', g: 'soup', at: [410, 268] },
    ...cue(RISE, { p: 'plunger', w: 'SQUELCH', g: 'monster', at: [400, 330] }), { t: ROAR, k: 'hit', any: true, p: 'sheet', w: 'ROAR?', g: 'roar', at: [400, 300], la: [400, 404] },
    ...cue(STOMP, { p: 'plunger', w: 'SQUELCH', g: 'monster', at: [430, 424] }), { t: CAR, k: 'hit', p: 'cabbage', w: 'CRUMP', g: 'car', at: [560, 420] }, { t: 28.75, d: 1.75, k: 'hold', p: 'sheet', w: 'THUNDER', g: 'thunder', at: [180, 130] },
    { t: 32.5, d: 2, k: 'hold', p: 'whistle', w: 'aaaaaaah', g: 'faller', at: [560, 210] }, { t: SPLOP, k: 'hit', p: 'plunger', w: 'SPLOP', g: 'landing', at: [400, 390] },
    ...cue(DUCK, { p: 'duck', w: 'squeak', g: 'duck', at: [560, 330] }), ...cue(DUNK, { p: 'plunger', w: 'dunk', g: 'bread', at: [400, 330] }),
    { t: 45, d: 2.5, k: 'hold', p: 'straw', w: 'sluuuurp', g: 'slurp', at: [400, 300] }, { t: BURP, k: 'hit', any: true, p: 'horn', w: 'burp? (you pick)', g: 'burp', at: [400, 270], la: [400, 190] },
  ],
  shots: [
    { t0: 0, t1: 4, title: 'It Came\nfrom the Soup', over: 'PEMBERWICK PICTURES presents', sub: 'persons with a nervous stomach\nare advised to have the salad' },
    { t0: 4, t1: 12, make(s, c) {
      const sky = s.add.rectangle(600, 150, 240, 260, 0x443e36); c.add(sky); const bo = bolt(s, c);
      flat(s, c, 'l-wall', FW, FH, g => { const p = new Path2D('M0 0 L800 0 L800 500 L0 500 Z M500 50 L500 250 L700 250 L700 50 Z'); g.save(); g.fillStyle = G.dim; g.fill(p, 'evenodd'); g.restore(); line(g, G.ink, 12, box(500, 50, 200, 200)); line(g, G.ink, 7, 'M600 50 L600 250 M500 150 L700 150'); cut(g, G.ink, box(40, 120, 200, 10)); for (const [x, k] of [[56, G.pale], [104, G.light], [152, G.white], [200, G.mid]]) cut(g, k, `M${x + 6} 120 L${x + 6} 88 L${x} 78 L${x} 70 L${x + 26} 70 L${x + 26} 78 L${x + 20} 88 L${x + 20} 120 Z`); });
      const pr = new Person(s, c, PROF.id, PROF.o).at(236, 520, 1.45); const shaker = piece(s, c, tex(s, 'l-salt', 44, 66, g => { cut(g, G.white, 'M8 20 L36 20 L40 62 L4 62 Z'); cut(g, G.dark, 'M8 20 Q22 -4 36 20 Z'); cut(g, G.ink, box(12, 36, 20, 12), { shadow: 0 }); }), 0, 0, 22, 33);
      const bub = [0, 1, 2, 3, 4, 5].map(() => piece(s, c, tex(s, 'l-bub', 44, 44, g => { cut(g, G.light, ell(22, 22, 18)); cut(g, G.white, ell(16, 15, 4), { shadow: 0 }); }), 0, 0, 22, 22));
      const pot = piece(s, c, tex(s, 'l-pot', 300, 200, g => { cut(g, G.ink, ell(18, 74, 16, 22)); cut(g, G.ink, ell(282, 74, 16, 22)); cut(g, G.dark, 'M22 40 L278 40 Q286 190 200 194 L100 194 Q14 190 22 40 Z'); cut(g, G.mid, box(14, 28, 272, 22, 8)); }), 410, 470, 150, 194); flat(s, c, 'l-bench', FW, FH, g => cut(g, G.ink, box(-10, 462, 820, 50)));
      return (t) => {
        const th = t >= 5 && t < 7, fl = th && (Math.floor(t * 6) % 3 === 0); sky.setFillStyle(fl ? 0xf3ecdc : 0x443e36); bo.setVisible(fl).setPosition(560 + (Math.floor(t * 2) % 3) * 40, 40); c.setPosition(th ? Math.sin(t * 50) * 2 : 0, 0);
        const bb = kf(t, 8.2, 0, 8.6, 1, 11, 1, 11.4, .3); bub.forEach((b, i) => { const u = (t * (1.1 + i * .13) + i * .37) % 1; b.setPosition(300 + i * 44 + Math.sin(i * 5 + Math.floor(t + i)) * 10, 298 - u * 74 * bb).setScale(b.k * (.4 + u) * (.7 + (i % 3) * .3) * bb).setVisible(bb > .05); }); pot.rotation = Math.sin(t * 24) * .02 * bb;
        const salt = t > 7.2 && t < 8.6; pr.reset().look(th ? .5 : 1, th ? -.6 : .3).brows(.6).talk(th ? .7 * Math.abs(Math.sin(t * 9)) : t > 9 ? .8 * Math.abs(Math.sin(t * 7)) : 0); pr.armF.rotation = salt ? -1.75 + Math.sin(t * 24) * .15 : th || t > 9 ? -2.7 + Math.sin(t * 8) * .1 : -1.2; pr.armB.rotation = th || t > 9 ? 2.7 : 0;
        const a = pr.armF.rotation, ax = 236 + 9 + Math.sin(-a) * 118, ay = 520 - 258 + Math.cos(a) * 118; shaker.setPosition(ax, ay).setRotation(salt ? 2.6 : a + 3.1).setVisible(t > 7); shaker.setDepth(1);
      };
    } },
    { t0: 12, t1: 14, card: '“Professor! That is\ntoo much oregano!”' },
    { t0: 14, t1: 22, make(s, c) {
      const back = flat(s, c, 'r-back', FW, FH, g => { cut(g, G.dark, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, b = a + .15; cut(g, G.dim, `M400 260 L${400 + Math.cos(a) * 900} ${260 + Math.sin(a) * 900} L${400 + Math.cos(b) * 900} ${260 + Math.sin(b) * 900} Z`, { shadow: 0, edge: 0 }); } });
      const m = new Monster(s, c), pot = piece(s, c, 'l-pot', 400, 560, 150, 194); pot.setScale(pot.k * 1.5);
      return (t) => {
        const n = RISE.filter(x => t >= x).length, k = any(RISE, x => after(t, x, .4)), y = [900, 680, 590, 515][n] - k * -14, wind = before(t, ROAR, 1), r = t >= ROAR && t < 21, big = r ? 1.42 : 1.06 + wind * .1; m.at(400, r ? 668 : y + wind * 30, big).pose({ open: r ? 1.15 + Math.sin(t * 40) * .06 : .12, look: t > 17.6 && t < 18.4 ? Math.sin(t * 5) : 0, up: wind ? -.8 : 0, arms: r ? 1.9 : wind * .5 + k * .5, wob: k, blink: t > 21.3 && t < 21.5 ? 1 : 0 });
        pot.y = 560 + (r ? 400 : 0) + k * 6; c.setPosition(k * 5 + (r ? Math.sin(t * 60) * 3 : 0), k * 5); back.setTint(r && Math.floor(t * 8) % 2 ? 0xffffff : 0xcfc8bc);
      };
    } },
    { t0: 22, t1: 31, make(s, c) {
      city(s, c); const bo = bolt(s, c); const bl = [[60, 240], [210, 170], [700, 260]].map(([x, h], i) => block(s, c, i, x, h, [G.mid, G.dim, G.mid][i])); const m = new Monster(s, c); flat(s, c, 'c-road', FW, FH, g => { cut(g, G.dim, strip(FW, 432, 2, 80, 2)); for (let x = 20; x < 800; x += 110) cut(g, G.white, box(x, 466, 60, 9), { shadow: 0 }); });
      const car = piece(s, c, tex(s, 'c-car', 150, 80, g => { cut(g, G.pale, 'M6 56 L10 38 L38 34 L52 10 L100 10 L116 34 L142 40 L146 58 Z'); cut(g, G.ink, 'M46 34 L58 16 L74 16 L74 34 Z M82 34 L82 16 L96 16 L106 34 Z', { shadow: 0 }); cut(g, G.ink, ell(38, 60, 15)); cut(g, G.ink, ell(114, 60, 15)); cut(g, G.white, ell(38, 60, 5), { shadow: 0 }); cut(g, G.white, ell(114, 60, 5), { shadow: 0 }); }), 0, 0, 75, 75);
      const ppl = [0, 1, 2].map(i => new Person(s, c, ['prof', 'crowdA', 'crowdB'][i], [PROF.o, { coat: G.light, hat: 'cap', nose: 'round', legs: G.dark }, { coat: G.pale, skirt: true, nose: 'small', hair: G.ink, longhair: G.ink }][i]));
      return (t) => {
        const n = STOMP.filter(x => t >= x).length + (t >= CAR ? 1 : 0), hits = [...STOMP, CAR], k = any(hits, x => after(t, x, .35)), xs = [100, 190, 290, 400, 540]; const next = hits[n], lift = next ? before(t, next, .5) : 0; const x = xs[n] + (next ? (xs[n + 1] - xs[n]) * lift : 0), th = t >= 28.75 && t < 30.5;
        m.at(x, 452 - Math.sin(Math.min(1, lift * 1.1) * Math.PI) * 60, .9).pose({ open: th ? .9 : .14, look: t > 27.5 && !th ? .2 : 1, up: t > CAR && !th ? 1 : .4, arms: th ? 2 : .3 + Math.sin(t * 3) * .2 + k * .3, wob: k * 1.5 }); c.setPosition(0, k * 12);
        car.setPosition(kf(t, 24, 900, 26, 600, 26.6, 590), 470); const sq = t >= CAR; car.setScale(car.k * (sq ? 1.25 : 1), car.k * (sq ? .3 : 1)); bl.forEach((b, i) => { b.rotation = k * (i % 2 ? .05 : -.05); });
        ppl.forEach((p, i) => { p.reset().at(kf(t, 22, 420 + i * 90, 25.5, 860 + i * 70), 480, .55).walk(t, Array.from({ length: 30 }, (_, j) => 22 + j * .25 + i * .08), .8); p.armF.rotation = -2.8 + Math.sin(t * 14 + i) * .3; p.armB.rotation = 2.8; p.talk(.9).brows(-1); }); bo.setVisible(th && Math.floor(t * 6) % 3 === 0).setPosition(180, 20);
      };
    } },
    { t0: 31, t1: 39, make(s, c) {
      const A = s.add.container(0, 0), Bc = s.add.container(0, 0); c.add([A, Bc]); city(s, A);
      const tower = piece(s, A, tex(s, 't-tower', 260, 900, g => { cut(g, G.mid, 'M10 120 L130 10 L250 120 L236 130 L236 900 L24 900 L24 130 Z'); cut(g, G.white, ell(130, 200, 62)); line(g, G.ink, 5, 'M130 200 L130 158 M130 200 L160 214'); for (let y = 320; y < 880; y += 90) for (const x of [56, 160]) cut(g, G.ink, box(x, y, 44, 56), { shadow: 0 }); }), 330, 60, 130, 10);
      const pr = new Person(s, A, PROF.id, PROF.o); const lines = s.add.graphics(); A.add(lines);
      flat(s, Bc, 'r-back', FW, FH, () => {}); const surf = piece(s, Bc, tex(s, 'z-soup', 900, 260, g => { cut(g, G.mid, strip(900, 40, 8, 40, 2, 260)); for (const [x, y] of [[120, 110], [330, 150], [620, 120], [780, 160]]) cut(g, G.light, ell(x, y, 34, 16)); }), -50, 330); const pr2 = new Person(s, Bc, PROF.id, PROF.o), dk = piece(s, Bc, tex(s, 'z-duck', 110, 100, g => { cut(g, G.white, 'M8 52 Q24 60 44 54 Q40 40 46 26 Q56 4 78 12 Q94 22 88 42 Q104 60 92 80 Q60 98 28 84 Q8 72 8 52 Z'); cut(g, G.dark, 'M88 26 L108 32 L88 38 Z'); cut(g, G.black, ell(74, 26, 4), { shadow: 0 }); }), 0, 0, 55, 80);
      const front = piece(s, Bc, 'z-soup', -80, 392); const drops = [0, 1, 2, 3, 4, 5, 6].map(() => piece(s, Bc, 'l-bub', 0, 0, 22, 22));
      return (t) => {
        const f = t >= 32.5; A.setVisible(t < SPLOP); Bc.setVisible(t >= SPLOP); pr.reset(); lines.clear();
        if (!f) { tower.y = 60; pr.at(486, 330, 1.2, true); pr.armF.rotation = -2.8; pr.armB.rotation = -2.6; pr.look(0, 1.2).brows(-1).talk(.3); pr.legF.rotation = Math.sin(t * 9) * .4; pr.legB.rotation = -Math.sin(t * 9) * .4; if (t > 32.1) { pr.armB.rotation = 1; pr.look(0, 0); } }
        else { tower.y = 60 - (t - 32.5) * 420; pr.at(560, 330 + Math.sin(t * 5) * 20, 1.2, true); pr.b.rotation = Math.sin(t * 6) * .4; pr.armF.rotation = Math.sin(t * 24) * 1.4 - 1.5; pr.armB.rotation = 1.5 + Math.cos(t * 22) * 1.2; pr.legF.rotation = Math.sin(t * 16) * .6; pr.legB.rotation = -Math.sin(t * 16) * .6; pr.talk(1).brows(-1).look(0, 1); lines.lineStyle(3, 0xf3ecdc, .5); for (let i = 0; i < 9; i++) { const x = 470 + i * 26, y = (i * 137 + t * 1900) % 700 - 100; lines.lineBetween(x, y, x, y - 90); } }
        const u = t - SPLOP; drops.forEach((d, i) => { d.setVisible(u >= 0 && u < 1); d.setPosition(400 + (i - 3) * 60 * (.4 + u), 390 - Math.sin(Math.min(1, u) * Math.PI) * (130 + (i % 3) * 60)).setScale(d.k * .9); });
        surf.x = -50 + Math.sin(t * 2) * 12; front.x = -80 - Math.sin(t * 2) * 16; pr2.reset().at(300, kf(t, 34.9, 800, 35.6, 560) + Math.sin(t * 3) * 6, 1.6).look(t > 36 ? 1 : 0, t > 36 ? .3 : 0).talk(0).lids(t > 37.8 ? .55 : 0); const q = any(DUCK, x => after(t, x, .25)); dk.setPosition(kf(t, 35.2, 860, 36.4, 560, 38, 540, 39, 470), 392 + Math.sin(t * 3 + 1) * 5).setScale(-dk.k * (1 + q * .2), dk.k * (1 - q * .3));
      };
    } },
    { t0: 39, t1: 41, card: '“Fetch… the bread.”' },
    { t0: 41, t1: 50, make(s, c) {
      city(s, c); const m = new Monster(s, c); const loaf = piece(s, c, tex(s, 'x-loaf', 130, 380, g => { cut(g, G.pale, 'M64 6 Q120 8 118 90 L122 300 Q122 372 64 372 Q8 372 10 300 L12 90 Q12 8 64 6 Z'); for (const y of [70, 140, 210, 280]) cut(g, G.white, `M28 ${y + 16} Q64 ${y - 20} 100 ${y} Q80 ${y + 24} 28 ${y + 16} Z`, { shadow: .15 }); }), 400, 0, 64, 372);
      flat(s, c, 'c-road', FW, FH, () => {}); const ch = [[120, 'chef'], [690, 'cap'], [214, 'topper'], [600, 'cowboy']].map(([x, h], i) => { const p = new Person(s, c, 'eat' + i, { hat: h, coat: [G.white, G.light, G.ink, G.pale][i], legs: G.dark, nose: ['round', 'small', 'hook', 'long'][i], stache: i === 0 ? 'big' : null, hair: G.ink }); p.x0 = x; return p; }); const spoons = ch.map(() => piece(s, c, tex(s, 'x-spoon', 24, 90, g => { cut(g, G.white, ell(12, 16, 10, 14)); cut(g, G.pale, box(9, 28, 6, 60)); }), 0, 0, 12, 80));
      return (t) => {
        const eat = kf(t, 45, 0, 47.5, 1), d = any(DUNK, x => after(t, x, .5)), wind = before(t, BURP, .8), brp = t >= BURP; m.at(400, 452 + (brp ? after(t, BURP, .4) * 8 : 0), .92 - eat * .42).pose({ open: d > .2 ? .6 : t >= 45 && t < 47.5 ? .3 + .2 * Math.sin(t * 20) : brp && t < 49.6 ? .9 : .13, look: 0, up: t < 45 ? -1 : 0, arms: t < 45 ? .8 : .1 + wind * .5, wob: d + Math.sin(t * 20) * (t > 45 && t < 47.5 ? .4 : 0) + wind * -1, blink: (t > 47.8 && t < 48.3) || t > 49.7 ? 1 : 0 });
        const y = kf(t, 41, -60, 42.1, 40, 42.5, 200, 42.8, 200, 43.2, 60, 43.5, 210, 43.9, 210, 44.6, -120); loaf.setPosition(396, y).setRotation(Math.sin(t * 3) * .05);
        ch.forEach((p, i) => { const L = p.x0 < 400, on = t > 44.6; p.reset().at(p.x0 + (on ? (L ? 40 : -40) : 0), 480, .92, !L).look(.8, -.4 + (brp ? .5 : 0)).talk(on && t < 47.5 ? Math.abs(Math.sin(t * 12 + i)) * .9 : brp ? .7 : .1).brows(brp ? -1 : 0); const a = on && t < 47.8 ? -1.5 - Math.abs(Math.sin(t * 6 + i)) * .8 : -.5; p.armF.rotation = a; const sg = L ? 1 : -1, sx = p.c.x + sg * (6 + Math.sin(-a) * 72) * .92, sy = 480 + (-178 + Math.cos(a) * 72) * .92; spoons[i].setPosition(sx, sy).setRotation(sg * (a + 2.4)); });
        c.setPosition(brp ? Math.sin(t * 50) * after(t, BURP, .5) * 5 : 0, d * 5);
      };
    } },
    { t0: 50, t1: 54, title: 'The End', sub: 'leftovers will be shown on Thursday', size: 72 },
  ],
};

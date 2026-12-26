import { G, FW, FH } from './common.js';
import { cut, line, ell, box, strip, flat, piece, tex, kf, after, before, any, Person, stride } from '../paper.js';

const B = 2 / 3, b = (n) => n * B; // counted in beats of a slow waltz
const ORPHAN = { coat: G.mid, skirt: true, trim: G.pale, hat: 'knit', hatc: G.mid, nose: 'small', head: 1.42, hair: G.dark, longhair: G.dark, legs: G.ink, scarf: G.white, buttons: true };
const STEPS = [b(17), b(18), b(19), b(20), b(22), b(23)], ICE = [b(44), b(45)], CRK = [b(47), b(48), b(48.5)], FLAP = [b(52), b(53), b(54), b(55)], HONK = b(25);
const cue = (list, o) => list.map(t => ({ t, k: 'hit', ...o }));

export class Goose {
  constructor(s, c) {
    this.c = s.add.container(0, 0); c.add(this.c);
    tex(s, 'g-body', 130, 90, g => cut(g, G.white, 'M6 34 L30 40 Q56 14 96 26 Q126 40 116 62 Q96 86 56 80 Q24 74 6 34 Z'));
    tex(s, 'g-neck', 80, 110, g => { cut(g, G.dark, 'M52 22 L78 30 L52 36 Z'); cut(g, G.white, 'M16 104 Q10 60 26 34 Q28 8 46 8 Q62 12 58 32 Q50 42 44 44 Q36 70 44 104 Z'); cut(g, G.black, ell(48, 22, 3.4), { shadow: 0 }); });
    tex(s, 'g-beak', 34, 14, g => cut(g, G.dark, 'M2 2 L30 4 L4 11 Z'));
    tex(s, 'g-wing', 130, 60, g => cut(g, G.pale, 'M120 14 Q60 0 4 30 L30 34 L16 44 L44 44 L34 54 Q100 60 122 34 Z'));
    tex(s, 'g-leg', 30, 40, g => cut(g, G.dark, 'M10 2 L16 2 L17 28 L28 36 L4 36 L10 28 Z'));
    const p = (k, x, y, px, py) => piece(s, this.c, k, x, y, px, py);
    this.wB = p('g-wing', 6, -58, 116, 22); this.l = [p('g-leg', -4, -34, 13, 4), p('g-leg', 12, -34, 13, 4)]; p('g-body', 0, -50, 62, 50); this.beak = p('g-beak', 0, 0, 2, 4); this.neck = p('g-neck', 38, -56, 28, 94); this.wF = p('g-wing', 14, -56, 116, 22);
    this.pose(0, 0);
  }
  at(x, y, sc = 1) { this.c.setPosition(x, y).setScale(sc); return this; }
  pose(walk, honk, wing = 0, fly = false) {
    this.l[0].rotation = Math.sin(walk) * .5 + (fly ? 1.2 : 0); this.l[1].rotation = -Math.sin(walk) * .5 + (fly ? 1.2 : 0); this.neck.rotation = (fly ? .9 : 0) + honk * .35 + Math.sin(walk) * .06;
    const c = Math.cos(this.neck.rotation), n = Math.sin(this.neck.rotation), x = 25, y = -64; this.beak.setPosition(38 + x * c - y * n, -56 + x * n + y * c).setRotation(this.neck.rotation + honk * .7);
    this.wF.rotation = wing; this.wB.rotation = wing * .85; return this;
  }
}
const flakes = (s, c, key, n, r) => { tex(s, key, 1000, 600, g => { let k = 5; const q = () => { k = (k * 16807) % 2147483647; return k / 2147483647; }; for (let i = 0; i < n; i++) cut(g, G.white, ell(q() * 1000, q() * 600, r * (.6 + q())), { shadow: .2, edge: 0 }); }, 1); const o = s.add.tileSprite(0, 0, FW, FH, key).setOrigin(0); c.add(o); return o; };
const blow = (o, t, vx, vy) => o.setTilePosition(-t * vx, -t * vy);
const range = (s, c, key = 'n-sky') => flat(s, c, key, FW, FH, g => { cut(g, G.dim, box(0, 0, FW, FH, 0), { shadow: 0 }); cut(g, G.pale, ell(640, 96, 44)); cut(g, G.mid, 'M-10 360 L110 150 L190 260 L300 90 L430 290 L520 180 L640 330 L740 200 L820 330 L820 520 L-10 520 Z'); cut(g, G.white, 'M110 150 L146 200 L118 192 L96 210 L78 206 Z M300 90 L350 168 L318 156 L296 180 L272 150 L262 156 Z M520 180 L558 224 L528 216 L494 218 Z M740 200 L768 238 L742 230 L716 236 Z'); });

export const snow = {
  id: 'snow', no: 2, name: 'The Orphan of Frostbite Pass', short: 'Frostbite Pass', beat: B, len: 52,
  table: ['wind', 'cornstarch', 'horn', 'door', 'celery', 'gloves'],
  cues: [
    { t: b(8), d: b(5), k: 'hold', p: 'wind', w: 'whoooosh', g: 'blizzard', at: [560, 170] },
    ...cue(STEPS, { p: 'cornstarch', w: 'crunch', g: 'snow', at: [404, 446] }), { t: HONK, k: 'hit', p: 'horn', w: 'HONK', g: 'goose', at: [262, 330] },
    { t: b(32), d: b(3), k: 'hold', p: 'door', w: 'creeeak', g: 'door', at: [486, 250] }, { t: b(35), k: 'hit', p: 'door', w: 'SLAM', g: 'door', at: [486, 250] },
    { t: b(38), k: 'hit', p: 'cornstarch', w: 'flump', g: 'avalanche', at: [300, 250] },
    ...cue(ICE, { p: 'cornstarch', w: 'crunch', g: 'snow', at: [330, 418] }), ...cue(CRK, { p: 'celery', w: 'crick', g: 'ice', at: [400, 440] }),
    ...cue(FLAP, { p: 'gloves', w: 'flap', g: 'wings', at: [400, 116] }),
    { t: b(58), d: b(4), k: 'hold', p: 'wind', w: 'whoooosh', g: 'blizzard', at: [600, 330] },
    { t: b(64), k: 'hit', p: 'horn', w: 'honk', g: 'goose', at: [592, 104] }, { t: b(65), k: 'hit', p: 'horn', w: 'honk', g: 'goose', at: [592, 104] },
    { t: b(67), k: 'hit', any: true, p: 'horn', w: 'her reply! (you pick)', g: 'reply', at: [470, 330], la: [580, 330] },
  ],
  shots: [
    { t0: 0, t1: 4, title: 'The Orphan\nof Frostbite Pass', over: 'PEMBERWICK PICTURES presents', sub: 'bring a handkerchief' },
    { t0: 4, t1: 10, make(s, c) {
      range(s, c); flat(s, c, 'n-hill', FW, FH, g => { cut(g, G.light, strip(FW, 350, 14, 90, 1)); cut(g, G.white, 'M-10 510 L-10 420 Q200 360 420 400 Q640 440 810 370 L810 510 Z'); });
      const hut = piece(s, c, tex(s, 'n-hut', 190, 170, g => { cut(g, G.ink, box(120, 20, 24, 60)); cut(g, G.dark, box(24, 70, 140, 92)); cut(g, G.white, 'M4 84 L92 14 L186 84 L170 90 L92 44 L18 92 Z'); cut(g, G.white, box(50, 96, 34, 32)); cut(g, G.ink, box(104, 98, 36, 64)); }), 636, 392, 95, 162);
      const o = new Person(s, c, 'orphan', ORPHAN), f1 = flakes(s, c, 'n-f1', 160, 2.4), f2 = flakes(s, c, 'n-f2', 60, 5);
      return (t) => { const w = kf(t, b(7.5), 0, b(8.5), 1, b(12), 1, b(14), .15); const x = kf(t, 4, 120, 10, 300); o.reset().at(x, 424 - x * .04, .5).walk(t * 1.2, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13], .3); o.b.rotation = w * .3; o.head.rotation = w * .2; blow(f1, t, 60 + 0, 90); f1.setTilePosition(-(t * 60 + kf(t, 5, 0, 9, 1800)), -t * 90); f2.setTilePosition(-(t * 90 + kf(t, 5, 0, 9, 2600)), -t * 130); hut.rotation = Math.sin(t * 30) * .012 * w; };
    } },
    { t0: 10, t1: 18, make(s, c) {
      range(s, c); const trees = piece(s, c, tex(s, 'n-tree', 1700, 300, g => { for (const [x, k] of [[60, 1], [330, .7], [640, 1.1], [1010, .8], [1330, 1], [1600, .7]]) { g.save(); g.translate(x, 290); g.scale(k, k); cut(g, G.ink, box(-8, -40, 16, 44)); for (const [y, w] of [[-30, 74], [-90, 58], [-146, 40]]) { cut(g, G.dark, `M0 ${y - 90} L${w} ${y} L${-w} ${y} Z`); cut(g, G.white, `M0 ${y - 90} L${w * .4} ${y - 54} L${w * .1} ${y - 60} L${-w * .3} ${y - 50} Z`); } g.restore(); } }), 0, 130);
      flat(s, c, 'n-snow', FW, FH, g => { cut(g, G.white, strip(FW, 414, 6, 60, 3)); cut(g, G.pale, strip(FW, 472, 5, 50, 6)); });
      const gs = new Goose(s, c), o = new Person(s, c, 'orphan', ORPHAN), p = piece(s, c, 'w-puff', 0, 0, 30, 30), f1 = flakes(s, c, 'n-f1', 160, 2.4);
      return (t) => {
        const st = stride(t, STEPS), dist = (st.n + (st.on ? st.u : 0)) * 46; trees.x = -dist; o.reset().at(410, 446, 1.14).walk(t, STEPS, .34); const k = any(STEPS, x => after(t, x, .3));
        p.setPosition(410, 450).setAlpha(k); const sus = t > b(20.5) && t < b(21.7), jump = after(t, HONK, .6); if (sus) o.look(-1, 0).brows(-.6); if (t > HONK) { o.look(-1, 0).brows(-1); o.b.y = -Math.sin(jump * Math.PI) * 40; o.armF.rotation = o.armB.rotation = -2.4 * jump; o.talk(jump); }
        const gx = kf(t, 11, -80, 13, 60, b(22), 130, b(24), 200); gs.at(gx, 452, 1.1).pose(sus || t > b(24) ? 0 : t * 12, after(t, HONK, .5)); blow(f1, t, 40, 90);
      };
    } },
    { t0: 18, t1: 20, card: '“Uncle! It is I,\nyour favourite burden.”' },
    { t0: 20, t1: 28, make(s, c) {
      flat(s, c, 'd-wall', FW, FH, g => { cut(g, G.dark, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let y = 90; y < 420; y += 46) line(g, 'rgba(0,0,0,.4)', 3, `M0 ${y} L800 ${y}`); cut(g, G.pale, box(402, 128, 168, 296)); cut(g, G.white, strip(FW, 424, 5, 60, 2)); });
      const u = new Person(s, c, 'uncle', { coat: G.dim, shirt: G.white, hat: 'bald', nose: 'hook', beard: G.white, brow: G.white, trim: G.ink, legs: G.dark }).at(486, 430, 1.18, true);
      const door = piece(s, c, tex(s, 'd-door', 170, 300, g => { cut(g, G.mid, box(2, 2, 164, 294)); for (const x of [42, 84, 126]) line(g, 'rgba(0,0,0,.4)', 3, `M${x} 4 L${x} 294`); cut(g, G.ink, box(4, 40, 110, 12)); cut(g, G.ink, box(4, 236, 110, 12)); cut(g, G.white, ell(148, 150, 7)); }), 402, 128, 2, 2);
      flat(s, c, 'd-frame', FW, FH, g => cut(g, G.ink, 'M380 106 L592 106 L592 428 L570 428 L570 128 L402 128 L402 428 L380 428 Z'));
      const o = new Person(s, c, 'orphan', ORPHAN).at(290, 446, 1.05);
      const roof = flat(s, c, 'd-roof', FW, FH, g => { cut(g, G.white, 'M-10 -10 L810 -10 L810 74 Q700 100 600 78 Q500 102 420 80 Q300 104 200 82 Q90 102 -10 76 Z'); }); const load = piece(s, c, tex(s, 'd-load', 190, 130, g => cut(g, G.white, 'M8 120 Q2 60 50 44 Q80 4 118 32 Q176 40 182 122 Z')), 290, 60, 95, 120);
      const f1 = flakes(s, c, 'n-f1', 160, 2.4);
      return (t) => {
        const S0 = b(35), D = b(38), op = t >= S0 ? 0 : kf(t, b(32), 0, b(34.6), 1); door.setScale(door.k * (1 - op * .82), door.k); u.reset().look(.9, .5).brows(1); u.c.setVisible(op > .04); u.head.rotation = kf(t, b(33.6), 0, b(34.2), .15);
        const sh = after(t, S0, .45); c.setPosition(Math.sin(t * 60) * sh * 9, sh * 5); o.reset().look(t > D + .5 ? 0 : .8, t < S0 ? -.5 : 0).brows(-.7); o.armF.rotation = t < b(32) ? -1.5 - any([b(30.6), b(31), b(31.4)], x => after(t, x, .2)) * .3 : 0; if (t > S0) o.lids(sh ? 1 : 0); o.look(t > b(36.4) ? 0 : .8, t > b(37) && t < D ? -1.4 : 0);
        load.setPosition(290, t < D - .28 ? 56 + Math.sin(t * 40) * (t > b(36.8) ? 2 : 0) : kf(t, D - .3, 56, D, 268)); load.setVisible(t > S0); if (t >= D) { o.b.y = 0; load.y = 262; o.c.setScale(1.05, 1.05 * (1 - after(t, D, .4) * .25)); o.look(0, 0).lids(t > D + .7 && t < D + .9 ? 1 : 0); load.setScale(load.k * .9, load.k * .7); } else load.setScale(load.k * .9); roof.y = 0; blow(f1, t, 30, 80);
      };
    } },
    { t0: 28, t1: 38, make(s, c) {
      range(s, c); flat(s, c, 'i-lake', FW, FH, g => { cut(g, G.white, strip(FW, 330, 6, 70, 3)); cut(g, G.dark, box(-10, 356, 820, 160)); });
      const waves = [0, 1, 2].map(i => piece(s, c, tex(s, 'i-w' + i, 1000, 40, g => cut(g, [G.dim, G.dark, G.ink][i], strip(1000, 12, 5, 22, i, 40))), 0, 372 + i * 40)), floe = s.add.container(0, 0); c.add(floe);
      const ice = piece(s, floe, tex(s, 'i-ice', 860, 150, g => { cut(g, G.light, 'M4 40 L856 40 L856 120 L4 120 Z'); cut(g, G.white, 'M4 14 L856 14 L856 66 L4 66 Z'); }), 400, 460, 430, 60), sm = piece(s, floe, tex(s, 'i-floe', 330, 100, g => { cut(g, G.light, 'M20 34 L312 34 L280 88 L120 94 L44 80 Z'); cut(g, G.white, 'M10 26 L70 8 L180 14 L300 10 L322 34 L260 54 L120 58 L34 48 Z'); }), 400, 446, 165, 34);
      const cr = [0, 1, 2].map(i => piece(s, floe, tex(s, 'i-c' + i, 200, 90, g => line(g, G.ink, 4, ['M100 40 L70 50 L60 34 L20 48', 'M100 40 L132 32 L150 54 L190 42 M132 32 L140 12', 'M100 40 L96 60 L120 72 L112 88 M96 60 L60 80'][i])), 400, 442, 100, 40));
      const o = new Person(s, c, 'orphan', ORPHAN), gs = new Goose(s, c), f1 = flakes(s, c, 'n-f1', 160, 2.4);
      return (t) => {
        const brk = b(48.5), up = t > b(51.5) ? kf(t, b(51.5), 0, b(55), 90, 38, 230) : 0; const bob = t > brk ? Math.sin(t * 4) * 5 : 0, x = kf(t, 28, 180, b(43), 250, b(45.5), 400); ice.setVisible(t < brk); sm.setVisible(t >= brk); cr.forEach((k, i) => k.setVisible(t >= CRK[i] && t < brk));
        const drift = t > brk ? kf(t, brk, 0, 36, 1) : 0; sm.setPosition(400 + Math.sin(t * 2) * 6, 452 + bob); sm.rotation = Math.sin(t * 3) * .04 * drift; waves.forEach((w, i) => { w.x = -((t * (30 + 40 * drift) * (1 + i * .4)) % 130); w.y = 372 + i * 40 + Math.sin(t * 3 + i) * 3; });
        o.reset().at(t < brk ? x : 400, 448 + bob - up, 1.15).walk(t, ICE, .34); const sh = any(CRK, q => after(t, q, .25)); c.setPosition(sh * 5, sh * 4);
        if (t > b(46.2)) o.look(0, t < b(50) ? 1.3 : 0).brows(-1); if (t > brk) { o.armF.rotation = -1.6 + Math.sin(t * 9) * .3; o.armB.rotation = 1.6 + Math.sin(t * 9) * .3; o.talk(.7); } if (t > b(51.3)) { o.armF.setVisible(false); o.armB.rotation = -3.2; o.legF.rotation = Math.sin(t * 6) * .3; o.look(0, -1.3).talk(.2); }
        const fl = stride(t, FLAP, .5), w = Math.sin(Math.PI * fl.u) * 1.25 - .35; gs.at(kf(t, b(49), -140, b(51.4), 396), kf(t, b(49), 60, b(51.4), 176) - up + (t > b(51.4) ? Math.sin(Math.PI * fl.u) * 14 : 0), 1.35).pose(0, .1, t < b(50.5) ? Math.sin(t * 14) * .7 : w, true); blow(f1, t, 40, 90);
      };
    } },
    { t0: 38, t1: 46, make(s, c) {
      flat(s, c, 'a-sky', FW, FH, g => { cut(g, G.mid, box(0, 0, FW, FH, 0), { shadow: 0 }); cut(g, G.white, ell(210, 130, 70)); });
      const far = piece(s, c, tex(s, 'a-far', 1900, 260, g => { let p = 'M0 260 '; for (let i = 0; i <= 19; i++) p += `L${i * 100} ${i % 2 ? 60 + (i * 37) % 70 : 170} `; cut(g, G.light, p + 'L1900 260 Z'); for (let i = 1; i < 19; i += 2) { const y = 60 + (i * 37) % 70; cut(g, G.white, `M${i * 100} ${y} L${i * 100 + 34} ${y + 42} L${i * 100 + 6} ${y + 32} L${i * 100 - 30} ${y + 44} Z`); } }), 0, 240), clouds = [0, 1, 2, 3].map(i => piece(s, c, tex(s, 'a-cl' + (i % 2), 260, 100, g => cut(g, G.white, 'M10 84 Q-4 50 40 50 Q52 10 100 26 Q140 -4 172 34 Q232 24 236 62 Q264 92 220 90 L30 92 Z')), 0, 0, 130, 50));
      const gs = new Goose(s, c), o = new Person(s, c, 'orphan', ORPHAN), f = flakes(s, c, 'n-f1', 160, 2.4);
      return (t) => {
        const y = Math.sin(t * 2.2) * 14, h1 = Math.max(after(t, b(64), .5), after(t, b(65), .5)), R = b(67); far.x = -(t - 38) * 110; clouds.forEach((k, i) => { k.x = 1000 - (((t - 38) * (160 + i * 60) + i * 330) % 1300); k.y = [110, 420, 250, 470][i]; k.setScale(k.k * (1 + i * .15)); });
        gs.at(396, 226 + y, 1.6).pose(0, h1, Math.sin(t * 7) * .75, true); o.reset().at(392, 506 + y * 1.2, 1.15); o.b.rotation = .28 + Math.sin(t * 2.4) * .08; o.armF.setVisible(false); o.armB.rotation = -3.3; o.legF.rotation = .5 + Math.sin(t * 5) * .2; o.legB.rotation = .3 - Math.sin(t * 5) * .2;
        o.look(t > b(63.6) ? .3 : 1, t > b(63.6) && t < R ? -1.3 : 0).talk(t < b(61) ? .25 : Math.max(after(t, R, .9) * 1.4, before(t, R, .5) * .4)); if (t > R) o.lids(0).brows(-1); f.setTilePosition((t - 38) * 700, -t * 120);
      };
    } },
    { t0: 46, t1: 49, card: 'And from that day on\nshe was raised by geese,\nwho were better at it.', size: 32 },
    { t0: 49, t1: 52, title: 'The End', sub: 'the uncle was fined', size: 72 },
  ],
};

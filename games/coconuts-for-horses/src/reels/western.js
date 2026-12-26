import { G, FW, FH } from './common.js';
import { cut, line, ell, box, strip, flat, piece, tex, kf, after, before, any, clamp, Person, Horse } from '../paper.js';

const HERO = { id: 'hero', o: { hat: 'cowboy', hatc: G.white, coat: G.mid, shirt: G.white, trim: G.pale, legs: G.dark, badge: true, nose: 'small', hair: G.dim, belt: G.ink } };
const VILL = { id: 'vill', o: { hat: 'topper', coat: G.ink, shirt: G.pale, tie: G.black, trim: G.mid, legs: G.black, nose: 'hook', stache: 'thin', hair: G.black } };
const TROT = [5, 5.5, 6, 6.5, 8, 8.25, 8.5, 9, 9.5], HOME = [43, 43.5, 44, 44.5, 45, 45.5, 46], WIPE = [21, 21.5, 22, 23], CRACK = [25, 25.5, 26.5], PUNCH = [29, 30, 31, 31.5, 32], FALL = 33.5;
const cue = (list, o) => list.map(t => ({ t, k: 'hit', ...o, at: typeof o.at === 'function' ? o.at(t) : o.at }));
const rideIn = (t) => kf(t, 4, -120, 5.9, 400), rideOut = (t) => Math.pow(.2, clamp((t - 42) / 4.6));

function desert(s, c) {
  flat(s, c, 'w-sky', FW, FH, g => { cut(g, G.pale, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = a + .13; cut(g, G.white, `M590 130 L${590 + Math.cos(a) * 900} ${130 + Math.sin(a) * 900} L${590 + Math.cos(b) * 900} ${130 + Math.sin(b) * 900} Z`, { shadow: 0, edge: 0 }); } cut(g, G.white, ell(590, 130, 62)); });
  const mesas = piece(s, c, tex(s, 'w-mesa', 1300, 260, g => { for (const [x, w, h] of [[40, 200, 120], [360, 130, 170], [620, 260, 100], [980, 170, 150]]) cut(g, G.light, `M${x} 260 L${x + 22} ${260 - h} L${x + w * .4} ${250 - h} L${x + w - 26} ${262 - h} L${x + w} 260 Z`); }), 0, 165);
  const cacti = piece(s, c, tex(s, 'w-cact', 1700, 200, g => { for (const [x, k] of [[120, 1], [560, .7], [900, 1.15], [1400, .85]]) { g.save(); g.translate(x, 200); g.scale(k, k); cut(g, G.dim, 'M-12 0 L-13 -140 Q0 -164 13 -140 L13 -66 L34 -68 L34 -104 Q44 -116 54 -104 L53 -46 L13 -42 L12 0 Z M-13 -80 L-32 -82 L-32 -112 Q-42 -124 -50 -110 L-49 -60 L-13 -56 Z'); g.restore(); } }), 0, 222);
  flat(s, c, 'w-ground', FW, FH, g => { cut(g, G.mid, strip(FW, 408, 4, 40, 2)); cut(g, G.light, strip(FW, 462, 7, 60, 5)); });
  return { mesas, cacti };
}
const puff = (s, c, key = 'w-puff') => piece(s, c, tex(s, key, 60, 34, g => cut(g, G.white, 'M4 30 Q0 16 14 18 Q18 4 32 12 Q48 4 48 20 Q60 20 56 31 Z')), 0, 0, 30, 30);

export const western = {
  id: 'western', no: 1, name: 'The Last Honest Man in Dusty Gulch', short: 'Dusty Gulch', beat: .5, len: 50,
  table: ['coconuts', 'door', 'duck', 'celery', 'cabbage', 'ruler'],
  cues: [
    ...cue(TROT, { p: 'coconuts', w: 'clop', g: 'horse', at: t => [rideIn(t) + 24, 428] }),
    { t: 13, d: 2, k: 'hold', p: 'door', w: 'creeeak', g: 'door', at: [400, 236] },
    { t: 15, k: 'hit', p: 'door', w: 'BAM', g: 'door', at: [400, 236] },
    ...cue(WIPE, { p: 'duck', w: 'squeak', g: 'glass', at: [482, 262] }),
    ...cue(CRACK.slice(0, 2), { p: 'celery', w: 'crack', g: 'knuckles', at: [412, 418] }), { t: 26.5, k: 'hit', p: 'celery', w: 'CRRK', g: 'neck', at: [352, 330] },
    ...cue(PUNCH, { p: 'cabbage', w: 'POW', g: 'punch', at: [408, 236] }), { t: FALL, k: 'hit', p: 'cabbage', w: 'thud', g: 'fall', at: [610, 420] },
    { t: 35.5, k: 'hit', p: 'ruler', w: 'boinggg', g: 'knife', at: [676, 218] }, { t: 37.5, k: 'hit', p: 'ruler', w: 'boinggg', g: 'knife', at: [400, 142] },
    ...cue(HOME, { p: 'coconuts', w: 'clop', g: 'horse', at: t => [402, 466 - (1 - rideOut(t)) * 160] }),
  ],
  shots: [
    { t0: 0, t1: 4, title: 'The Last Honest Man\nin Dusty Gulch', over: 'PEMBERWICK PICTURES presents', sub: 'in which a man rides into town' },
    { t0: 4, t1: 12, make(s, c) {
      const d = desert(s, c), p = puff(s, c), h = new Horse(s, c, HERO); const all = TROT;
      return (t) => {
        const go = kf(t, 4, 0, 10, 6), x = rideIn(t); d.mesas.x = -go * 26; d.cacti.x = -go * 120;
        h.at(x, 446).pose(t, all, t > 10.4 ? 1 : 0); const r = h.r; r.look(t > 11 ? 0 : .6, 0);
        if (t > 10.5) { r.brows(t > 11.2 ? -1 : 0); r.head.rotation = kf(t, 10.5, 0, 11, -.15); } // both of them notice the camera
        const k = any(all, a => after(t, a, .3)); p.setPosition(x + 24 - (1 - k) * 40, 450).setAlpha(k).setScale(p.k * (1.6 - k * .7));
      };
    } },
    { t0: 12, t1: 18, make(s, c) {
      flat(s, c, 's-wall', FW, FH, g => { cut(g, G.dim, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let x = 0; x < FW; x += 58) line(g, 'rgba(0,0,0,.35)', 2, `M${x} 0 L${x + 2} 380`); cut(g, G.white, box(318, 96, 170, 290)); cut(g, G.dark, strip(FW, 384, 2, 60, 3)); cut(g, G.pale, box(80, 90, 120, 84)); line(g, G.ink, 2, box(88, 98, 104, 68)); cut(g, G.mid, 'M100 160 Q112 110 140 116 Q168 118 178 160 Z'); cut(g, G.pale, box(620, 110, 90, 120)); });
      const man = new Person(s, c, HERO.id, HERO.o).at(404, 392, 1.02);
      const door = piece(s, c, tex(s, 's-door', 180, 300, g => { cut(g, G.mid, box(4, 4, 168, 288)); for (const y of [26, 162]) for (const x of [22, 96]) cut(g, G.dim, box(x, y, 58, 110)); cut(g, G.white, ell(152, 150, 7)); }), 316, 94, 4, 4);
      flat(s, c, 's-frame', FW, FH, g => { const p = new Path2D('M296 74 L510 74 L510 392 L488 392 L488 96 L318 96 L318 392 L296 392 Z'); cut(g, G.ink, p); });
      const heads = [[150, 0], [650, 1], [262, 2]].map(([x, i]) => { const h = s.add.container(x, 500); c.add(h); piece(s, h, tex(s, 's-pat' + i, 190, 210, g => { cut(g, G.black, 'M14 210 Q18 120 70 112 L64 88 Q46 40 94 34 Q142 40 126 88 L120 112 Q172 120 176 210 Z'); if (i === 0) { cut(g, G.ink, 'M24 52 Q96 70 168 50 Q150 66 96 66 Q40 66 24 52 Z M60 54 L68 14 L124 14 L132 54 Z'); } if (i === 1) cut(g, G.ink, 'M46 48 Q48 8 96 10 Q142 10 142 48 Z'); cut(g, G.white, ell(80, 68, 10)); cut(g, G.white, ell(110, 68, 10)); }), 0, 0, 95, 210); h.p = [80, 110].map(e => piece(s, h, 'p-pupil', e - 95, -142, 4, 4)); h.setScale(i === 2 ? .9 : 1.1); return h; });
      return (t) => {
        const o = kf(t, 13, 0, 14.9, 1), op = t >= 15 ? 0 : o; door.setScale(door.k * (1 - op * .82), door.k); door.setTint(op > .3 ? 0xd8d0c4 : 0xffffff);
        const sh = after(t, 15, .5); c.setPosition(Math.sin(t * 60) * sh * 9, sh * 6);
        man.reset().look(t > 16.5 ? 1 : 0, 0); man.c.setVisible(op > .05 || t >= 15); if (t >= 15) { man.at(404, 420, 1.12); c.bringToTop(man.c); for (const h of heads) c.bringToTop(h); man.lids(after(t, 15, .4)); man.head.rotation = kf(t, 16.5, 0, 16.8, .12, 17.2, .12, 17.4, -.05); }
        heads.forEach((h, i) => { const l = kf(t, 13.2 + i * .15, i === 1 ? 1 : -1, 13.5 + i * .15, 0); h.p.forEach((p, j) => { p.x = (j ? 15 : -15) + ((404 - h.x) / 90) * (t > 13.3 ? 1 : 0) + l * 4; p.y = -142 - (t > 13.3 ? 4 : 0); }); h.y = 500 + (t > 15 ? -after(t, 15, .4) * 26 : 0); });
      };
    } },
    { t0: 18, t1: 20, card: '“I hear there is somebody\ndishonest in here.”' },
    { t0: 20, t1: 24, make(s, c) {
      flat(s, c, 'b-back', FW, FH, g => { cut(g, G.dark, box(0, 0, FW, FH, 0), { shadow: 0 }); cut(g, G.pale, box(190, 40, 420, 250)); cut(g, G.light, box(204, 54, 392, 222)); for (const y of [130, 236]) { cut(g, G.ink, box(20, y, 150, 9)); cut(g, G.ink, box(630, y, 150, 9)); for (let i = 0; i < 8; i++) { const x = (i < 4 ? 32 : 642) + (i % 4) * 34; cut(g, [G.mid, G.light, G.dim, G.pale][(i + (y > 200 ? 1 : 0)) % 4], `M${x} ${y} L${x} ${y - 44} L${x + 7} ${y - 54} L${x + 7} ${y - 74} L${x + 15} ${y - 74} L${x + 15} ${y - 54} L${x + 22} ${y - 44} L${x + 22} ${y} Z`); } } });
      const b = new Person(s, c, 'barman', { coat: G.white, trim: G.ink, apron: G.pale, nose: 'round', stache: 'big', hair: G.ink, tie: G.black }).at(396, 530, 1.7);
      const glass = piece(s, c, tex(s, 'b-glass', 60, 84, g => { cut(g, G.white, 'M6 6 L54 6 L46 78 L14 78 Z', { edge: .8 }); cut(g, G.pale, 'M14 20 L46 20 L41 70 L19 70 Z', { shadow: 0 }); }), 478, 268, 30, 42), rag = piece(s, c, tex(s, 'b-rag', 70, 60, g => cut(g, G.light, 'M8 14 Q28 2 44 10 Q66 8 62 30 Q68 52 46 50 Q30 60 18 48 Q2 40 8 14 Z')), 0, 0, 35, 30);
      flat(s, c, 'b-bar', FW, FH, g => { cut(g, G.ink, box(-10, 388, 820, 130)); cut(g, G.mid, box(-10, 366, 820, 30)); });
      const sweat = piece(s, c, tex(s, 'b-sweat', 16, 24, g => cut(g, G.white, 'M8 1 Q16 14 8 22 Q0 14 8 1 Z')), 0, 0, 8, 2);
      return (t) => {
        const k = WIPE.reduce((m, w) => m + kf(t, w - .02, 0, w + .22, 1), 0); b.reset(); b.look(t < 21.2 ? 0 : t < 21.9 ? -1 : t < 22.8 ? 1 : 0, 0).brows(-.8);
        const a = k * Math.PI; rag.setPosition(482 + Math.sin(a) * 18, 262 + Math.cos(a) * 20); glass.rotation = Math.sin(a) * .1; b.armF.rotation = -1.35 - Math.cos(a) * .1; b.armB.rotation = -1.2;
        sweat.setPosition(420, kf(t, 22.2, 158, 23.8, 236)).setAlpha(t > 22.1 ? 1 : 0); b.head.rotation = t > 23 ? kf(t, 23.3, 0, 23.6, .1) : 0;
      };
    } },
    { t0: 24, t1: 28, make(s, c) {
      flat(s, c, 'v-back', FW, FH, g => { cut(g, G.mid, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, b = a + .12; cut(g, G.dim, `M400 220 L${400 + Math.cos(a) * 900} ${220 + Math.sin(a) * 900} L${400 + Math.cos(b) * 900} ${220 + Math.sin(b) * 900} Z`, { shadow: 0, edge: 0 }); } });
      const v = new Person(s, c, VILL.id, VILL.o).at(380, 900, 3.3); v.armF.setVisible(false); v.armB.setVisible(false);
      const fk = tex(s, 'v-fist', 150, 130, g => { cut(g, G.black, 'M2 130 L20 70 L70 74 L74 130 Z'); cut(g, G.pale, 'M20 80 Q8 40 40 28 L112 22 Q136 26 134 50 L134 74 Q128 96 90 96 Q40 104 20 80 Z'); for (const y of [40, 56, 72]) line(g, 'rgba(0,0,0,.4)', 2, `M88 ${y} L132 ${y - 2}`); });
      const L = piece(s, c, fk, 0, 0, 75, 65), R = piece(s, c, fk, 0, 0, 75, 65); R.setFlipX(true);
      const st = piece(s, c, tex(s, 'v-star', 120, 120, g => { let p = ''; for (let i = 0; i < 16; i++) { const r = i % 2 ? 20 : 54, a = i / 16 * 6.283; p += `${i ? 'L' : 'M'}${60 + Math.cos(a) * r} ${60 + Math.sin(a) * r} `; } cut(g, G.white, p + 'Z'); }), 412, 418, 60, 60);
      return (t) => {
        const a = any([25, 25.5], x => before(t, x, .3)), k = any([25, 25.5], x => after(t, x, .25)); L.setPosition(332 - a * 46 + k * 12, 424 - a * 8); R.setPosition(492 + a * 46 - k * 12, 424 - a * 8); L.rotation = -.1 + k * .2; R.rotation = .1 - k * .2;
        v.reset().look(t > 25.8 ? 0 : -.6, 0).brows(1).lids(.5); v.head.rotation = t < 26.5 ? kf(t, 25.9, 0, 26.4, -.28) : kf(t, 26.5, .34, 27.2, .34, 27.5, 0); v.b.y = t > 26.5 ? -after(t, 26.5, .25) * 4 : 0; if (t > 27.3) v.lids(0).talk(.35);
        st.setPosition(t > 26 ? 352 : 412, t > 26 ? 330 : 410).setAlpha(Math.max(k, after(t, 26.5, .25)) > .3 ? 1 : 0).setScale(st.k * 1.5);
      };
    } },
    { t0: 28, t1: 34, make(s, c) {
      flat(s, c, 's-wall', FW, FH, () => {}); flat(s, c, 'f-floor', FW, FH, g => { cut(g, G.mid, box(300, 80, 210, 310)); cut(g, G.dim, box(-10, 90, 820, 300), { edge: 0 }); for (let x = 0; x < FW; x += 58) line(g, 'rgba(0,0,0,.3)', 2, `M${x} 90 L${x} 384`); cut(g, G.dark, strip(FW, 392, 2, 60, 3)); });
      const h = new Person(s, c, HERO.id, HERO.o), v = new Person(s, c, VILL.id, VILL.o), st = piece(s, c, 'v-star', 0, 0, 60, 60), hat = piece(s, c, 'p-vill-hat', 0, 0, 65, 62);
      return (t) => {
        const vp = [29], hp = PUNCH.slice(1), w1 = before(t, 29, .4), k1 = after(t, 29, .5), w2 = any(hp, x => before(t, x, .3)), k2 = any(hp, x => after(t, x, .35)), n = hp.filter(x => t >= x).length;
        h.reset().at(kf(t, 32.4, 320 - k1 * 26 + n * 14, 33.2, 250), 440, 1.25); v.reset().at(kf(t, 32.4, 500 + n * 20, 33.3, 490), 440, 1.25, true); h.brows(k1 ? -1 : .7).look(k1 ? -1 : .7, k1 ? -.6 : 0); v.brows(k2 ? -1 : .7).look(k2 ? -1 : .7, 0);
        v.armF.rotation = -1.2 + w1 * 1.7 - (k1 > .4 ? .45 : 0); v.armB.rotation = -1.7; h.armF.rotation = -1.2 + w2 * 1.8 - (k2 > .4 ? .45 : 0); h.armB.rotation = -1.7; v.b.x = k1 > .4 ? 60 : 0; h.b.x = k2 > .4 ? 60 : 0; if (k1 > .4) v.armF.rotation = -1.65; if (k2 > .4) h.armF.rotation = -1.65;
        h.head.rotation = -k1 * .8; v.head.rotation = -k2 * .8; if (k1) h.talk(1); if (k2) v.talk(1); h.b.rotation = -k1 * .16; v.b.rotation = -k2 * .16;
        v.hat.setVisible(n < 4); hat.setVisible(n >= 4 && t < 33.4).setPosition(kf(t, 32, 520, 33.3, 700), 170 - Math.sin(clamp((t - 32) / 1.3) * Math.PI) * 150).setRotation((t - 32) * 5).setScale(hat.k * 1.25);
        if (t > 32.3) { const f = kf(t, 32.7, 0, 33.2, .12, FALL, 1.52); v.b.rotation = -f; v.lids(t > 33 ? 1 : 0); v.armF.rotation = -.3; v.b.y = t > FALL ? -after(t, FALL, .3) * 16 - 14 : 0; h.look(.8, t > FALL ? 1 : 0).armF.rotation = 0; h.armB.rotation = 0; } else if (t > 32) v.look(Math.sin(t * 9), Math.cos(t * 9));
        const sk = after(t, FALL, .4) + any(PUNCH, x => after(t, x, .15)) * .6; c.setPosition(0, sk * 9); const f = any(PUNCH, x => after(t, x, .2)); st.setPosition(408, 236).setAlpha(f > .2 ? 1 : 0).setScale(st.k * (1.7 - f * .4)).setRotation(n); vp.length;
      };
    } },
    { t0: 34, t1: 40, make(s, c) {
      flat(s, c, 'k-wall', FW, FH, g => { cut(g, G.dim, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let y = 0; y < FH; y += 62) line(g, 'rgba(0,0,0,.3)', 2, `M0 ${y} L800 ${y + 3}`); cut(g, G.mid, box(622, -10, 116, 520)); line(g, "rgba(0,0,0,.25)", 2, "M658 0 Q668 200 652 500 M702 0 Q692 240 706 500"); });
      const h = new Person(s, c, HERO.id, HERO.o).at(390, 610, 1.9); const kt = tex(s, 'k-knife', 130, 34, g => { cut(g, G.white, 'M128 17 L60 6 L56 28 Z'); cut(g, G.black, box(52, 2, 8, 30)); cut(g, G.dark, box(6, 8, 48, 18, 8)); });
      const a = piece(s, c, kt, 0, 0, 128, 17), b = piece(s, c, kt, 0, 0, 128, 17); const fly = (k, t, at, x, y) => { k.setVisible(t > at - .35); k.setScale(k.k * 1.25); if (t < at) k.setPosition(kf(t, at - .35, -40, at, x), y).setRotation(0); else k.setPosition(x, y).setRotation(Math.sin((t - at) * 44) * .3 * Math.exp(-(t - at) * 2.4)); };
      return (t) => {
        h.reset(); h.armF.rotation = t < 35.2 ? -2.5 + Math.sin(t * 8) * .15 : kf(t, 35.4, -2.5, 35.8, 0); h.lids(t < 35.3 ? .9 : 0);
        fly(a, t, 35.5, 690, 218); fly(b, t, 37.5, 448, 142);
        if (t > 35.5) h.look(kf(t, 36, 0, 36.4, 1, 36.9, 1, 37.1, 0), 0).brows(-1); if (t > 37.5) { h.look(0, kf(t, 38, 0, 38.3, -1.2)); h.talk(.25); } if (t > 39) h.look(0, 0).lids(t > 39.2 && t < 39.4 ? 1 : 0);
        h.b.y = after(t, 35.5, .2) * -8 + after(t, 37.5, .2) * 10; c.setPosition(after(t, 35.5, .2) * 6 + after(t, 37.5, .2) * 6, 0);
      };
    } },
    { t0: 40, t1: 42, card: '“Fine. It was me.”' },
    { t0: 42, t1: 47, iris: (t) => [kf(t, 42, 400, 46, 420), kf(t, 42, 320, 46, 316), t < 45.4 ? 1000 : kf(t, 45.4, 560, 46.8, 0)], make(s, c) {
      flat(s, c, 'e-sky', FW, FH, g => { cut(g, G.mid, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let i = 5; i > 0; i--) cut(g, [G.white, G.pale, G.light, '#a69c89', '#9a907e'][i - 1], ell(420, 330, 60 + i * 52)); cut(g, G.white, ell(420, 330, 84)); cut(g, G.dim, 'M-10 340 L60 250 L190 246 L230 340 Z'); cut(g, G.dim, 'M600 340 L632 226 L740 230 L810 340 Z'); cut(g, G.dark, strip(FW, 336, 3, 50, 4)); cut(g, G.dim, 'M330 510 Q470 430 410 338 L432 338 Q560 430 560 510 Z', { shadow: 0 }); });
      const h = new Horse(s, c, HERO);
      return (t) => { const k = kf(t, 42, 0, 47, 1), u = clamp((t - 42) / 4.6), sc = .95 * Math.pow(.2, u); h.at(400 + 24 * k, 470 - (1 - Math.pow(.2, u)) * 160, sc).pose(t, HOME); h.r.armB.rotation = t > 44 ? -2.8 + Math.sin(t * 7) * .3 : -1.2; };
    } },
    { t0: 47, t1: 50, title: 'The End', sub: 'the horse did its own stunts', size: 72 },
  ],
};

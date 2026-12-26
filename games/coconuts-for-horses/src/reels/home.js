import { G, FW, FH } from './common.js';
import { cut, line, ell, box, strip, flat, piece, tex, kf, after, Person, clamp, coconut } from '../paper.js';
const YOU = { coat: G.dark, hat: 'fedora', hatc: G.mid, shirt: G.pale, trim: G.mid, legs: G.ink, nose: 'long', scarf: G.light, hair: G.dim };
const IDA = { coat: G.pale, skirt: true, trim: G.white, nose: 'small', hair: G.white, longhair: G.white, buttons: true, legs: G.dark };
const every = (a, b, st) => { const o = []; for (let t = a; t <= b; t += st) o.push(t); return o; };
export const redHat = (s) => tex(s, 'red-hat', 90, 60, g => { cut(g, '#2c3a4a', 'M14 40 Q20 10 46 12 Q72 14 74 40 Z'); cut(g, '#1f2a36', 'M4 38 L84 38 L78 50 L12 50 Z'); cut(g, '#c8402e', 'M58 38 Q66 4 88 2 Q86 26 68 40 Z'); });
const coco = (s) => tex(s, 'co-half', 90, 60, g => { coconut(g, 90, 60); });

export const LAST = 38; // from here on the film waits for you
export const home = {
  id: 'home', no: 4, name: '(no title)', short: '(no title)', beat: .75, len: 9999, table: ['coconuts', 'door', 'cornstarch', 'gloves', 'wind', 'duck'], cues: [],
  shots: [
    { t0: 0, t1: 9, make(s, c) {
      flat(s, c, 'y-room', FW, FH, g => { cut(g, G.dim, box(0, 0, FW, FH, 0), { shadow: 0 }); cut(g, G.pale, box(80, 60, 260, 170)); cut(g, G.white, box(92, 72, 236, 146), { shadow: 0 }); cut(g, G.dark, strip(FW, 430, 2, 70, 1)); cut(g, 'rgba(243,236,220,.18)', 'M560 60 L330 440 L790 440 Z', { shadow: 0, edge: 0 }); line(g, G.ink, 4, 'M560 0 L560 40'); cut(g, G.ink, 'M530 60 L546 36 L574 36 L590 60 Z'); });
      const y = new Person(s, c, 'you', YOU).at(470, 450, 1.3); piece(s, c, tex(s, 'y-table', 330, 150, g => { cut(g, G.ink, box(20, 24, 14, 122)); cut(g, G.ink, box(292, 24, 14, 122)); cut(g, G.mid, box(4, 10, 320, 20)); }), 600, 456, 165, 146);
      const cc = [piece(s, c, coco(s), 560, 322, 45, 56), piece(s, c, 'co-half', 610, 322, 45, 56)]; cc.forEach(k => k.setScale(k.k * .6).setTint(0xbdb5a5)); piece(s, c, 'z-duck', 700, 324, 55, 88).setScale(.3); const dk = s.add.rectangle(0, 0, FW, FH, 0x0c0b09, 0).setOrigin(0); c.add(dk);
      return (t) => { y.reset().look(t < 6 ? .7 : 0, t < 6 ? .4 : 0).lids(.25); y.armF.rotation = t < 2.5 ? -.9 : kf(t, 2.5, -.9, 3, -1.2, 3.4, -.2, 4, -1.4, 4.4, -.2); cc[0].setVisible(t < 3.1); cc[1].setVisible(t < 4.1); if (t > 5) y.armF.rotation = kf(t, 5.5, -.2, 6.2, -2.9, 7, -2.9, 7.4, -.2); y.at(470 + kf(t, 5, 0, 5.8, 60), 450, 1.3); dk.setAlpha(t >= 6.75 ? .82 : 0); };
    } },
    { t0: 9, t1: 21, make(s, c) {
      flat(s, c, 'u-sky', FW, FH, g => cut(g, G.ink, box(0, 0, FW, FH, 0), { shadow: 0 }));
      const w = piece(s, c, tex(s, 'u-street', 2000, 430, g => {
        for (const [x, wd, h, k] of [[0, 300, 300, G.dark], [300, 210, 360, G.dim], [1130, 250, 340, G.dark], [1380, 300, 280, G.dim], [1680, 320, 350, G.dark]]) { cut(g, k, box(x, 430 - h, wd - 4, h)); for (let y = 440 - h + 20; y < 330; y += 64) for (let q = x + 26; q < x + wd - 50; q += 66) cut(g, (q * 3 + y) % 7 < 3 ? G.pale : G.ink, box(q, y, 30, 40), { shadow: 0 }); }
        cut(g, G.dim, box(514, 60, 612, 370)); cut(g, G.white, 'M560 170 L1080 170 L1100 250 L540 250 Z'); g.fillStyle = G.ink; g.font = '44px Limelight'; g.textAlign = 'center'; g.fillText('DUSTY GULCH', 820, 226); for (let x = 556; x < 1090; x += 22) cut(g, G.white, ell(x, 262, 5), { shadow: .2 }); cut(g, G.pale, box(700, 280, 240, 150)); cut(g, G.ink, box(816, 280, 6, 150)); cut(g, G.white, box(580, 290, 84, 116)); cut(g, G.white, box(976, 290, 84, 116));
      }), 0, 14), lamps = [0, 1, 2].map(i => piece(s, c, tex(s, 'u-lamp', 240, 420, g => { cut(g, 'rgba(243,236,220,.2)', 'M120 40 L10 414 L230 414 Z', { shadow: 0, edge: 0 }); cut(g, G.black, box(116, 40, 9, 376)); cut(g, G.white, ell(120, 34, 17)); cut(g, G.black, 'M100 24 L120 6 L140 24 Z'); }), 0, 452, 120, 414));
      flat(s, c, 'u-road', FW, FH, g => { cut(g, G.light, strip(FW, 438, 3, 60, 4)); cut(g, G.white, strip(FW, 474, 5, 80, 1)); }); const crowd = [0, 1, 2].map(i => new Person(s, c, 'eat' + (i + 1), { hat: ['cap', 'topper', 'cowboy'][i], coat: [G.light, G.ink, G.pale][i], legs: G.dark, nose: ['small', 'hook', 'long'][i], hair: G.ink }));
      const y = new Person(s, c, 'you', YOU), fly = [0, 1, 2, 3].map(() => piece(s, c, tex(s, 'u-bird', 60, 40, g => cut(g, G.white, 'M4 8 Q18 4 30 22 Q42 4 56 8 Q44 18 34 32 L26 32 Q16 18 4 8 Z')), 0, 0, 30, 24)); const f = s.add.tileSprite(0, 0, FW, FH, 'n-f1').setOrigin(0); c.add(f);
      return (t) => { const d = (t - 9) * 92; w.x = -d; lamps.forEach((l, i) => { l.x = 260 + i * 560 - d * 1.1; }); y.reset().at(330, 470, 1.15).walk(t, every(9, 21.5, .75), .38).look(t > 13 && t < 17 ? 1 : .3, 0).lids(t > 13 && t < 17 ? 0 : .3); if (t > 13.6 && t < 16.4) y.head.rotation = -.1; crowd.forEach((p, i) => { p.reset().at(760 + i * 78 - d + (i === 2 ? 60 : 0), 462, 1, i === 1).talk(.4 + .5 * Math.abs(Math.sin(t * 7 + i))).lids(.6); p.b.y = -Math.abs(Math.sin(t * 7 + i)) * 6; p.armF.rotation = i === 0 ? -1.2 + Math.sin(t * 16) * .3 : -.3; }); fly.forEach((b, i) => { const u = clamp((t - 17.6 - i * .15) / 2.6); b.setPosition(520 + i * 34 + u * (260 - i * 90), 462 - u * 470).setScale(b.k, b.k * (u > 0 ? .5 + Math.abs(Math.sin(t * 16 + i)) : .5)); b.setVisible(t > 15.4); if (u === 0) b.x -= (t - 17.6) * 92; }); f.setTilePosition(-t * 30, -t * 60); };
    } },
    { t0: 21, t1: 28, make(s, c) {
      flat(s, c, 'o-house', FW, FH, g => { cut(g, G.ink, box(0, 0, FW, FH, 0), { shadow: 0 }); cut(g, G.dim, box(180, 60, 640, 400)); for (let y = 90; y < 440; y += 30) line(g, 'rgba(0,0,0,.18)', 2, `M180 ${y} L800 ${y}`); cut(g, G.white, box(330, 160, 170, 160)); line(g, G.ink, 7, 'M330 160 L500 160 L500 320 L330 320 Z M415 160 L415 320'); cut(g, G.white, box(596, 170, 128, 284)); });
      const ida = piece(s, c, tex(s, 'o-sil', 110, 120, g => cut(g, G.dim, 'M10 120 Q16 78 46 74 Q30 40 50 26 Q46 8 62 10 Q74 10 70 26 Q88 40 72 74 Q100 80 102 120 Z', { shadow: 0, edge: 0 })), 410, 318, 55, 120);
      const y = new Person(s, c, 'you', YOU); const door = piece(s, c, 's-door', 594, 168, 4, 4); flat(s, c, 'o-snow', FW, FH, g => { cut(g, G.white, strip(FW, 456, 5, 70, 3)); }); const f = s.add.tileSprite(0, 0, FW, FH, 'n-f1').setOrigin(0); c.add(f);
      return (t) => { const o = t < 25.5 ? kf(t, 24.4, 0, 25.2, 1) : kf(t, 26.4, 1, 26.9, 0); door.setScale(door.k * .76 * (1 - o * .8), door.k * .98); y.reset().at(kf(t, 21, 60, 24.2, 560, 25.4, 560, 26.2, 662), 462, 1.15).walk(t, [...every(21, 24, .5), 25.5, 26], .36); y.c.setVisible(t < 26.5); c.bringToTop(t > 25.6 ? door : y.c); c.bringToTop(f); if (t > 24.2 && t < 25.4) y.armF.rotation = -1.4; ida.rotation = Math.sin(t) * .02; f.setTilePosition(-t * 30, -t * 60); };
    } },
    { t0: 28, t1: LAST, make(s, c) {
      kitchen(s, c); const y = new Person(s, c, 'you', YOU), ida = new Person(s, c, 'ida', IDA); const tb = table(s, c, 540, 456); const cup = piece(s, c, tex(s, 'q-cup', 50, 40, g => { line(g, G.white, 5, ell(38, 18, 8)); cut(g, G.white, 'M6 6 L36 6 L32 34 L10 34 Z'); }), 590, 342, 20, 34); tb.x += 0;
      return (t) => { const st = [32.75, 33.5], k = Math.max(...st.map(x => after(t, x, .35))); y.reset().at(kf(t, 28, 30, 30, 170), 462, 1.2).walk(t, [28, 28.5, 29, 29.5, 30], .34).look(.8, 0); const lift = st.reduce((m, x) => Math.max(m, t > x - .35 && t < x ? Math.sin((t - x + .35) / .35 * Math.PI) : 0), 0); y.legF.rotation -= lift * .7; y.head.rotation = t > 31 && t < 32.4 ? .1 : 0; if (t > 36) y.armF.rotation = kf(t, 36, 0, 36.6, -1.5);
        const turned = t > 34.2; ida.reset().at(450, 462, 1.15, turned).lids(turned ? 0 : .45).look(turned ? .8 : .3, turned ? 0 : .8); ida.armF.rotation = turned ? kf(t, 35, 0, 35.5, -2, 36.3, -2, 36.6, -.4) + (t > 35.4 && t < 36.3 ? Math.sin(t * 14) * .3 : 0) : -.9; ida.smile(t > 34.6); if (t > 34.2) ida.brows(-.5); if (k > 0) ida.lids(0); cup.y = 342 - k * 12; cup.rotation = k * .2; c.setPosition(0, k * 4); };
    } },
    { t0: LAST, t1: 9999, make(s, c) { // the table. film.live is written by the studio as you play
      kitchen(s, c, true); const y = new Person(s, c, 'you', YOU).at(150, 560, 1.75), ida = new Person(s, c, 'ida', IDA).at(650, 560, 1.75, true); y.hat.setVisible(false); ida.legF.setVisible(false);
      const top = flat(s, c, 'q-top', FW, FH, g => { cut(g, G.mid, 'M-10 392 L810 392 L810 510 L-10 510 Z'); cut(g, G.light, 'M-10 380 L810 380 L810 404 L-10 404 Z'); for (const [x, w] of [[60, 200], [420, 160], [300, 90]]) line(g, 'rgba(0,0,0,.18)', 2, `M${x} 440 Q${x + w / 2} 432 ${x + w} 442`); });
      const cup = piece(s, c, 'q-cup', 470, 380, 20, 34).setScale(.8), sp = piece(s, c, 'x-spoon', 530, 380, 12, 84).setRotation(1.45), cc = [piece(s, c, coco(s), 0, 0, 45, 56), piece(s, c, 'co-half', 0, 0, 45, 56)];
      const hand = piece(s, c, tex(s, 'q-hand', 160, 60, g => { cut(g, G.pale, 'M156 14 L156 44 Q120 54 90 48 L20 50 Q6 48 10 42 L50 36 L6 34 Q-2 26 10 24 L54 24 L18 16 Q14 8 26 8 L88 14 Q120 4 156 14 Z'); }), 600, 378, 80, 48);
      top.y = 0;
      return (t) => {
        const L = s.live || { hit: -9, hold: 0, tap: -9, joy: 0 }, k = after(t, L.hit, .3), h = Math.max(k, L.hold ? .5 + .3 * Math.sin(t * 30) : 0), tp = after(t, L.tap, .25), put = [kf(t, 38.4, 1, 39, 0), kf(t, 39.2, 1, 39.8, 0)];
        cc.forEach((q, i) => q.setPosition(250 + i * 92 - put[i] * 90, 382 - put[i] * 130 - (i === (L.n || 0) % 2 ? k * 34 : 0)).setScale(q.k * 1.05)); cup.setPosition(470, 380 - (h + tp) * 12).setRotation((h + tp) * .16); sp.y = 380 - (h + tp) * 8;
        y.reset().look(1, .3).lids(L.joy > 1 ? .5 : .2).smile(L.joy > 0); y.armF.rotation = -1.15 - k * .25; ida.reset().look(L.joy ? 1 : .5, L.joy ? 0 : .7).lids(L.joy > 1 ? 1 : L.joy ? .35 : clamp(.5 + h * .5)).talk(L.joy > 1 ? .35 + Math.abs(Math.sin(t * 7)) * .55 : .02).smile(L.joy === 1 || (L.joy > 1 && t > L.end + 2.2)).brows(-.4 - h); ida.armF.rotation = -.75; ida.armB.setVisible(false); ida.b.y = L.joy > 1 ? -Math.abs(Math.sin(t * 7)) * 7 : 0; hand.setPosition(560, 382 - tp * 14); hand.rotation = tp * .1; c.setPosition(0, k * 3);
      };
    } },
  ],
};
function kitchen(s, c, close) {
  flat(s, c, close ? 'q-back2' : 'q-back', FW, FH, g => { cut(g, G.dim, box(0, 0, FW, FH, 0), { shadow: 0 }); for (let x = 20; x < FW; x += 44) for (let y = 20; y < 380; y += 44) cut(g, 'rgba(255,255,255,.05)', ell(x + ((y / 44) % 2) * 22, y, 4), { shadow: 0, edge: 0 }); if (!close) { cut(g, G.ink, box(60, 130, 130, 326)); cut(g, G.dark, strip(FW, 456, 2, 70, 1)); cut(g, G.ink, box(660, 250, 130, 206)); cut(g, G.pale, box(672, 330, 60, 60)); } cut(g, G.pale, box(330, 70, 140, 130)); cut(g, G.dark, box(342, 82, 116, 106), { shadow: 0 }); line(g, G.pale, 6, 'M400 80 L400 190 M340 134 L460 134'); });
  piece(s, c, redHat(s), close ? 515 : 560, close ? 96 : 130, 45, 6);
}
const table = (s, c, x, y) => piece(s, c, tex(s, 'q-table', 250, 130, g => { cut(g, G.ink, box(24, 20, 12, 106)); cut(g, G.ink, box(212, 20, 12, 106)); cut(g, G.mid, box(4, 8, 242, 18)); }), x, y, 125, 124);

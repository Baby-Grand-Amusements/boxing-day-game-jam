// What the archaeologists make of it. Pure logic: a grave in, a theory out.
import { ITEMS, ERAS } from './items.js';
import { SHOULDER, HEAD, CHEST, LAP, boxDist, headPoints, dist, rot } from './geom.js';

export const SILLY = ['RULER', 'WARRIOR', 'CONQUEROR', 'GOD', 'HOLY', 'MONSTER', 'FEARED', 'RICH', 'DANCER', 'FLYER', 'KEEPER', 'BUSY', 'BENDY'];

const has = (it, t) => (ITEMS[it.id].tags || []).includes(t);
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const pick = (arr, seed) => arr[hash(seed) % arr.length];
const an = (s) => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const num = (n) => NUM[n] || String(n);

// where on the body does this thing sit?
export function slotOf(it, pose) {
  const { crown, face } = headPoints(pose);
  const spots = [];
  const add = (slot, p, tol, k, extra) => {
    const b = boxDist(it, p);
    if (b <= tol) spots.push({ slot, score: dist(it, p) * k + b, ...extra });
  };
  const long = Math.max(it.w, it.h) > 130;
  add('hand', pose.hands[0], 14, long ? 0.4 : 0.8, { side: 0 });
  add('hand', pose.hands[1], 14, long ? 0.4 : 0.8, { side: 1 });
  add('head', crown, 12, long ? 0.55 : 1);
  add('face', face, 2, 1);
  add('chest', CHEST, 14, 1);
  add('lap', LAP, 6, 1);
  add('feet', pose.feet[0], 26, long ? 0.6 : 1);
  add('feet', pose.feet[1], 26, long ? 0.6 : 1);
  add('feet', { x: (pose.feet[0].x + pose.feet[1].x) / 2, y: Math.max(pose.feet[0].y, pose.feet[1].y) + 14 }, 22, 1);
  if (!spots.length) {
    if (Math.abs(it.x) > 150 && Math.abs(it.y) > 235) return { slot: 'far' };
    return { slot: 'beside' };
  }
  return spots.sort((a, b) => a.score - b.score)[0];
}

export const SLOT_NAME = {
  head: 'on the head', face: 'over the face', hand: 'in the hand', chest: 'on the chest', lap: 'in the lap',
  feet: 'at the feet', far: 'off in the corner', beside: 'beside the body',
};

export function claimOf(it, slot, pose, side) {
  const d = ITEMS[it.id];
  if (has(it, 'buttons') && (slot === 'chest' || slot === 'lap')) return 'PAIR';
  if (d.role && d.role[slot]) return d.role[slot];
  if (d.mon && slot !== 'hand' && d.mon[slot]) return 'MONSTER';
  if (it.id === 'dentures' && slot === 'face') return null;
  switch (slot) {
    case 'head': return 'RULER';
    case 'face': return has(it, 'vessel') && it.id !== 'cup' && it.id !== 'teapot' ? 'FEAST' : 'HOLY';
    case 'feet': return 'CONQUEROR';
    case 'chest': return 'LOVED';
    case 'lap': return 'LAP';
    case 'far': return 'FEARED';
    case 'hand':
      if (has(it, 'long') || has(it, 'shield')) return 'WARRIOR';
      if (has(it, 'vessel')) return 'FEAST';
      if (has(it, 'round')) return 'RULER';
      if (has(it, 'device')) return 'HOLY';
      return 'KEEPER';
  }
  return null;
}

const RULE_OF = (it, slot, claim) => {
  if (claim === 'MONSTER') return 'body';
  if (claim === 'PAIR') return 'pair';
  if (slot === 'head') return 'head';
  if (slot === 'feet') return 'feet';
  if (slot === 'chest') return 'chest';
  if (slot === 'far') return 'far';
  if (claim === 'FEAST') return 'drink';
  if (slot === 'face') return 'mask';
  if (claim === 'WARRIOR') return 'weapon';
  if (claim === 'RULER') return 'orb';
  if (claim === 'HOLY') return 'device';
  return null;
};

export const VERDICT = {
  RULER: 'They ruled.', WARRIOR: 'They fought.', CONQUEROR: 'They won.', GOD: 'They were a god.', HOLY: 'They were holy.',
  FEAST: 'They feasted.', LOVED: 'They loved it.', DANCER: 'They died dancing.', FLYER: 'They could fly.', RICH: 'They were rich.',
  MONSTER: 'Not entirely human.', PAIR: 'There were two of them.', FEARED: 'They feared it.', KEEPER: 'They kept beasts.',
  LAP: 'We have moved on.', BUSY: 'They were in charge.', BENDY: 'They were bendy.', SHY: 'They were embarrassed.', URGENT: 'They were in a hurry.',
};

const cset = (c) => Object.keys(c);
const rad = (it) => (it.w + it.h) / 4;

function groups(items, link) {
  const out = [], seen = new Set();
  for (const a of items) {
    if (seen.has(a)) continue;
    const g = [], q = [a]; seen.add(a);
    while (q.length) {
      const c = q.pop(); g.push(c);
      for (const b of items) if (!seen.has(b) && link(c, b)) { seen.add(b); q.push(b); }
    }
    out.push(g);
  }
  return out;
}

function findRing(items) {
  if (items.length < 5) return null;
  const around = items.filter((i) => Math.hypot(i.x, i.y / 1.35) > 85);
  if (around.length < 5) return null;
  const a = around.map((i) => Math.atan2(i.y / 1.35, i.x)).sort((p, q) => p - q);
  let gap = a[0] + Math.PI * 2 - a[a.length - 1];
  for (let i = 1; i < a.length; i++) gap = Math.max(gap, a[i] - a[i - 1]);
  return gap <= (125 * Math.PI) / 180 ? around : null;
}

function findRow(items) {
  let best = null;
  for (const a of items) for (const b of items) {
    if (a === b) continue;
    const d = dist(a, b), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
    if (d < 150) continue;
    const on = items.map((i) => ({ i, t: (i.x - a.x) * ux + (i.y - a.y) * uy, o: Math.abs((i.x - a.x) * uy - (i.y - a.y) * ux) }))
      .filter((q) => q.o < 24 && q.t >= -1 && q.t <= d + 1).sort((p, q) => p.t - q.t);
    if (on.length < 4) continue;
    if (on.some((q, k) => k && (q.t - on[k - 1].t > 175 || q.t - on[k - 1].t < 24))) continue;
    if (!best || on.length > best.length) best = on.map((q) => q.i);
  }
  return best;
}

const common = (items) => {
  const c = {}; let top = items[0].id;
  for (const i of items) { c[i.id] = (c[i.id] || 0) + 1; if (c[i.id] > c[top]) top = i.id; }
  return { id: top, n: c[top], kinds: Object.keys(c).length };
};
const mid = (g) => ({ x: g.reduce((s, i) => s + i.x, 0) / g.length, y: g.reduce((s, i) => s + i.y, 0) / g.length });

export function readGrave(items, pose, client) {
  const F = [];
  const claims = {}; // claim -> array of findings
  const add = (f) => { F.push(f); if (f.claim) (claims[f.claim] ||= []).push(f); return f; };
  const rotted = items.filter((i) => ITEMS[i.id].rot);
  const solid = [];
  for (const i of items) {
    const d = ITEMS[i.id];
    if (!d.rot) solid.push(i);
    else if (d.left) solid.push({ ...i, id: d.left, was: i.id, w: ITEMS[d.left].w, h: ITEMS[d.left].h });
  }
  const seedAll = solid.map((i) => i.id + Math.round(i.x / 30) + Math.round(i.y / 30)).join() + client.id;
  for (const s of solid) Object.assign(s, { s: slotOf(s, pose) });

  // things that only mean something together
  const free = solid.filter((i) => !['head', 'face', 'chest', 'lap', 'hand'].includes(i.s.slot) && !(has(i, 'body') && i.s.slot === 'feet'));
  const ring = findRing(free);
  const row = ring ? null : findRow(solid.filter((i) => !['head', 'face'].includes(i.s.slot)));
  const used = new Set(ring || row || []);
  let pile = null;
  if (!ring) {
    pile = groups(free.filter((i) => !used.has(i)), (a, b) => dist(a, b) < (rad(a) + rad(b)) * 0.95).filter((g) => g.length >= 3).sort((a, b) => b.length - a.length)[0] || null;
    if (pile) pile.forEach((i) => used.add(i));
  }
  const pairs = [];
  const loose = solid.filter((i) => !used.has(i) || row);
  for (const g of groups(loose, (a, b) => a.id === b.id && !ITEMS[a.id].mon && dist(a, b) < rad(a) + rad(b) + 34)) {
    if (g.length === 2) pairs.push(g);
  }

  // rot
  if (rotted.length) {
    const bare = rotted.filter((i) => !ITEMS[i.id].left);
    const r = bare.find((i) => slotOf(i, pose).slot === 'head') || bare.find((i) => slotOf(i, pose).slot === 'hand') || bare[0];
    if (r) {
      const sl = slotOf(r, pose).slot, d = ITEMS[r.id];
      const prof = {
        head: 'Damp hair, Pim. We are not putting damp hair in the museum.',
        hand: 'They died holding a stain. We must respect that.',
        chest: 'Gravy. It is nearly always gravy.',
        face: 'They were a messy eater.',
        feet: 'They stood in something. It happens to us all.',
        lap: 'Write "spillage". Do not write anything else.',
      }[sl] || pick(['That is just where the ground is sad.', 'A stain is not a finding, Pim. A stain is a stain.'], r.id);
      add({ kind: 'rot', slot: sl, it: r, x: r.x, y: r.y, where: SLOT_NAME[sl], label: `${Cap(d.noun)}: rotted away`, pim: `There was something ${SLOT_NAME[sl]}. It's only a stain now.`, prof, rule: 'ROT', pr: 5 });
    }
  }

  // things on the body
  const pimLines = ['Isn\'t that just {a}?', 'Professor, that\'s {a}.', 'That looks a lot like {a}.', 'I think it\'s {a}. I\'ve seen a drawing.', 'Could it be {a}?'];
  let pn = hash(seedAll) % pimLines.length;
  const pimSays = (it) => pimLines[pn++ % pimLines.length].replace('{a}', it.id === 'buttons' || it.id === 'dentures' ? ITEMS[it.id].noun : an(ITEMS[it.id].noun));
  const byslot = {};
  for (const it of solid) {
    if (used.has(it) && !(row && it.s.slot === 'hand')) continue;
    let { slot, side } = it.s;
    let claim = claimOf(it, slot, pose, side);
    // a spare arm lying near a shoulder is a third arm
    const armish = it.id === 'arm' && slot === 'beside' && Math.min(boxDist(it, SHOULDER[0]), boxDist(it, SHOULDER[1])) < 62;
    if (armish) claim = 'MONSTER';
    if (!claim && slot !== 'face') { it.idle = true; continue; }
    if (slot === 'far' && pairs.some((g) => g.includes(it))) { it.idle = true; continue; }
    const key = slot === 'hand' ? 'hand' + side : slot;
    const again = byslot[key];
    byslot[key] = (again || 0) + 1;
    const d = ITEMS[it.id];
    const prof = (armish ? d.lines.beside : d.lines[slot]) || {
      far: pick(['Buried as far away as they could manage. They were terrified of it.', 'Put in the corner, to think about what it did. They feared it.', "You don't bury a thing over there unless you're scared of it."], it.id),
    }[slot] || 'Remarkable.';
    add({
      kind: 'item', slot, side, it, x: it.x, y: it.y, claim, where: armish ? 'by the shoulder' : SLOT_NAME[slot], label: Cap(d.noun) + ', ' + (armish ? 'by the shoulder' : SLOT_NAME[slot]), pim: pimSays(it), prof,
      rule: RULE_OF(it, slot, claim), mon: claim === 'MONSTER' ? d.mon?.[armish ? 'beside' : slot] : null, pr: { head: 1, face: 2, hand: 2, feet: 3, chest: 3, lap: 4, far: 6, beside: 2 }[slot] + (again ? 4 : 0),
    });
  }

  // a held long thing touching somebody with a face
  for (const w of solid) {
    if (w.s.slot !== 'hand' || !has(w, 'long')) continue;
    for (const v of solid) {
      if (v === w || !has(v, 'face') || ['hand', 'head', 'face', 'chest'].includes(v.s.slot) || v.s.slot === 'feet') continue;
      let hit = false;
      for (let t = -1; t <= 1; t += 0.2) { const o = rot(w.w > w.h ? t * w.w / 2 : 0, w.w > w.h ? 0 : t * w.h / 2, w.rot); if (boxDist(v, { x: w.x + o.x, y: w.y + o.y }) < 10) hit = true; }
      if (hit && !claims.CONQUEROR) add({ kind: 'item', slot: 'slain', it: v, x: v.x, y: v.y, claim: 'CONQUEROR', where: 'under the weapon', label: `${Cap(ITEMS[v.id].noun)}, under the ${ITEMS[w.id].noun}`, pim: `The ${ITEMS[w.id].noun} is touching ${an(ITEMS[v.id].noun)}.`, prof: 'A killing blow, caught in the act. What a find.', rule: 'feet', pr: 3 });
    }
  }

  if (ring) {
    const c = common(ring), d = ITEMS[c.id];
    const what = c.kinds === 1 ? `${num(c.n)} ${d.pl}` : c.n > 1 ? `${num(c.n)} ${d.pl} and ${ring.length - c.n > 1 ? num(ring.length - c.n) + ' others' : an(ITEMS[ring.find((i) => i.id !== c.id).id].noun)}` : `${num(ring.length)} different things`;
    const odd = ring.find((i) => i.id !== c.id);
    add({
      kind: 'ring', group: ring, x: 0, y: -10, claim: 'GOD', where: 'all the way round', label: `${Cap(what)}, in a ring`, pim: `There are ${what}, all the way round.`,
      prof: c.n > 2 ? `A congregation! ${Cap(num(ring.length))} of the faithful, facing their god.${odd && c.n > 2 ? ` That one is ${an(ITEMS[odd.id].noun)}. It converted late.` : ''}` : 'Pilgrims, from every land, and no two alike. They came all this way for a god.',
      rule: 'ring', what: c.id, n: ring.length, desc: what, pr: 1,
    });
  }
  if (row) {
    const c = common(row), m = mid(row);
    add({
      kind: 'row', group: row, x: m.x, y: m.y, claim: 'GOD', where: 'in a line', label: `${Cap(num(row.length))} things, in a straight line`, pim: 'These are all in a line.',
      prof: "It's a queue. An orderly one. People only queue like that for a god.", rule: 'row', what: c.id, n: row.length, pr: 1,
    });
  }
  if (pile) {
    const c = common(pile), m = mid(pile);
    add({
      kind: 'pile', group: pile, x: m.x, y: m.y, claim: 'RICH', where: 'in a heap', label: `${Cap(num(pile.length))} things, in a heap`, pim: "There's a big heap of stuff here.",
      prof: `A hoard! ${pile.some((i) => i.id === 'tin') ? 'Enough pudding to buy a county.' : `${Cap(an(ITEMS[c.id].noun))} alone would have bought a house.`}`, rule: 'pile', what: c.id, n: pile.length, pr: 3,
    });
  }
  for (const g of pairs) {
    const m = mid(g), d = ITEMS[g[0].id];
    add({
      kind: 'pair', group: g, x: m.x, y: m.y, claim: 'PAIR', where: 'side by side', label: `Two ${d.pl}, side by side`, pim: `There are two ${d.pl} here. Right next to each other.`,
      prof: { cup: 'Two cups. Two mouths. Somebody stayed for tea.', glass: 'Two glasses. Nobody drinks two at once, Pim. Not with an audience.', cone: 'Two cones, leaning in. That is a couple. Look at them.' }[g[0].id] || 'One each. So there was somebody else.',
      rule: 'pair', what: g[0].id, pr: 2,
    });
  }

  // the bones
  const [L, R] = pose.hands, [fl, fr] = pose.feet;
  const H = pose.head;
  if (H.off) {
    const carried = Math.min(dist(H, L), dist(H, R)) < 74;
    const low = H.y > 150;
    add({
      kind: 'pose', slot: 'offhead', x: H.x, y: H.y, claim: 'MONSTER', mon: 'Loose-Headed', where: 'some way from the neck', label: carried ? 'Head, carried' : 'Head, some way from the neck', pim: carried ? "They're carrying their head." : low ? 'The head is down by the feet.' : "The head isn't on.",
      prof: carried ? 'It came off, and they took it with them. Very organised.' : low ? 'Handy for tying shoelaces. This species thought of everything.' : 'It detached at night, to go and look at things. Obviously.', rule: 'body', pr: 1,
    });
  }
  const up = [L.y < -205, R.y < -205];
  const crossed = fl.x > fr.x + 12;
  const wideLegs = fr.x - fl.x > 190;
  let poseF = null;
  if ((up[0] && up[1]) || ((up[0] || up[1]) && wideLegs)) {
    poseF = { claim: 'DANCER', label: up[0] && up[1] ? 'Both hands in the air' : 'One hand up, legs everywhere', pim: up[0] && up[1] ? 'Both their hands are in the air.' : 'One hand up, and the legs are all over the place.', prof: 'They were dancing. Right up to the end, and by the look of it a bit past it.', rule: 'dance', pr: 1 };
  } else if (Math.abs(L.x) > 172 && Math.abs(R.x) > 172 && Math.abs(L.y + 122) < 75 && Math.abs(R.y + 122) < 75) {
    poseF = { claim: 'FLYER', label: 'Arms straight out', pim: 'The arms are straight out to the sides.', prof: 'Wings. They were coming in to land.', pr: 4 };
  } else if (L.x < -20 && R.x > 20 && dist(L, { x: -44, y: 24 }) < 40 && dist(R, { x: 44, y: 24 }) < 40) {
    poseF = { claim: 'BUSY', label: 'Hands on hips', pim: "They've got their hands on their hips.", prof: 'Senior management. You can feel them being disappointed in you.', pr: 5 };
  } else if (!H.off && (boxDist({ x: H.x, y: H.y, rot: 0, w: 60, h: 70 }, L) < 10 || boxDist({ x: H.x, y: H.y, rot: 0, w: 60, h: 70 }, R) < 10)) {
    poseF = { claim: 'SHY', label: 'Hand on the face', pim: "There's a hand over the face.", prof: 'They had just remembered something they said at school.', pr: 5 };
  } else if (up[0] !== up[1] && !solid.some((i) => i.s.slot === 'hand' && i.s.side === (up[0] ? 0 : 1))) {
    poseF = { claim: null, label: 'One hand up', pim: 'One hand is up.', prof: 'They had a question. We will never know what it was. Probably "when is lunch".', pr: 7 };
  }
  if (poseF) add({ kind: 'pose', slot: 'pose', x: up[1] && !up[0] ? R.x : L.x, y: up[1] && !up[0] ? R.y : L.y, where: 'the arms', ...poseF });
  if (fr.x - fl.x > 270) add({ kind: 'pose', slot: 'legs', x: 0, y: (fl.y + fr.y) / 2, claim: 'BENDY', where: 'the legs', label: 'Doing the splits', pim: "They're doing the splits.", prof: 'Showing off. Three thousand years of showing off.', pr: 6 });
  else if (crossed) add({ kind: 'pose', slot: 'legs', x: (fl.x + fr.x) / 2, y: fl.y - 40, claim: 'URGENT', where: 'the legs', label: 'Legs crossed', pim: 'The legs are crossed.', prof: 'They were waiting for something. Badly.', pr: 6 });
  // a weapon held high counts double
  if (!solid.length && !F.some((f) => f.claim)) {
    add({ kind: 'none', x: 0, y: -60, where: 'everywhere', label: 'Nothing at all', pim: "There's nothing here. Just bones.", prof: rotted.length ? 'Buried with nothing but damp. A simple life.' : 'Buried with nothing. Either very humble, or we are not the first ones here.', pr: 1 });
  } else if (!F.some((f) => f.claim) && solid.length) {
    const i = solid.find((q) => q.idle) || solid[0];
    add({ kind: 'item', slot: 'beside', it: i, x: i.x, y: i.y, where: 'beside the body', label: Cap(ITEMS[i.id].noun) + ', beside the body', pim: pimSays(i), prof: "It's just lying there. It isn't ON them. We can't build a career on 'near'.", pr: 1 });
  }

  const all = Object.keys(claims);
  const silly = all.filter((c) => SILLY.includes(c));
  const gentle = client.last && !silly.length && !!claims.PAIR;

  // did the client get what they wanted?
  const met = {};
  const monsters = new Set((claims.MONSTER || []).map((f) => f.mon));
  for (const [k] of client.wishes) {
    if (k === 'QUIET') met[k] = !silly.length;
    else if (k === 'MONSTER2') met[k] = monsters.size >= 2;
    else met[k] = !!claims[k];
  }

  let show;
  if (gentle) show = gentleFindings(F, solid, rotted, pairs, pose);
  else {
    const want = new Set(client.wishes.map((w) => (w[0] === 'MONSTER2' ? 'MONSTER' : w[0])));
    const score = (f) => f.pr - (want.has(f.claim) ? 4 : 0) - (f.kind === 'rot' && client.id === 'douglas' ? 6 : 0);
    const max = client.sandbox ? 6 : 5;
    show = [...F].sort((a, b) => score(a) - score(b));
    // never two of the same claim in the same slot before variety runs out
    const first = [], later = [], seen = new Set();
    for (const f of show) { const k = f.claim === 'MONSTER' ? f.mon : f.claim || f.kind; if (seen.has(k)) later.push(f); else { seen.add(k); first.push(f); } }
    show = [...first, ...later].slice(0, max).sort((a, b) => (a.kind === 'rot' ? -1 : 0) - (b.kind === 'rot' ? -1 : 0) || b.pr - a.pr);
  }

  // which period?
  const ec = {};
  for (const i of solid) ec[ITEMS[i.id].era] = (ec[ITEMS[i.id].era] || 0) + 1 + (['head', 'hand', 'face'].includes(i.s.slot) ? 0.5 : 0);
  const era = ERAS[Object.keys(ec).sort((a, b) => ec[b] - ec[a])[0] || 'none'];

  const plaque = gentle ? gentlePlaque(pairs, solid, rotted, claims) : writePlaque({ F, claims, monsters, client, era, solid, rotted, ring, row, pile, pose, seedAll });
  return { findings: show, all: F, claims, met, won: Object.values(met).every(Boolean), gentle, monsters: [...monsters], era, solid, rotted, ...plaque };
}

function gentleFindings(F, solid, rotted, pairs) {
  const out = [];
  const photo = rotted.find((i) => i.id === 'photo'), letters = rotted.find((i) => i.id === 'letters');
  if (photo) out.push({ x: photo.x, y: photo.y, it: photo, kind: 'rot', label: 'A small rectangle of nothing', pim: 'There was something here. A small rectangle.', prof: 'Somebody put it there very carefully. Write that down.', rule: 'ROT' });
  else if (letters) out.push({ x: letters.x, y: letters.y, it: letters, kind: 'rot', label: 'Something soft, folded', pim: 'There was paper here. A lot of it.', prof: "Somebody kept it all, then. We don't get to know what it said.", rule: 'ROT' });
  const inPair = new Set(pairs.flat());
  for (const id of ['clock', 'teapot', 'ring', 'buttons']) {
    const i = solid.find((q) => q.id === id);
    if (!i || out.length >= 4) continue;
    const g = ITEMS[id].gentle || {};
    const l = g[i.s.slot] || g.beside;
    if (id === 'buttons' && ['chest', 'lap'].includes(i.s.slot)) {
      out.push({ x: i.x, y: i.y, it: i, kind: 'item', label: 'Four buttons, over her', pim: "They're from a coat, or something. It would have been far too big for her.", prof: 'So it was somebody else’s.', rule: 'pair', claim: 'PAIR' });
    } else if (l) out.push({ x: i.x, y: i.y, it: i, kind: 'item', label: Cap(ITEMS[id].noun), pim: l[0], prof: l[1] });
  }
  const g = pairs[0];
  if (g) {
    const m = mid(g), held = g.some((i) => i.s.slot === 'hand');
    out.push({ x: m.x, y: m.y, group: g, kind: 'pair', label: 'Two cups', pim: held ? "Professor. She's holding a cup. And there's another one, right next to it." : 'Professor. There are two cups.', prof: 'Yes.', claim: 'PAIR', rule: 'pair', last: true });
  }
  if (!g) { const l = out.findIndex((f) => f.claim === 'PAIR'); if (l >= 0) out.push(...out.splice(l, 1).map((f) => ({ ...f, last: true }))); }
  return out;
}

function gentlePlaque(pairs, solid, rotted, claims) {
  const cup = pairs.some((g) => g[0].id === 'cup');
  const id = (n) => solid.some((i) => i.id === n);
  const btn = solid.find((i) => i.id === 'buttons');
  const p = ["We don't know her name, or what she believed."];
  if (cup) p.push('There were two cups. One is worn on the left side of the rim, and one on the right.');
  if (btn && ['chest', 'lap'].includes(btn.s.slot)) p.push('Somebody had put a coat over her. It was not her coat.');
  if (id('clock')) p.push('The clock had stopped at four.');
  if (id('ring')) p.push(solid.find((i) => i.id === 'ring').s.slot === 'hand' ? 'She was holding a gold ring, and we have left her holding it.' : 'There was a gold ring, worn thin on the inside.');
  if (id('teapot') && p.length < 5) p.push('The teapot was the size you would buy for two.');
  p.push('We think there was somebody else, and that they were happy.');
  return { title: cup ? 'Two Cups' : 'Somebody’s Coat', plaque: p.join(' '), gift: 'Label written by Pim. The Professor changed nothing.', theme: 'quiet' };
}

function writePlaque({ F, claims, monsters, client, era, solid, rotted, ring, row, pile, pose, seedAll }) {
  const s = [];
  const king = client.king, they = client.they;
  const They = Cap(they), their = { he: 'his', she: 'her', they: 'their' }[they], them = { he: 'him', she: 'her', they: 'them' }[they];
  const was = they === 'they' ? 'were' : 'was', hasv = 'had';
  const f0 = (c) => claims[c]?.[0];
  const aka = (f) => ITEMS[f.it.id].aka;
  const adj = (f) => (f.it ? ITEMS[f.it.id].adj : f.what ? ITEMS[f.what].adj : null);
  const P = (arr, k) => pick(arr, seedAll + k);

  // title
  const mons = [...monsters];
  let noun, front = [];
  const order = ['GOD', 'MONSTER', 'RULER', 'WARRIOR', 'HOLY', 'RICH', 'DANCER', 'FEAST', 'FLYER', 'LOVED', 'KEEPER', 'FEARED', 'CONQUEROR', 'BUSY', 'PAIR', 'LAP'];
  const top = order.find((c) => claims[c]);
  const t = top && f0(top);
  const theMain = {
    GOD: () => `${adj(t)} God`, MONSTER: () => P(['Creature', 'Swamp Person', 'Beast'], 'm'), RULER: () => `${adj(t)} ${king}`, WARRIOR: () => `${adj(t)} Warrior`,
    HOLY: () => `${adj(t)} Oracle`, RICH: () => `${adj(t)} Tycoon`, DANCER: () => 'Dancer', FEAST: () => `${adj(t)} Guest`, FLYER: () => 'Pilot', LOVED: () => `${adj(t)} Lover`,
    KEEPER: () => `${adj(t)} Keeper`, FEARED: () => 'Coward', CONQUEROR: () => `${adj(t)} Slayer`, BUSY: () => 'Manager', PAIR: () => 'Couple (One Missing)', LAP: () => 'Person We Turned to Face the Wall',
  };
  noun = top ? theMain[top]() : F.some((f) => f.kind === 'none') ? 'Nobody' : P(['Unremarkable Person', 'Person, Lying Down', 'Damp Individual'], 't');
  if (mons.length) front.push(...mons.slice(0, 2));
  const extra = {
    RULER: (f) => `${adj(f)}-Crowned`, WARRIOR: (f) => `${adj(f)}-Wielding`, CONQUEROR: (f) => `${adj(f)}-Trampling`, HOLY: (f) => (f.slot === 'face' ? `${adj(f)}-Faced` : `${adj(f)}-Whispering`),
    DANCER: () => 'Dancing', FEAST: () => 'Thirsty', FLYER: () => 'Airborne', RICH: () => 'Filthy Rich', LOVED: (f) => `${adj(f)}-Loving`, FEARED: (f) => `${adj(f)}-Fearing`, KEEPER: (f) => `${adj(f)}-Taming`, BUSY: () => 'Impatient', BENDY: () => 'Bendy', URGENT: () => 'Fidgeting', SHY: () => 'Bashful',
  };
  for (const c of ['CONQUEROR', 'WARRIOR', 'RULER', 'DANCER', 'HOLY', 'FEAST', 'FLYER', 'LOVED', 'FEARED', 'KEEPER', 'RICH', 'BENDY', 'URGENT', 'BUSY', 'SHY']) {
    if (front.length >= 2) break;
    if (c !== top && claims[c]) front.push(extra[c](f0(c)));
  }
  let title = `The ${front.join(', ')}${front.length ? ' ' : ''}${noun}`;

  // body
  if (claims.GOD) {
    const g = f0('GOD');
    s.push(g.kind === 'ring'
      ? P([`Worshipped across ${era[1]} by a congregation of ${num(g.n)}: ${g.desc}. None of them ever left.`, `A god of ${era[1]}. The faithful were ${g.desc}, who stood round ${them} and waited for a sign.`], 'g')
      : `A god of ${era[1]}, popular enough to need a queueing system. ${Cap(num(g.n))} worshippers are still waiting.`);
  }
  if (claims.RULER) {
    const f = f0('RULER');
    s.push(f.slot === 'hand'
      ? P([`${They} ruled ${era[1]} by holding ${aka(f)} and refusing to put it down.`, `Whoever held ${aka(f)} was ${king.toLowerCase()} of ${era[1]}. ${They} held it for life, and then some.`], 'r')
      : P([`${They} ruled ${era[1]} beneath ${aka(f)}, which was as heavy as it looks.`, `${They} ${was} crowned with ${aka(f)}, the highest honour in ${era[1]}.`, `All of ${era[1]} bowed to ${aka(f)}, and to ${them}, because ${they} ${was} under it.`], 'r'));
  }
  if (monsters.size) {
    const m = claims.MONSTER, bits = [...new Set(m.map((f) => (f.slot === 'offhead' ? 'a head that came off for cleaning' : f.slot === 'hand' ? null : { fish: { head: 'a crest', face: 'a beak', chest: 'a second spine', lap: 'a fish’s tail', feet: 'a fish’s tail' }, aerial: { head: 'a fine pair of antlers', face: 'metal whiskers', chest: 'ribs on the outside', lap: 'a forked tail', feet: 'claws' }, arm: { head: 'an arm on the head', face: 'a trunk', chest: 'a third arm', beside: 'a third arm', lap: 'a tail with fingers', feet: 'a third leg' }, dentures: { head: 'a mouth on top', chest: 'a mouth in the chest', lap: 'a mouth in the lap', feet: 'teeth in the feet' }, eyes: { head: 'eyes on the roof', face: 'four eyes', chest: 'eyes in the chest', feet: 'eyes in the feet', lap: 'eyes in the lap' } }[f.it.id]?.[f.slot])).filter(Boolean))].slice(0, 4);
    const list = bits.length > 1 ? bits.slice(0, -1).join(', ') + ' and ' + bits.at(-1) : bits[0];
    s.push(P([`It had ${list}. We believe it was the only one, and that it was popular.`, `Note ${list}. Local people would have seen it at dusk and gone home a different way.`], 'm'));
  }
  if (claims.WARRIOR) { const f = f0('WARRIOR'); s.push(P([`In battle ${they} carried ${aka(f)}. The other side did not know what it was either.`, `${They} fought with ${aka(f)}, in ${their} own style, which was "a lot".`], 'w')); }
  if (claims.CONQUEROR) { const f = f0('CONQUEROR'); s.push(f.slot === 'slain' ? `${They} died in the act of defeating ${aka(f)}.` : P([`Beneath ${them} lies ${aka(f)}, thoroughly beaten.`, `${They} stood on ${aka(f)} until it stopped.`], 'c')); }
  if (claims.HOLY) { const f = f0('HOLY'); s.push(f.slot === 'face' ? P([`${They} spoke for the gods through ${aka(f)}, so nobody caught all of it.`, `${They} wore ${aka(f)} over the face, so only the gods could see ${them} yawn.`], 'h') : `${They} asked the gods questions using ${aka(f)}. The gods appear to have been out.`); }
  if (claims.DANCER) s.push(P([`${They} died mid-dance and the song may still be going.`, `The arms show that ${they} knew the one with the arms.`], 'd'));
  if (claims.FEAST) { const f = f0('FEAST'); s.push(f.it.id === 'tin' ? 'A last tin of pudding was found in the hand, unopened. There is a small bench here if you need it.' : `${They} went to the grave with ${aka(f)}, and it was not ${their} first.`); }
  if (claims.PAIR) { const f = f0('PAIR'); s.push(f.kind === 'pair' ? `Two ${ITEMS[f.what].pl} were found side by side, so somebody else was there. We hope they got home.` : `The buttons are from somebody else's coat. ${They} had company.`); }
  if (claims.RICH) s.push(`${They} owned ${num(f0('RICH').n)} things and kept them all in one heap, like the rich do.`);
  if (claims.LOVED) { const f = f0('LOVED'); s.push(P([`${They} loved ${aka(f)} above all else. It never wrote back.`, `${They} was buried hugging ${aka(f)}. It took two of us to get it off ${them}.`.replace('They was', 'They were')], 'l')); }
  if (claims.FEARED) { const f = f0('FEARED'); s.push(P([`The object in the corner is ${aka(f)}. Whatever it did, ${they} never forgave it.`, `${They} feared one thing only, and it is over there in the corner: ${aka(f)}.`], 'f')); }
  if (claims.KEEPER) { const f = f0('KEEPER'); s.push(`${They} kept ${aka(f)} as a companion, and walked it daily.`); }
  if (claims.FLYER) s.push(`${They} could fly, though not, as we now know, land.`);
  if (claims.BUSY) s.push(`${They} ${was} waiting for somebody to explain themselves.`);
  if (claims.URGENT) s.push(`${They} needed to be somewhere.`);
  if (claims.BENDY) s.push(`The splits were deliberate.`);
  if (claims.LAP && s.length < 4) s.push(`Regarding the ${ITEMS[f0('LAP').it.id].noun}, please do not ask the staff.`);
  if (!s.length) s.push(F.some((f) => f.kind === 'none') ? `${They} left nothing behind, and we have put it on display. Please don't lean on it.` : `Found near ${solid.length === 1 ? 'an object' : 'some objects'}, but not near enough. Visitors tend to walk past this one on the way to the café.`);
  const body = s.slice(0, 4);
  const stainRot = F.find((f) => f.kind === 'rot');
  if (body.length < 4 && stainRot) body.push(stainRot.slot === 'beside' || stainRot.slot === 'far' ? P(['There was also a stain.', 'There was a stain nearby. We put a rug over it.'], 's') : `There was also a stain ${stainRot.where}. It has been wiped.`);
  if (body.length < 3 && solid.length && !solid.some((i) => i.s.slot === 'hand') && !F.some((f) => f.label === 'Head, carried')) body.push(P(['Nothing was found in either hand, which we find suspicious.', 'Both hands were empty. We checked the sleeves.', `${They} ${hasv} nothing in ${their} hands and, we feel, something to hide.`], 'e'));

  // gift shop
  const star = (t && t.it) || solid[hash(seedAll) % (solid.length || 1)];
  const starId = star ? star.id : t && t.what;
  const gift = starId ? P([`Replica ${ITEMS[starId].pl} are available in the gift shop, in child sizes.`, `The gift shop sells ${an(ITEMS[starId].noun)} you can eat. Do not eat this one.`, `Please do not touch the ${ITEMS[starId].noun}. It knows.`, `Children under ten can dress up as ${an(ITEMS[starId].noun)} on Sundays.`, `Our café does ${an(ITEMS[starId].noun)} made of shortbread. It is the best thing in the museum.`, `If you find ${an(ITEMS[starId].noun)} in your garden, leave it alone and ring the museum.`, `Sponsored by the Friends of the ${ITEMS[starId].adj}.`], 'gift') : 'The gift shop has nothing for this one. Try the café.';

  const starN = starId ? ITEMS[starId].noun : 'one';
  const foe = f0('CONQUEROR')?.it ? ITEMS[f0('CONQUEROR').it.id].noun : 'one on the floor';
  const said = {
    GOD: 'Have converted. Bringing the family on Tuesday.', RULER: 'Better than the king we had.', WARRIOR: 'My daughter wants to be this now. Thanks a lot.', CONQUEROR: `I was on the ${foe}'s side.`,
    MONSTER: 'My grandad had one of those. He never made a fuss.', DANCER: 'Did the arms. Was asked to leave.', FEAST: 'Finally, somebody I can relate to.', HOLY: 'Prayed to it. Got a parking space.',
    LOVED: 'Sobbed. Bought a tea towel.', RICH: 'Must be nice.', FLYER: 'Tried it at home. Do not try it at home.', FEARED: "I'd have been scared of it too.", PAIR: 'Hope the other one is all right.',
  };
  const generic = [`I want ${an(starN)}. I don't know what it is. I want one.`, 'Smaller than I expected.', 'It looked at me.', 'Would have liked more bones.', 'Read every word. Tired now.', 'Mainly came for the café.'];
  const said1 = cset(claims).map((c) => said[c]).filter(Boolean);
  const comments = [said1.length ? P(said1, 'v') : 'Walked past it twice.', P(generic, 'v2')];

  const theme = claims.GOD || (claims.HOLY && !claims.RULER && !claims.MONSTER && !claims.WARRIOR) ? 'temple' : monsters.size ? 'swamp' : claims.WARRIOR ? 'battle' : claims.RULER ? 'throne' : claims.DANCER || claims.FEAST ? 'party' : claims.RICH ? 'treasure' : 'field';
  return { title, plaque: body.join(' '), gift, theme, comments };
}

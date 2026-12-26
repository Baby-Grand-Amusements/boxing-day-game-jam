import { R, D, wrap, clamp } from './planet.js';

const CORAL = 0xe8725c, MINT = 0x5fc2a0, GOLD = 0xf0b541;

// `keep` requests are promises that last all night. The rest finish when the thing is done.
export const NIGHTS = [
  // ------------------------------------------------------------------ 1. pull
  {
    title: 'The Soggy Margaret', time: 95, start: [70, 355], at: { hask: null },
    tip: 'The sea rises under you.\nBoats follow the high water.',
    letters: [{
      who: 'margaret', from: 'Captain Hask', look: 62,
      body: 'The Soggy Margaret is stuck out here with no wind, and my dinner is in the harbour.\n\nBoats follow you. Everyone knows that. Mind the sandbar at the harbour mouth: you will have to bring the water up over it.',
      sign: 'Capt. Hask', ps: 'You look thinner.',
      note: 'Hold the mouse and drag to move across the sky. The sea rises under you, and it rises more when you come closer.',
    }],
    build(w) {
      const boat = w.place('margaret', 62, { mode: 'float', draft: 5, half: 4.5 });
      return [{
        id: 'boat', who: 'margaret', name: 'Captain Hask', goal: 'Bring the boat into harbour', color: CORAL,
        actor: () => boat.a, dest: 26,
        prog: () => clamp((62 * D - boat.a) / (36 * D), 0, 1),
        text: () => (boat.bump > 0 ? 'Scraping. Needs deeper water!' : boat.a < 41 * D ? 'Over the bar. Keep going!' : Math.abs(boat.va) > 0.03 ? 'Under way' : 'Waiting for a pull'),
        tick(dt) { if (boat.a < 30.5 * D && boat.a > 20 * D) { boat.mode = 'float'; boat.pull = 0.15; w.play('horn'); w.say(boat, 'Dinner!'); return 'done'; } },
        win: { look: 24, body: 'Home, and the dinner still warm. Much obliged.\n\nFunny thing. A duck I know lives round the back of the world, and she says the sea came up there too, at the very same moment. Are there two of you?', sign: 'Capt. Hask' },
        lose: { look: () => boat.a / D, body: 'Slept on the boat. Ate the spare rope.\n\nFunny thing. A duck I know lives round the back of the world, and she says the sea went up there whenever it went up here. Are there two of you?', sign: 'Capt. Hask' },
      }];
    },
  },
  // ------------------------------------------------------------------ 2. drain
  {
    title: 'Eleven Years of Post', time: 90, start: [196, 345], at: { pim: null, ivy: 163 },
    tip: 'The sea drains away\na quarter-turn from you,\non both sides.',
    letters: [{
      who: 'pim', from: 'Pim', look: 183,
      body: 'I have eleven years of post for the hermit, and the path to his rock is under the sea.\n\nWhen you pull the water to one place, it has to come from another. Could you pull it from here?', sign: 'Pim, Post',
      note: 'Low water is always a quarter-turn away from you, on both sides. Go and stand somewhere else.',
    }, {
      who: 'ivy', from: 'Ivy', look: 160,
      body: 'I have built a castle on the beach. It has a king in it.\n\nDo not get it wet.', sign: 'Ivy (7)',
    }],
    build(w) {
      const pim = w.place('pim', 184.4, { mode: 'fixed' });
      const castle = w.place('castle', 157, { mode: 'fixed' });
      let cling = 0, soak = 0, begun = false;
      const path = { id: 'pim', who: 'pim', name: 'Pim, Post', goal: 'Dry the path to the hermit', color: CORAL,
        actor: () => pim.a, dest: 209,
        prog: () => clamp((pim.a / D - 184.4) / 23.4, 0, 1),
        text: () => (cling > 0 ? 'Clinging to a post!' : pim.walking ? 'Walking across...' : 'Waiting for low water'),
        tick(dt) {
          const wetHere = w.level(pim.a) > w.h(pim.a) + 1.5;
          const ahead = Math.max(w.level(pim.a + 2 * D) - w.h(pim.a + 2 * D), w.level(pim.a + 4 * D) - w.h(pim.a + 4 * D));
          if (wetHere) { if (cling <= 0) { w.say(pim, 'Excuse me!'); w.splash(pim.a, 8); } cling = 0.6; } else cling -= dt;
          pim.alt += ((cling > 0 ? clamp(w.level(pim.a) - w.h(pim.a) + 4, 0, 26) : 0) - pim.alt) * Math.min(1, dt * 8);
          pim.post = cling > 0;
          pim.walking = cling <= 0 && ahead < 0.5;
          if (pim.walking) { if (!begun) { begun = true; w.say(pim, 'Lovely. Off I go.'); } pim.a += 2.1 * D * dt; pim.hop += dt * 9; }
          if (pim.a > 207.8 * D) { pim.walking = false; pim.alt = 0; w.say(210, 'Go away.'); return 'done'; }
        },
        win: { look: 208, body: 'Delivered. Eleven years of it, mostly catalogues.\n\nHe said "leave me alone", and then he asked if I would be coming next week.', sign: 'Pim, Post' },
        lose: { look: () => pim.a / D, body: 'Eleven years and one day.\n\nI will try again when it is drier. One of the parcels has started to rattle, and I have decided not to think about it.', sign: 'Pim, Post' },
      };
      const cas = { id: 'castle', who: 'castle', name: 'Ivy (7)', goal: 'Keep the castle dry', color: GOLD, keep: true,
        actor: () => castle.a, prog: () => 1 - soak / 2,
        text: () => (soak > 1.1 ? 'The king is on the roof!' : soak > 0 ? 'The moat is winning' : 'Dry. The king is pleased'),
        tick(dt) {
          if (w.level(castle.a) > w.h(castle.a) + 0.5) { if (soak === 0) w.say(castle, 'Hey!'); soak += dt; }
          if (soak > 2) { w.reskin(castle, 'mush'); w.splash(castle.a, 14); w.say(163, 'THE KING!'); return 'lost'; }
        },
        win: { look: 158, body: 'The castle is still there.\n\nThe king says you can be in the army if you want.', sign: 'Ivy (7)' },
        lose: { look: 158, body: 'The castle is gone.\n\nThe king got out, but he is different now.', sign: 'Ivy (7)' },
      };
      return [path, cas];
    },
  },
  // ------------------------------------------------------------------ 3. shine
  {
    title: 'The Turtle Committee', time: 75, start: [230, 345], at: { ivy: 166, pim: null },
    tip: 'Baby turtles walk to the\nbrightest thing they see.\nCloser is brighter.',
    letters: [{
      who: 'turtle', from: 'The Turtle Committee', look: 163,
      body: 'The turtles hatch tonight. They walk to the brightest thing, and that is supposed to be you, over the sea.\n\nLast year it was the pub sign. We do not talk about last year.', sign: 'Ivy (7), all of the Committee',
      note: 'You light whatever is beneath you. Baby turtles follow your light, so lead them down either beach to the water.',
    }, {
      who: 'dolores', from: 'Dolores', look: 101,
      body: 'I am up at five to swim, and you come straight in at my bedroom window like a lost bus.\n\nNot tonight, please. I am eighty-one and I need my sleep.', sign: 'Dolores',
    }],
    build(w) {
      const waves = [[1, 162, 5], [8.5, 183, 5], [16, 161.5, 4], [22.5, 183.5, 4]];
      const all = [];
      waves.forEach(([t, deg, n], g) => { w.place('nest', deg, { mode: 'fixed' }); for (let i = 0; i < n; i++) all.push({ t: t + i * 0.55, deg: deg + (i - n / 2) * 0.5, g }); });
      let clock = 0, safe = 0, pub = 0, awake = 0;
      const total = all.length;
      const turt = { id: 'turtles', who: 'turtle', name: 'Turtle Committee', goal: 'Lead 11 turtles to the sea', color: MINT,
        actor: () => { const l = all.filter((q) => q.th && !q.over); return l.length ? l[0].th.a : (all.find((q) => !q.over) || { deg: 162 }).deg * D; },
        prog: () => safe / total,
        text: () => `${safe} in the sea, ${pub} in the pub`,
        score: () => safe,
        tick(dt) {
          clock += dt;
          for (const q of all) {
            if (q.over || clock < q.t) continue;
            if (!q.th) { q.th = w.place('turtle', q.deg, { mode: 'fixed', scale: 1.4 }); q.age = 0; q.sp = 2.1 + Math.random() * 0.7; w.play('pip'); }
            const t = q.th; q.age += dt;
            const depth = w.level(t.a) - w.h(t.a);
            if (depth > 2) {
              t.alt = depth; q.sea = (q.sea || 0) + dt; const s = t.a > 173 * D ? 1 : -1; t.a += s * 3 * D * dt; t.flip = s < 0;
              if (q.sea > 0.8) { q.over = true; safe++; w.play('plop'); w.fade(t); if (safe === 11) w.say(166, 'Quorum!'); }
              continue;
            }
            t.alt = 0; q.sea = 0;
            if (q.age < 1.1) continue;
            const bright = w.shine(t.a);
            let dir = bright > 0.42 ? Math.sign(wrap(w.phi - t.a)) : Math.sign(173.5 * D - t.a);
            if (bright > 0.42 && Math.abs(wrap(w.phi - t.a)) < 1.5 * D) dir = 0;
            t.a += dir * q.sp * D * dt; if (dir) { t.flip = dir < 0; t.hop += dt * 14; }
            if (Math.abs(t.a / D - 173.5) < 1.2) { q.over = true; pub++; w.fade(t); w.play('bad'); if (pub === 1) w.say(172, 'Evening, small sir.'); }
          }
          if (all.every((q) => q.over)) return safe >= 11 ? 'done' : 'lost';
        },
        dawn: () => (safe >= 11 ? 'done' : 'lost'),
        win: { look: 158, body: () => `${safe} turtles are in the sea. I counted them, and they waved.${pub ? `\n\n${pub} went to the pub. They are being very mature about it.` : '\n\nNone went to the pub. The Committee has voted to keep you.'}`, sign: 'Ivy (7), Committee' },
        lose: { who: 'dabb', from: 'Mr Dabb, The Low Ebb', look: 173, body: () => `There are ${pub || 'several'} turtles in my pub.\n\nThey have started a quiz team. They are winning. Please advise.`, sign: 'Dabb, Landlord' },
      };
      const dol = { id: 'dolores', who: 'dolores', name: 'Dolores', goal: 'Stay out of her window', color: GOLD, keep: true,
        actor: () => 101 * D, prog: () => 1 - awake / 4,
        text: () => (awake > 2.6 ? 'Reaching for her slippers' : awake > 0.3 ? 'Muttering' : 'Fast asleep'),
        tick(dt) { if (w.lit(101 * D)) { if (awake === 0) w.say(101, 'Mmf. Bus.'); awake += dt; } if (awake > 4) { w.say(101, 'RIGHT.'); return 'lost'; } },
        win: { look: 101, body: 'Slept like a stone. Swam at five. Cold as sin and twice as nice.', sign: 'Dolores' },
        lose: { look: 101, body: 'I have now seen my own ceiling in more detail than anyone should.\n\nSwam at three instead. Saw a whale. So thank you, I suppose.', sign: 'Dolores' },
      };
      return [turt, dol];
    },
  },
  // ------------------------------------------------------------------ 4. the other bulge
  {
    title: "Gerald's Evening", time: 95, start: [20, 355], at: { gerald: null },
    tip: 'The sea also rises on the\nfar side of the world,\nexactly opposite you.',
    letters: [{
      who: 'gerald', from: 'Gerald', look: 91,
      body: 'This is delicate. I have a date tonight. She is rowing over.\n\nIf you shine on me, I change. I do not mean emotionally.', sign: 'Gerald', ps: 'She is a dog groomer, so it could go either way.',
    }, {
      who: 'rowboat', from: 'Odile', look: 48,
      body: 'I am rowing to the little island and the sea is not helping. Could you pull me over?\n\nHe was very firm that I should not bring a torch.', sign: 'Odile',
      note: 'You raise the sea in two places: under you, and on the exact far side of the world. You can pull a boat without being there.',
    }],
    build(w) {
      const boat = w.place('rowboat', 48, { mode: 'float', draft: 4, half: 4 });
      const ger = w.place('gerald', 88.5, { mode: 'fixed' });
      let fur = 0, turned = false, landed = false;
      const g = { id: 'gerald', who: 'gerald', name: 'Gerald', goal: 'No moonlight on Gerald', color: MINT, keep: true,
        actor: () => ger.a, prog: () => 1 - fur / 3,
        text: () => (fur > 2 ? 'Buttons straining' : fur > 0.2 ? 'Itchy' : landed ? 'Being charming' : 'Straightening his tie'),
        tick(dt) {
          if (w.lit(ger.a)) { if (fur < 0.1) w.say(ger.gone ? boat : ger, 'Oh no.'); fur += dt; ger.shake = 1; } else { fur = Math.max(0, fur - dt * 0.25); ger.shake = 0; }
          if (fur > 3 && !turned) { turned = true; ger.shake = 0; w.reskin(ger, 'wolf'); w.play('howl'); if (!ger.gone) w.say(ger, 'Awoo. Sorry.'); w.puff(ger.a); return 'lost'; }
        },
        win: { look: 90, body: () => (landed ? 'She stayed until four. We talked about dogs. I was very careful.\n\nI think I am going to tell her.' : 'She never made it across. I ate both dinners.\n\nI was not hairy at any point, so there is that.'), sign: 'Gerald' },
        lose: { who: 'wolf', look: 90, body: () => (landed ? 'Well, she knows.\n\nShe said "finally, a challenge" and went to get the good brush. Second date on Thursday. I have never been so fluffy.' : 'I changed. I ate the starter. And the main. And some of the table.\n\nI have written to her and said I had a cold.'), sign: 'Gerald' },
      };
      let stage = 0, wait = 0, lady = null;
      const o = { id: 'odile', who: 'odile', name: 'Odile', goal: "Reach Gerald's jetty", color: CORAL,
        actor: () => boat.a, dest: 81,
        prog: () => { const u = clamp((boat.a / D - 48) / 29, 0, 1); return stage === 0 ? u / 3 : stage === 1 ? 1 / 3 : stage === 2 ? 1 / 3 + (1 - u) / 3 : 2 / 3 + u / 3; },
        text: () => (stage === 1 ? '"Fancy a row?" says Gerald' : stage === 2 ? 'Out to look at the stars' : stage === 3 ? 'Home. It is getting chilly' : boat.a / D > 66 ? 'She can see his tie' : 'Rowing in circles'),
        tick(dt) {
          if (stage === 0 && boat.a > 76.5 * D) {
            landed = true; boat.pull = 0; boat.va = 0; w.reskin(boat, 'rowboat_e'); lady = w.place('odile', 85.4, { mode: 'fixed' }); w.play('good'); w.say(lady, turned ? 'Oh! Good boy.' : 'Hello, you.');
            if (turned) return 'done';
            stage = 1; o.dest = null; o.goal = 'Let them talk';
          } else if (stage === 1) {
            wait += dt; if (wait > 2.4 && !o.asked) { o.asked = true; w.say(ger, 'Fancy a row?'); }
            if (turned) return 'done';
            if (wait > 4.6) { stage = 2; o.goal = 'Take them out to the flag'; o.dest = 50; ger.gone = lady.gone = true; w.reskin(boat, 'rowboat_2'); boat.pull = 0.75; }
          } else if (stage >= 2) {
            if (boat.a > 79 * D) { boat.a = 79 * D; boat.va = Math.min(0, boat.va); }
            if (!turned) ger.a = boat.a; else if (!o.wolf) { o.wolf = true; w.reskin(boat, 'rowboat_wolf'); w.say(boat, 'Awoo. Sorry.'); }
            if (turned) ger.a = boat.a;
            if (stage === 2 && boat.a < 53 * D) { stage = 3; o.goal = 'And back to the jetty'; o.dest = 81; w.play('good'); w.say(boat, turned ? 'Who is a good boy?' : 'So many stars.'); }
            if (stage === 3 && boat.a > 76.5 * D) { boat.pull = 0; w.reskin(boat, 'rowboat_e'); ger.gone = lady.gone = false; ger.a = 88.5 * D; w.say(lady, turned ? 'Such a coat!' : 'Same time Thursday?'); return 'done'; }
          }
        },
        win: { look: 86, body: () => (turned ? 'Lovely evening. He is shy, and enormous. I have booked him in for a wash and trim.' : 'Lovely man. Kind eyes. Smells strongly of biscuits, which in my line of work is a compliment.\n\nThank you for the lift.'), sign: 'Odile' },
        lose: { who: 'odile', look: () => boat.a / D, body: () => (landed ? 'We went out to see the stars and could not get back in. We were out there until dawn.\n\nI am not complaining. I am only letting you know.' : 'I rowed for six hours and went backwards.\n\nHe held up a lantern and we shouted to each other about our childhoods. It was actually rather good.'), sign: 'Odile' },
      };
      return [o, g];
    },
  },
  // ------------------------------------------------------------------ 5. lift
  {
    title: 'Brenda', time: 110, start: [150, 355], at: { ambrose: 209 }, cow: false,
    tip: 'Come right down close and\nloose things float up to you.\nMove gently. Back off to drop.',
    letters: [{
      who: 'nell', from: 'Nell Grout', look: 304,
      body: 'My cow Brenda is on the hermit\'s roof again. Neither of us wants to discuss how.\n\nCome down as low as you can and she will float up to you. Then carry her home, please. Gently. She has just eaten.', sign: 'Nell Grout, Farmer',
      note: 'Drag right down to the planet and loose things rise. Pull away again to set them down. If you drop a cow in the sea, she can swim, and the tide will move her.',
    }, {
      who: 'sheep', from: 'The sheep', look: 308,
      body: 'Dear Moon. Grass is down here.\n\nKeep us down here.', sign: 'the sheep (four)',
    }],
    build(w) {
      w.put(w.duck, 125, 'float'); const cow = w.cow; w.put(cow, 214.5, 'ground'); cow.alt = 19; cow.roof = true;
      let home = 0;
      const onFarm = (a) => { const d = ((a / D) % 360 + 360) % 360; return d > 286.5 && d < 319; };
      const c = { id: 'cow', who: 'cow', name: 'Nell Grout', goal: 'Carry Brenda to the farm', color: CORAL,
        actor: () => cow.a, dest: 293,
        prog: () => clamp((((cow.a / D) % 360 + 360) % 360 - 214.5) / 73, 0, 1),
        text: () => (cow.mode === 'air' ? (cow.held ? 'Airborne' : 'Coming down!') : cow.mode === 'float' ? 'Swimming, and cross' : cow.roof ? 'On the roof' : 'Standing about'),
        tick(dt) { if (cow.mode === 'ground' && !cow.roof && onFarm(cow.a)) home += dt; else home = 0; if (home > 0.8) { w.say(cow, 'Moo.'); w.play('moo'); return 'done'; } },
        win: { look: () => cow.a / D, body: 'Brenda is home.\n\nShe keeps looking up. She was never an ambitious cow, and now I am worried.', sign: 'Nell Grout' },
        lose: { look: () => cow.a / D, body: () => `Brenda is not home. ${cow.roof ? 'She is still on his roof. He has started calling her Susan.' : cow.mode === 'float' ? 'She is at sea.' : 'I can see her from here.'}\n\nShe sent a postcard, which is how I know she is angry.`, sign: 'Nell Grout' },
      };
      const s = { id: 'sheep', who: 'sheep', name: 'The sheep', goal: 'Leave 3 sheep on the farm', color: GOLD, keep: true,
        actor: () => 310 * D, prog: () => w.sheep.filter((q) => q.mode === 'ground' && onFarm(q.a)).length / 4,
        text: () => { const n = w.sheep.filter((q) => onFarm(q.a)).length; const up = w.sheep.filter((q) => q.mode === 'air').length; return up ? `${up} in the sky!` : `${n} of 4 on the farm`; },
        tick() {},
        dawn: () => (w.sheep.filter((q) => onFarm(q.a)).length >= 3 ? 'done' : 'lost'),
        win: { look: 308, body: 'Grass good.\n\nStayed.', sign: 'the sheep' },
        lose: { look: 308, body: 'Dear Moon. We have seen it from above now.\n\nWe cannot go back to just eating it.', sign: 'the sheep' },
      };
      return [c, s];
    },
  },
  // ------------------------------------------------------------------ 6. slosh
  {
    title: 'One Good Wave', time: 80, start: [150, 355], at: { dolores: null, prewitt: 354 },
    tip: 'Water keeps moving after you\nleave. Push it in time, round\nand round, and it grows.',
    letters: [{
      who: 'surfer', from: 'Dolores', look: 60,
      body: 'I am eighty-one, and I have never once had a proper wave.\n\nGo round and round the world as fast as you dare. I will be the one shouting.', sign: 'Dolores',
      note: 'Swing right round the planet, again and again. The sea remembers. Keep going and the waves stack up, higher if you stay near.',
    }, {
      who: 'prewitt', from: 'M. Prewitt', look: 353,
      body: 'Tonight is the Village Crockery Fair. Forty plates, on low tables, by the sea.\n\nI am told somebody has asked you for a wave. I am sure I need say no more.', sign: 'M. Prewitt, Parish Clerk',
    }],
    build(w) {
      const surf = w.place('surfer', 60, { mode: 'float', draft: 2, pull: 0, half: 3 });
      w.place('tables', 3, { mode: 'fixed' });
      const hist = []; let best = 0, now = 0, plates = 40, acc = 0, tier = 0, home = 0, fuss = 0;
      const names = ['Flat', 'Ankle', 'Knee', 'Waist', 'Shoulder', 'Overhead', 'OH MY'];
      const NEED = 68, BIG = 56, RIDE = 5; let ride = 0;
      const d = { id: 'wave', who: 'surfer', name: 'Dolores', goal: 'Keep her on a big wave', color: CORAL,
        actor: () => surf.a, prog: () => ride / RIDE,
        text: () => (now >= BIG ? 'Overhead! Keep it going!' : `${names[Math.min(4, Math.floor((now / BIG) * 5))]} high. Wants overhead`),
        tick(dt) {
          home += dt; hist.push([home, w.level(surf.a)]); while (hist[0][0] < home - 1.5) hist.shift();
          let lo = 99, hi = -99; for (const [, v] of hist) { if (v < lo) lo = v; if (v > hi) hi = v; }
          now = home < 1 ? 0 : hi - lo; best = Math.max(best, now); if (now >= BIG) ride += dt;
          const t = Math.floor((best / NEED) * 6); if (t > tier) { tier = t; if (t >= 2 && t < 6) { w.say(surf, ['', '', 'Wheee!', 'More!', 'Bigger!', 'YES!'][t]); w.play('whoop'); } }
          surf.a += (60 * D - surf.a) * dt * 0.8;
          if (ride >= RIDE) { w.play('whoop'); w.say(surf, '&%$# !!!'); w.splash(surf.a, 30); return 'done'; }
        },
        win: { look: 60, body: 'I was taller than the church.\n\nI shouted a word I learned in 1962. I have decided to go ahead and be eighty-two.', sign: 'Dolores' },
        lose: { look: 60, body: 'Bit flat. I sat on the board and had my sandwich.\n\nI have waited eighty-one years, so I can wait a bit more. Not loads.', sign: 'Dolores' },
      };
      const p = { id: 'plates', who: 'prewitt', name: 'M. Prewitt', goal: 'Save at least 10 plates', color: GOLD, keep: true,
        actor: () => 3 * D, prog: () => plates / 40, text: () => `${plates} of 40 plates`, score: () => plates,
        tick(dt) {
          const deep = w.level(3 * D) - w.h(3 * D);
          if (deep > 0 && plates > 0) { acc += dt * (3 + deep * 0.28); while (acc > 1 && plates > 0) { acc--; plates--; if (plates % 2) w.play('crash'); w.shard(3 * D); } if (plates <= 32 && fuss < 1) { fuss = 1; w.say(354, 'The gravy boats!'); } if (plates <= 18 && fuss < 2) { fuss = 2; w.say(354, 'Not the good set!'); } }
          if (plates < 10) { w.say(354, 'Well.'); return 'lost'; }
        },
        win: { look: 356, body: () => (plates === 40 ? 'Forty plates. Forty! Nothing whatsoever occurred. I have never been so happy.' : `${plates} plates survive, of forty.\n\nI consider this our best Fair to date.`), sign: 'M. Prewitt, Parish Clerk' },
        lose: { look: 356, body: 'There is no longer a Crockery Fair. There is a mosaic.\n\nIt is actually rather good. I am furious.', sign: 'M. Prewitt, Parish Clerk' },
      };
      return [d, p];
    },
  },
  // ------------------------------------------------------------------ 7. all of it
  {
    title: 'The Drowned Bell', time: 110, start: [20, 355], at: { ambrose: 219 },
    tip: 'Closest means lowest low water\nand highest high water.\nBell first. Then the whale.',
    letters: [{
      who: 'ambrose', from: 'Brother Ambrose', look: 214,
      body: 'There is a whale in the lagoon behind the farm, and she is crying. I came here for the quiet.\n\nShe will not move until she hears the old bell. The old bell is at the bottom of the sea.', sign: 'Ambrose, Hermit',
      note: 'The bell needs the lowest water you can make. The whale needs the highest. Nobody has said you may not simply pick her up.',
    }],
    build(w) {
      const bell = w.place('bell', 245, { mode: 'fixed' });
      const whale = w.place('whale', 276, { mode: 'float', draft: 9, half: 7, pull: 0.06, loose: false, heavy: true, float: 6 });
      let air = 0, rung = false, tolls = 0, tt = 0, cry = 2;
      const b = { id: 'bell', who: 'bell', name: 'The old bell', goal: 'Uncover it, and hold', color: GOLD,
        actor: () => bell.a, prog: () => air / 2.5,
        text: () => (air > 0 ? 'Out of the water. Hold it there!' : w.level(bell.a) < -12 ? 'Nearly showing...' : 'Under the sea'),
        tick(dt) {
          if (w.level(bell.a) < w.h(bell.a) + 1.5) air += dt; else air = Math.max(0, air - dt * 0.6);
          if (air > 2.5) { rung = true; whale.pull = 0.8; whale.loose = true; w.play('bell'); w.ring(bell); w.say(219, 'Oh.'); return 'done'; }
        },
        win: { look: 219, body: 'I had forgotten the sound of it.\n\nI went outside to listen. There were other people outside, listening. We nodded.', sign: 'Ambrose' },
        lose: { look: 219, body: 'No bell. I rang a saucepan, as an experiment.\n\nThe whale stopped crying and looked at me. It was not a good look.', sign: 'Ambrose' },
      };
      const deg = () => ((whale.a / D) % 360 + 360) % 360;
      const f = { id: 'whale', who: 'whale', name: 'The whale', goal: 'Get her over the bar to sea', color: CORAL,
        actor: () => whale.a, dest: 256,
        prog: () => (rung ? clamp((276 - deg()) / 18, 0, 1) : 0),
        text: () => (!rung ? 'Will not move. Needs the bell' : whale.mode === 'air' ? (deg() < 260 ? 'Over the sea. Set her down!' : 'Flying. Whales do not fly') : whale.bump > 0 ? 'Stuck. Needs more water!' : 'Listening. Ready to go'),
        tick(dt) {
          if (rung && tolls < 2) { tt += dt; if (tt > 1.9) { tt = 0; tolls++; w.play('bell'); w.ring(bell); if (tolls === 1) { w.say(whale, 'ooooOOOO?'); w.play('whale'); } } }
          cry -= dt; if (cry < 0) { cry = rung ? 7 : 9; w.spout(whale); if (Math.random() < 0.7) w.play('whale'); }
          if (rung && whale.mode === 'float' && deg() < 260 && deg() > 222) { w.play('whale'); w.say(whale, 'OOOOOOOH'); w.spout(whale); whale.loose = false; whale.pull = 0.1; w.place('whale', 237, { mode: 'float', draft: 5, pull: 0.1, scale: 1.25, float: 6 }).spoutAt = 1; w.place('whale', 229, { mode: 'float', draft: 5, pull: 0.1, scale: 0.7, float: 6 }); return 'done'; }
        },
        win: { who: 'ambrose', from: 'Brother Ambrose', look: 245, body: 'She went out over the bar, and there were two others waiting for her.\n\nIt is very quiet now. I am not enjoying it as much as I expected. I may come down to the pub.', sign: 'Ambrose' },
        lose: { who: 'ambrose', from: 'Brother Ambrose', look: 276, body: 'She is still here. I have been reading to her. She does not care for poetry, but she likes the catalogues.\n\nNell is digging a channel. The whale will be out by Friday. I find I have mixed feelings.', sign: 'Ambrose' },
      };
      return [b, f];
    },
  },
];

// ------------------------------------------------------------------ 8. nobody wants anything
export const LAST_NIGHT = {
  title: 'No Letters', start: [150, 350], tip: 'Nobody needs anything tonight.\nGo and see them.',
  people: (won) => [
    { deg: 14, key: 'hask', line: won('boat') ? 'Evening. Wind or no wind, eh?' : 'Evening. I bought an engine.' },
    { deg: 353, key: 'prewitt', line: won('plates') ? 'I saved you a plate.' : 'I made you a mosaic.' },
    { deg: 90, key: won('gerald') ? 'gerald' : 'wolf', pal: 'odile', line: won('gerald') ? 'I told her. She knew.' : 'Shine all you like. She has a brush.' },
    { deg: 101, key: 'dolores', line: won('wave') ? 'Same again next year?' : 'Left the curtains open for you.' },
    { deg: 158, key: 'ivy', line: won('castle') ? 'The king is waving. Wave back.' : 'New castle. New king. Watch it.' },
    { deg: 183, key: 'pim', line: 'Post for you. It is just a card.' },
    { deg: 214, key: 'ambrose', line: won('whale') ? 'Do not make a fuss. Hello.' : 'She got out. She says hello.' },
    { deg: 301, key: 'nell', line: won('cow') ? 'Brenda wanted to say goodnight.' : 'Brenda forgives you. Mostly.' },
  ],
};

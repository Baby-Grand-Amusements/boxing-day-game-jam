import { PROPS } from './props.js';
import { REELS, tally } from './take.js';

const WHAT = { horse: 'the horse', door: 'the door', glass: 'the glass', knuckles: 'the villain', neck: 'the villain’s neck', punch: 'the fist fight', fall: 'the falling villain', knife: 'the knife', blizzard: 'the blizzard', snow: 'the snow', goose: 'the goose', avalanche: 'the avalanche', ice: 'the ice', wings: 'the goose', thunder: 'the storm', soup: 'the soup', monster: 'the monster', car: 'the motor car', faller: 'the Professor', landing: 'the splash', duck: 'the duck', bread: 'the bread', slurp: 'the finale', roar: 'the roar', reply: 'the orphan’s reply', burp: 'the last word' };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// Things people actually do, answered properly.
const PAIR = {
  'horse+duck': ['HORSE SQUEAKS; NOBODY IN PICTURE MENTIONS IT', 'The horse squeaks from start to finish. By the second reel I had begun to feel that other horses do not squeak enough.'],
  'horse+celery': ['HORSE MADE OF CELERY “THE PERFORMANCE OF THE YEAR”', 'With every step the horse sounds as if it is breaking a leg. It has four. I counted nineteen.'],
  'horse+cabbage': ['HEAVIEST HORSE IN PICTURES', 'The horse lands like a dropped wardrobe. I feared for the rider, and then for the ground.'],
  'horse+ruler': ['SPRING-LOADED HORSE DELIGHTS CHILDREN', 'The hero’s horse goes boing. My nephew has asked for one.'],
  'horse+door': ['HORSE IN NEED OF OIL', 'Somebody should look at that horse’s hinges.'],
  'punch+duck': ['MEN SQUEAK WHEN STRUCK', 'The two men squeak when hit. It has changed how I feel about boxing.'],
  'punch+coconuts': ['HERO’S HEAD CONFIRMED HOLLOW', 'Each punch lands with the clean knock of an empty head. The casting is perfect.'],
  'punch+celery': ['FIGHT SCENE UPSETS DOCTOR IN ROW D', 'Every blow sounds like a compound fracture, or lunch.'],
  'punch+ruler': ['VILLAIN FOUND TO BE RUBBER', 'The fight goes boing. Neither man seems to know why, which is what I call acting.'],
  'door+duck': ['SALOON DOOR SQUEAKS, LITERALLY', 'I have waited years for an honest squeaky door.'],
  'glass+celery': ['BARMAN CRUSHES GLASS WITH BARE HANDS', 'The gentlest man in the picture polishes a glass until it screams.'],
  'glass+door': ['BARMAN HAUNTED', 'The barman’s glass creaks like a coffin. He looks worried, and so he should.'],
  'knuckles+duck': ['VILLAIN’S KNUCKLES SQUEAK', 'He cracks his knuckles and they squeak. I have never been less afraid of a man in a top hat, or liked one more.'],
  'neck+duck': ['VILLAIN HAS DUCK FOR NECK', 'When the villain cracks his neck, it squeaks. The row behind me had to be taken outside.'],
  'knife+duck': ['KNIFE THROWN, DUCK HEARD', 'Two knives are thrown at the hero and both of them squeak. The tension is indescribable, so I will not describe it.'],
  'snow+celery': ['ORPHAN WALKS ON BONES', 'What is she walking on? The picture never says. I did not sleep.'],
  'snow+horn': ['SNOW HONKS', 'The orphan honks with every step, and the goose follows her. Finally, a picture with logic.'],
  'snow+door': ['CREAKING ORPHAN WINS HEARTS', 'She creaks when she walks. She is nine.'],
  'snow+gloves': ['ORPHAN SOFT OF FOOT', 'The snow has never sounded so much like someone patting a cushion.'],
  'goose+door': ['GOOSE CREAKS OPEN', 'The goose opens its beak and a door comes out.'],
  'goose+celery': ['GOOSE SNAPS', 'The goose says SNAP, and the uncle has never seemed safer by comparison.'],
  'door+horn': ['UNCLE LIVES BEHIND HONKING DOOR', 'Uncle’s front door honks when opened. It explains his temper.'],
  'wings+horn': ['GOOSE POWERED BY MOTOR', 'The goose takes off like a delivery van. Nobody was harmed.'],
  'wings+celery': ['GOOSE BREAKS SELF, FLIES ANYWAY', 'With each beat of its wings something snaps, and up it goes. I wept.'],
  'wings+cornstarch': ['CRUNCHY GOOSE', 'I have never heard a goose crunch in flight. I would like to again.'],
  'blizzard+horn': ['BLIZZARD STUCK IN TRAFFIC', 'The storm honks. We have all known weather like it.'],
  'ice+horn': ['LAKE OBJECTS', 'The ice, about to crack, honks first. Good manners in a lake.'],
  'monster+duck': ['MONSTER SQUEAKS AS IT WALKS', 'The city is destroyed by something that squeaks. I should like to be destroyed by it too.'],
  'monster+cabbage': ['VEGETABLES HEARD IN VEGETABLE SOUP', 'The monster thuds like greengrocery, which, to be fair, it is.'],
  'faller+duck': ['PROFESSOR FALLS, SQUEAKS', 'He drops forty floors to the sound of a bath toy. We should all go so well.'],
  'faller+sheet': ['PROFESSOR FALLS LIKE THUNDER', 'He is a thin man but he falls like a kitchen.'],
  'thunder+duck': ['STORM SQUEAKS OVER CITY', 'Lightning, and then a squeak. It is far worse than thunder. You wait for it.'],
  'thunder+straw': ['SKY BUBBLES', 'The thunder has been replaced by somebody finishing a milkshake.'],
  'soup+duck': ['SOUP CONTAINS DUCK', 'I believe the soup had duck in it.'],
};
const GEN = [
  (g, p) => [`${WHAT[g].replace('the ', '').toUpperCase()} “MADE OF ${p.name}”`, `${cap(WHAT[g])} is unmistakably ${p.made}, and is the best thing in it.`],
  (g, p) => [`${WHAT[g].replace('the ', '').toUpperCase()} ${p.verb.toUpperCase()}; AUDIENCE THRILLED`, `At last a picture with the nerve to say that ${WHAT[g]} ${p.verb}.`],
  (g, p) => [`${p.name} STEALS PICTURE`, `When ${WHAT[g]} came on I heard ${p.made}. My wife heard ${p.made} too. We have been married thirty years and it was good to agree.`],
];
const ROAR = { sheet: 'It opens its mouth and a whole sky falls out. Two men left and one of them was me.', straw: 'The monster rears up over the city and gargles. I have never wanted so much to know what happened next.', plunger: 'It throws back its head and goes splorp. I believed every vegetable.', cabbage: 'The monster opens its terrible mouth and there is one thump, like a dropped cabbage. Then nothing. Art.', whistle: 'The beast throws back its head and lets out a slide whistle. A child cheered. I was the child.', duck: 'Forty feet of soup opens its jaws and squeaks. It is the finest moment in the history of pictures.' };
const TRUE = {
  western: ['EVERYTHING SOUNDS LIKE WHAT IT IS', 'So lifelike that a gentleman in row F tried to feed the horse.', 'I ducked at the knives. I ducked again on the way home.'],
  snow: ['AUDIENCE LEAVES WITH COLD FEET', 'So real that the management was asked to shut a door that was in the picture.', 'I could hear the snow. I have paid a good deal to get away from snow.'],
  soup: ['CITY REFUSES SOUP', 'You can hear every noodle. I shall be having toast.', 'The squelching is so truthful that my wife moved to another row. She does not squelch.'],
};
const QUIET = ['PICTURE SHOWN WITH MOST OF IT MISSING', 'A daring return to silence. I could hear the man next to me chewing, and he was very good.', 'I kept waiting for a sound, and now I hear them everywhere.'];
const MIXED = { western: ['The horse gets a round of applause, and takes one.', 'The door, to my mind, was a real door.'], snow: ['The uncle was hissed so loudly that he heard it in the picture.', 'The goose is a natural.'], soup: ['The Professor has more grit in the soup than out of it.', 'I came for the monster and stayed for the bread.'] };

export function review(tk) {
  const reel = REELS.find(r => r.id === tk.reel), n = tally(tk), total = tk.res.length, pairs = {}; let seed = tk.ev.length + total;
  tk.res.forEach((r, i) => { if (r.s === 'bold') { const k = `${reel.cues[i].g}+${r.p}`; pairs[k] = (pairs[k] || 0) + 1; } });
  const best = Object.keys(pairs).sort((a, b) => (pairs[b] + (PAIR[b] ? 1.5 : 0)) - (pairs[a] + (PAIR[a] ? 1.5 : 0))); const say = (k) => { const [g, p] = k.split('+'); return PAIR[k] || GEN[seed++ % 3](g, PROPS[p]); };
  let head, q = []; const roarI = reel.cues.findIndex(c => c.g === 'roar'), roar = roarI >= 0 && tk.res[roarI].p, replyI = reel.cues.findIndex(c => c.g === 'reply'), reply = replyI >= 0 && tk.res[replyI].p;
  if (n.silent > total * .6) { head = QUIET[0]; q = QUIET.slice(1); }
  else if (roar) { head = `MONSTER’S ROAR IS ${PROPS[roar].made.toUpperCase()}`; q.push(ROAR[roar]); if (best[0]) q.push(say(best[0])[1]); q.push(...(best.length ? MIXED.soup : TRUE.soup.slice(1))); }
  else if (best.length) { const [h, a] = say(best[0]); head = h; q.push(a); if (best[1]) q.push(say(best[1])[1]); q.push(...MIXED[reel.id]); }
  else { head = TRUE[reel.id][0]; q = TRUE[reel.id].slice(1); }
  if (reply && n.silent <= total * .6) q.splice(1, 0, reply === 'horn' ? 'When the orphan honked back at the goose, there was not a dry eye in the house.' : `Asked by a goose for her opinion, the orphan ${PROPS[reply].verb}. I have thought about little else.`);
  if (roarI >= 0 && !roar && n.silent <= total * .6) q.unshift('The monster opens its mouth and says nothing at all. I have been married to that monster.');
  if (tk.extra > 22) q.splice(1, 0, 'There are also a great many noises that belong to nothing on the screen. I took them to be the weather.');
  const by = ['The Evening Thimble', 'Picture & Pantry', 'The Harbour Clarion'];
  return { head, quotes: [...new Set(q)].slice(0, 3).map((s, i) => ({ s, by: by[(i + reel.no) % 3] })), n, total, ida: ida(tk, reel, n, best[0], roar) };
}
function ida(tk, reel, n, best, roar) {
  const w = best && PROPS[best.split('+')[1]], g = best && WHAT[best.split('+')[0]]; if (n.silent > tk.res.length * .6) return 'I looked for your letters all night and there were hardly any. Were you tired?';
  if (reel.id === 'western') return best ? `The man beside me started shaking, so I looked up, and there it was: ${w.word}! On ${g}! I had to hold on to my hat.` : 'Your CLOPs ran along under the horse like little ducklings. You have paint on your cuff again.';
  if (reel.id === 'snow') return best ? `You painted ${w.word} on ${g} and I laughed so hard the man in front turned round. I suppose it was loud.` : 'When the door went SLAM the letters shook. How did you get the letters to shake?';
  return roar ? `The monster said ${PROPS[roar].word}! I wrote it on my programme. Come home, it’s late. Soup’s on. Sorry.` : 'It opened its mouth and there were no letters. I thought you’d fallen asleep. Come home, it’s late.';
}
// What she makes of a knock on the table.
export const GUESS = { coconuts: '“That’s the horse.”', celery: '“Somebody’s bones.”', cabbage: '“Oh! A punch.”', door: '“The uncle’s door. Horrible man.”', ruler: '“The knives!”', duck: '“The barman, with his glass.”', cornstarch: '“Snow. She’s walking.”', wind: '“That’s the mountain.”', gloves: '“The goose. She’s up!”', horn: '“The goose, talking.”', sheet: '“Weather.”', straw: '“That’s the soup.”', plunger: '“The soup, walking about.”', whistle: '“The Professor, coming down.”' };

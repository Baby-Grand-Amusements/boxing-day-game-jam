import { RULES } from './items.js';
import { save, knows } from './store.js';
import { label, panel, button, F } from './view.js';
import { sfx, toggleMute, isMuted } from './audio.js';

export function corner(scene, x, y, { notes = true, home = true } = {}) {
  const mk = (w, str, cb) => { const b = button(scene, x + w / 2, y, w, 32, str, cb, { size: 15, fill: 0xfbf3df, color: '#2d1b20' }); x += w + 8; return b; };
  const out = [];
  if (home) out.push(mk(96, 'Graveyard', () => { sfx('click'); go(scene, 'Title'); }));
  if (notes) out.push(mk(66, 'Notes', () => openNotes(scene)));
  const s = mk(92, isMuted() ? 'Sound: off' : 'Sound: on', () => { toggleMute(); sfx('click'); paint(); });
  const paint = () => s.text.setText(isMuted() ? 'Sound: off' : 'Sound: on');
  scene.input.keyboard.on('keydown-M', () => { toggleMute(); paint(); });
  if (notes) scene.input.keyboard.on('keydown-N', () => openNotes(scene));
  out.push(s); return out;
}

export function go(scene, key, data) {
  if (scene.leaving) return; scene.leaving = true;
  scene.cameras.main.fadeOut(200, 45, 27, 32);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}

export function openNotes(scene) {
  if (scene.notes) { scene.notes.destroy(); scene.notes = null; return; }
  sfx('paper');
  const c = scene.add.container(0, 0).setDepth(5000); scene.notes = c;
  const shade = scene.add.rectangle(640, 400, 1280, 800, 0x2d1b20, 0.6).setInteractive(); c.add(shade);
  c.add(panel(scene, 200, 70, 880, 660, 0xfbf3df));
  c.add(label(scene, 640, 122, 'How archaeologists think', 36, { font: F.head, ox: 0.5, oy: 0.5 }));
  c.add(label(scene, 640, 162, save.rules.length ? `You've worked out ${save.rules.length} of ${RULES.length}. The rest turn up when you dig.` : 'Nothing yet. Bury somebody and see what they make of it.', 19, { ox: 0.5, oy: 0.5, color: '#6d4433' }));
  RULES.forEach(([k, t], i) => {
    const x = i < 8 ? 240 : 660, y = 204 + (i % 8) * 59, on = knows(k);
    const g = scene.add.graphics(); g.fillStyle(on ? 0xf2b33d : 0xeadfc6, 1); g.fillCircle(x + 14, y + 16, 13); g.lineStyle(2.5, 0x2d1b20, on ? 1 : 0.3); g.strokeCircle(x + 14, y + 16, 13); c.add(g);
    c.add(label(scene, x + 14, y + 16, on ? '!' : '?', 18, { font: F.head, ox: 0.5, oy: 0.5, color: on ? '#2d1b20' : '#a8977c' }));
    c.add(label(scene, x + 38, y + 3, on ? t : 'Not worked out yet', 19, { wrap: 330, color: on ? '#2d1b20' : '#a8977c', gap: -2 }));
  });
  c.add(label(scene, 640, 702, 'Click anywhere to close', 17, { ox: 0.5, oy: 0.5, color: '#6d4433' }));
  shade.on('pointerdown', (p, x, y, e) => { e.stopPropagation(); sfx('paper'); c.destroy(); scene.notes = null; });
}

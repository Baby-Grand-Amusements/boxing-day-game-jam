import Phaser from 'phaser';
import '@fontsource/caprasimo/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-500-italic.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import { makeArt } from './art.js';
import { initAudio } from './audio.js';
import { SCALE } from './view.js';
import { Title } from './title.js';
import { Bury } from './bury.js';
import { Dig } from './dig.js';
import { Museum } from './museum.js';

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() { makeArt(this); initAudio(this.game); this.scene.start('Title'); }
}
await Promise.allSettled(['20px Caprasimo', '500 20px "Alegreya Sans"', 'italic 500 20px "Alegreya Sans"', '700 20px "Alegreya Sans"', '800 20px "Alegreya Sans"'].map((f) => document.fonts.load(f)));
const game = new Phaser.Game({
  type: Phaser.AUTO, width: 1280 * SCALE, height: 800 * SCALE, parent: 'game', backgroundColor: '#2d1b20', banner: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, render: { antialias: true }, scene: [Boot, Title, Bury, Dig, Museum],
});
document.getElementById('loading')?.remove();

if (import.meta.env.DEV || location.hash === '#debug') {
  // pushes the engine's clock along by hand, for tabs the browser has put to sleep
  let t = performance.now();
  window.__gm = { game, tick(ms = 1000) { const P = Phaser.Tweens.TweenManager.prototype, was = P.getDelta; P.getDelta = () => 16.67; for (let q = 0; q < ms; q += 16.67) game.step((t += 16.67), 16.67); P.getDelta = was; }, scene: (k) => game.scene.getScene(k), go: (k, d) => { game.scene.getScenes(true).forEach((s) => s.scene.stop()); game.scene.start(k, d); } };
}

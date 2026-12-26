import '@fontsource/limelight/latin.css';
import '@fontsource/special-elite/latin.css';
import '@fontsource/caveat-brush/latin.css';
import '@fontsource/old-standard-tt/latin-400.css';
import '@fontsource/old-standard-tt/latin-700.css';
import Phaser from 'phaser';
import { ctx } from './audio.js';
import { Boot, Title } from './scenes/title.js';
import { Studio } from './scenes/studio.js';
import { Screening } from './scenes/screening.js';
import { Review } from './scenes/review.js';
import { Home, Credits } from './scenes/home.js';

const S = Math.min(2, Math.max(1, Math.ceil(window.devicePixelRatio || 1)));
const start = () => {
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: 1280 * S, height: 720 * S, backgroundColor: '#17110e',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    audio: { noAudio: true }, // the game has its own instruments; see audio.js
    disableContextMenu: true, scene: [Boot, Title, Studio, Screening, Review, Home, Credits],
  });
  // Changing tabs pauses the audio clock, and the film runs on the audio clock.
  document.addEventListener('visibilitychange', () => { if (window.__cfh?.keepRunning) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  if (import.meta.env.DEV || location.hash === '#debug') window.__cfh = { game, ctx, keepRunning: true, step(ms = 16.67, n = 1) { for (let i = 0; i < n; i++) { this.vt = (this.vt || performance.now()) + ms; game.step(this.vt, ms); } }, scene: () => game.scene.getScenes(true)[0] };
  if (import.meta.env.DEV) import('./dev.js');
};
Promise.race([document.fonts.ready.then(() => Promise.all(['Limelight', 'Special Elite', 'Caveat Brush', '"Old Standard TT"', 'bold 12px "Old Standard TT"'].map(f => document.fonts.load(f.includes('px') ? f : `12px ${f}`)))), new Promise(r => setTimeout(r, 2500))]).then(start);

import '@fontsource/averia-serif-libre/latin-400.css';
import '@fontsource/averia-serif-libre/latin-700.css';
import '@fontsource/averia-serif-libre/latin-400-italic.css';
import Phaser from 'phaser';
import { World } from './world.js';
import { Ui } from './ui.js';

const dpr = () => Math.min(2, window.devicePixelRatio || 1);
const size = () => [Math.max(320, Math.round(window.innerWidth * dpr())), Math.max(200, Math.round(window.innerHeight * dpr()))];

async function boot() {
  try {
    await Promise.all(['400 20px', '700 20px', 'italic 400 20px'].map((f) => document.fonts.load(`${f} "Averia Serif Libre"`)));
  } catch { /* the fallback serif will do */ }
  const [w, h] = size();
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent: 'game',
    backgroundColor: '#0d1533',
    scale: { mode: Phaser.Scale.NONE, width: w, height: h, zoom: 1 / dpr() },
    render: { antialias: true, mipmapFilter: 'LINEAR_MIPMAP_LINEAR', powerPreference: 'high-performance' },
    input: { activePointers: 2 },
    banner: false,
    scene: [World, Ui],
  });
  // Follow the window, and also zoom or a move to another screen, which send no resize event.
  let last = `${w},${h},${dpr()}`;
  const fit = () => {
    const [nw, nh] = size(), now = `${nw},${nh},${dpr()}`;
    if (now === last && Math.abs(game.scale.displayScale.x - dpr()) < 0.01) return;
    last = now;
    game.scale.setZoom(1 / dpr());
    game.scale.resize(nw, nh);
    game.scale.refresh();
  };
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  game.events.on('prestep', fit);
  if (new URLSearchParams(location.search).has('debug')) (await import('./debug.js')).debug(game);
}
boot();

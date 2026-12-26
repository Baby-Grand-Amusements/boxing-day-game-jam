// Only loaded with ?debug. Background tabs get no animation frames, so these run the game by hand.
export function debug(game) {
  const G = window;
  G.__game = game;
  const start = () => game.scene.getScene('world');
  G.run = (sec, each) => {
    let t = game.loop.time || performance.now();
    for (let i = 0; i < sec * 60; i++) { t += 1000 / 60; if (each) each(i / 60); game.step(t, 1000 / 60); }
    game.loop.time = t; G.W = start(); G.U = game.scene.getScene('ui');
  };
  G.go = (deg, r = 352) => {
    const W = G.W, TAU = Math.PI * 2, d = ((((deg * Math.PI) / 180 - W.phi + Math.PI) % TAU) + TAU) % TAU - Math.PI;
    W.drag = { last: 0, target: W.phi + d, r }; W.touched = true;
  };
  G.spin = (sec, w, r = 365) => { const W = G.W; W.drag = { last: 0, target: W.phi, r }; G.run(sec, () => { W.drag.target += w / 60; }); };
  G.st = () => G.W.reqs.map((r) => `${r.id}:${r.state} ${r.text()} ${r.prog().toFixed(2)}`).concat(`t${G.W.clock.toFixed(1)} A${G.W.A.toFixed(0)} phi${(((G.W.phi * 180) / Math.PI) % 360).toFixed(0)}`).join(' | ');
  G.skip = () => { let n = 0; while (G.W.phase === 'letters' && n++ < 9) G.U.advance(); };
  G.night = (i) => { if (!G.W) G.run(0.2); G.W.startNight(i); G.run(1.5); G.skip(); G.run(0.5); };
  G.log = (n, dt = 1) => { const o = []; for (let i = 0; i < n; i++) { G.run(dt); o.push(G.st()); } return o; };
  G.deg = (t) => +((t.a * 180) / Math.PI).toFixed(1);
}

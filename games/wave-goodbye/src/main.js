import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Vector3, Matrix } from '@babylonjs/core/Maths/math.vector.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { CreateLineSystem } from '@babylonjs/core/Meshes/Builders/linesBuilder.js';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem.js';
import '@babylonjs/core/Shaders/particles.vertex.js';
import '@babylonjs/core/Shaders/particles.fragment.js';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { wave, moveWave, seat, heightAt, ridgeZ, prof, env, clamp, ss, W, LOW, SHORE } from './wave.js';
import { makeOcean, palette, v3 } from './ocean.js';
import { initProps, make, mats, WARM } from './props.js';
import { makeShore, groundAt } from './shore.js';
import { CAST, TALK, LAST, TALKERS, VOICES, PLACES } from './cast.js';

const canvas = document.getElementById('c');
const engine = new Engine(canvas, true, { powerPreference: 'high-performance', stencil: false });
let scaling = 1 / Math.min(window.devicePixelRatio || 1, 1.5); engine.setHardwareScalingLevel(scaling);
const scene = new Scene(engine); scene.clearColor = new Color4(.03, .06, .14, 1); scene.fogMode = 3; scene.skipPointerMovePicking = true;
const cam = new FreeCamera('cam', new Vector3(0, 12, -26), scene); cam.fov = .9; cam.minZ = .5; cam.maxZ = 2600;
const hemi = new HemisphericLight('h', new Vector3(0, 1, -.35), scene); const sun = new DirectionalLight('s', new Vector3(.4, -.8, .55), scene);
initProps(scene);
const ocean = makeOcean(scene); const shore = makeShore(scene);
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- rain and spray
const rain = CreateLineSystem('rain', { lines: Array.from({ length: 260 }, () => { const x = Math.random() * 60 - 30, y = Math.random() * 30, z = Math.random() * 46; return [new Vector3(x, y, z), new Vector3(x - .35, y + 1.5, z + .2)]; }) }, scene);
rain.color = new Color3(.7, .82, .92); rain.applyFog = false; rain.alwaysSelectAsActiveMesh = true; const rain2 = rain.clone('rain2');
const dropTex = new DynamicTexture('d', { width: 32, height: 32 }, scene, false); { const c = dropTex.getContext(); c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 12, 0, 7); c.fill(); dropTex.update(); dropTex.hasAlpha = true; }
const spray = new ParticleSystem('spray', 900, scene); spray.particleTexture = dropTex; spray.emitter = Vector3.Zero(); spray.blendMode = ParticleSystem.BLENDMODE_STANDARD;
spray.minSize = .12; spray.maxSize = .42; spray.minLifeTime = .5; spray.maxLifeTime = 1.3; spray.gravity = new Vector3(0, -16, 0); spray.minEmitPower = 1; spray.maxEmitPower = 1; spray.updateSpeed = 1 / 60; spray.manualEmitCount = 0; spray.disposeOnStop = false;
spray.color1 = new Color4(.95, 1, 1, .95); spray.color2 = new Color4(.65, .95, .92, .9); spray.colorDead = new Color4(.8, 1, 1, 0);
let src = null; // where the next batch comes from
const sprayQ = [];
spray.startPositionFunction = (_, p) => {
  src = sprayQ.length ? sprayQ[0] : null; if (src && --src.n <= 0) sprayQ.shift();
  if (src && src.x != null) { p.set(src.x + (Math.random() - .5) * src.w, src.y + Math.random() * .6, src.z + (Math.random() - .5) * 2); return; }
  const u = (Math.random() * 2 - 1) * W * 1.35, s = seat(u, 1.4); p.set(s.x, s.y, s.z);
};
spray.startDirectionFunction = (_, d) => { if (src?.fire) { const a = Math.random() * 6.283, y = Math.random() * 2 - 1, r = Math.sqrt(1 - y * y), k = src.f * (.8 + Math.random() * .25); d.set(Math.cos(a) * r * k, y * k, Math.sin(a) * r * k); return; } const f = src ? src.f : 3; d.set((Math.random() - .5) * f * 1.3 + wave.vx * .5, f * (.45 + Math.random() * .8), wave.vz * (src && src.x != null ? .35 : .95) + Math.random() * f * .5); };
spray.start();
const FIRE = [['#ffd27a', '#ff8a5c'], ['#ff9fb8', '#ffffff'], ['#8ff5e0', '#ffe9a0'], ['#ffb04d', '#ff5c7a']];
function sparks(on, i = 0) { // the same particles do for fireworks
  spray.gravity.y = on ? -5 : -16; spray.minSize = on ? .5 : .12; spray.maxSize = on ? 1.1 : .42; spray.minLifeTime = on ? 1.1 : .5; spray.maxLifeTime = on ? 2.1 : 1.3;
  const [a, b] = on ? FIRE[i % 4] : ['#f2ffff', '#a6f2eb']; spray.color1 = Color4.FromHexString(a + 'ff'); spray.color2 = Color4.FromHexString(b + 'ff'); spray.colorDead = Color4.FromHexString(b + '00');
}
function splash(x, z, n, f, w = 4) { sprayQ.push({ x, y: heightAt(x, z) + .3, z, n, f, w }); }

// ---- state
const V = (m, n, a) => m.setVector3(n, v3(a));
let mode = 'title', held = false, steer = 0, keySteer = 0, usingKeys = false, pointer = 0, paused = false;
let ents = [], crew = [], log, plan = [], flags = {}, clock = 0, shake = 0, flash = 0, hint = 0, taught = {}, landing = null, chatGap = 4, resume = null, played = new Set(), wobT = 0, tiredT = 0, busyT = 0;
let look = new Vector3(0, 3, 20), camPos = new Vector3(0, 5, 30), pal = palette(0), palP = 0, companions = null, tutorial = 0;
const store = { get() { try { return JSON.parse(localStorage.getItem('wave-goodbye') || '{}'); } catch { return {}; } }, set(v) { try { localStorage.setItem('wave-goodbye', JSON.stringify(v)); } catch { /* private window */ } } };
const TOTAL = Object.values(CAST).reduce((n, c) => n + Object.keys(c.end).filter(k => k !== 'home').length + (c.ducked ? 1 : 0), 0) + 2;
const prog = () => clamp(wave.z / SHORE, 0, 1);
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- talking: one line at a time, important things first
let cur = null, queue = [], curPrio = 0;
function speak(lines, prio, opt = {}) {
  if (!lines?.length) return false;
  if (cur && prio < curPrio) return false;
  if (cur && prio === curPrio && !opt.cut) { if (queue.length > 2) return false; queue.push(...lines); return true; }
  if (cur && curPrio === 1 && prio > 1) resume = { lines: cur.t < cur.len * .5 ? [...queue] : [cur.line, ...queue], need: chat?.need || [], flag: chat?.flag };
  queue = [...lines]; curPrio = prio; nextLine(); return true;
}
let chat = null;
function nextLine() {
  const l = queue.shift();
  if (!l) { cur = null; ui.caption(); ui.bubble(null); if (curPrio === 1 && chat) { if (chat.flag) doFlag(chat.flag); chat = null; } curPrio = 0; chatGap = rnd(2.2, 4.2); return; }
  const [who, text] = l, v = VOICES[who]; cur = { line: l, who, t: clamp(1.35 + text.length * .053, 2, 6.4) }; cur.len = cur.t;
  ui.caption(v?.name, v?.col, text); if (v) { audio.sfx && audio.voice(who); const c = crew.find(c => c.id === v.on); if (c) c.hop = 1; }
}
function doFlag(f) {
  flags[f] = true;
  if (f === 'eaten') { const c = crew.find(c => c.id === 'cake'); if (c) { c.mesh.dispose(); c.mesh = make.cake(true); c.hop = 1; } }
  if (f === 'married') { audio.sfx('bell'); const c = crew.find(c => c.id === 'cake'); if (c) c.hop = 1; }
}
const aboard = id => crew.some(c => c.id === id);
function chatter(dt) {
  if (cur) { cur.t -= dt; if (cur.t <= 0) nextLine(); return; }
  if (mode !== 'cross' || tutorial < 9) return; chatGap -= dt; if (chatGap > 0) return;
  if (resume) { const r = resume; resume = null; if (r.lines.length && r.need.every(aboard)) { chat = r; speak(r.lines, 1); return; } }
  const p = prog();
  if (p > .905) { if (!flags.last) { const t = TALKERS.filter(k => aboard(VOICES[k].on)); if (t.length > 1) { flags.last = true; const a = t[0], b = t.find(k => VOICES[k].on !== VOICES[a].on) || t[1]; chat = null; speak(LAST.map(([s, x]) => [s === 'a' ? a : b, x]), 1); } } return; }
  const ok = TALK.filter(t => !played.has(t) && t.need.every(aboard) && (!t.after || flags[t.after]) && (!t.home || p > .4));
  if (!ok.length) { chatGap = 3; return; }
  const score = t => t.need.length * 1.1 + Math.random() * 2 + (t.home ? p * 3.2 : 0) + (t.after ? 2 : 0) + (t.flag ? 1 : 0) + (t === TALK[0] ? 6 : 0); ok.sort((a, b) => score(b) - score(a));
  played.add(ok[0]); chat = ok[0]; speak(ok[0].lines, 1);
}
const tell = (text, key) => { if (key) { if (taught[key]) return false; taught[key] = 1; } return speak([[null, text]], 4); };

// ---- the crossing, laid out fresh each time
function layout() {
  const P = shuffle(['piano', 'cat', 'cake', 'bottle', 'sleeper', 'mine']), B = shuffle(['maureen', 'ingrid', 'vicar']);
  return [
    [390, 'wind'], [560, 'pick', 'howard', 0], [700, 'rocks'], [800, 'pick', P[0], 1], [960, 'boat', B[0]], [1120, 'wind'],
    [1270, 'pick', P[1], -1], [1345, 'pick', P[2], 1], [1490, 'gulls'], [1620, 'rocks'], [1750, 'boat', B[1]], [1900, 'wind'], [2050, 'pick', P[3], 1], [2190, 'reef'],
    [2390, 'whale'], [2560, 'wind'], [2700, 'boat', B[2]], [2850, 'pick', P[4], -1], [2930, 'pick', P[5], 1], [3080, 'reef'], [3130, 'rocks'], [3280, 'wind'], [3440, 'rocks'], [3600, 'wind'],
  ].map(([z, kind, id, side]) => ({ z, kind, id, side }));
}
const side0 = Math.random() < .5 ? 1 : -1;
function spawn(s) {
  const px = clamp(wave.x + wave.vx * 1.5, -42, 42); const e = { kind: s.kind, id: s.id, z: s.z, done: false, t: rnd(0, 9), roll: 0, dy: 0, yaw: rnd(-.25, .25) };
  const sideX = (d) => { const x = px + (s.side || (Math.random() < .5 ? 1 : -1)) * side0 * d; return Math.abs(x) > 46 ? px - (x - px) : x; };
  if (s.kind === 'pick') { e.x = sideX(rnd(11, 21)); if (s.id === 'howard') e.x = px + 8; e.mesh = make[s.id](); }
  else if (s.kind === 'boat') { e.x = px + rnd(-5, 5); e.mesh = make[{ maureen: 'fishing', ingrid: 'rowboat', vicar: 'party' }[s.id]](); e.yaw = s.id === 'vicar' ? .7 : rnd(.8, 1.3) * (Math.random() < .5 ? 1 : -1); }
  else if (s.kind === 'gulls') { e.x = px + rnd(-6, 6); e.mesh = make.gulls(); }
  else if (s.kind === 'wind') { e.x = clamp(px + rnd(-14, 14), -34, 34); e.len = 52; }
  else if (s.kind === 'reef') { e.x = px + rnd(-6, 6); e.r = 24; }
  else if (s.kind === 'whale') { e.x = clamp(px + rnd(-9, 9), -30, 30); e.r = 9; e.mesh = make.whale(.62); e.yaw = 1.15; e.mum = make.whale(1.25); e.mx = e.x + (e.x > 0 ? -24 : 24); }
  else if (s.kind === 'rocks') { const x = px + rnd(-4, 4); [[0, 0], [rnd(27, 36) * (Math.random() < .5 ? 1 : -1), rnd(-10, 14)]].forEach(([dx, dz]) => ents.push({ kind: 'rock', x: x + dx, z: s.z + dz, mesh: make.rock(1 + Math.floor(Math.random() * 5), 1.2), t: 0, roll: 0, dy: 0, yaw: rnd(0, 6) })); return; }
  ents.push(e);
}

function reset() {
  sparks(false);
  ents.forEach(e => { e.mesh?.dispose(); e.mum?.dispose(); }); crew.forEach(c => c.mesh.dispose()); companions?.forEach(m => m.mesh.dispose()); extras.forEach(m => m.dispose());
  ents = []; crew = []; companions = null; extras = []; flags = {}; taught = {}; played = new Set(); resume = null; chat = null; queue = []; cur = null; curPrio = 0; ui.caption(); ui.bubble(null);
  log = { fell: [], ducked: [], tipped: [], whale: null, missed: [] }; plan = layout(); landing = null; tutorial = 0; tiredT = 0; chatGap = 4;
  Object.assign(wave, { x: 0, z: 0, h: 3, vh: 0, vx: 0, vz: 13, tan: 0, strength: 82, load: 0, gust: 0, reef: 0, ax: 0 }); audio.state.quiet = false;
}
let extras = [];
function begin() {
  audio.start(); audio.sfx('thunder'); flash = 1; reset(); mode = 'cross'; held = false; ui.show('#title', false); ui.show('#card', false); ui.show('#paused', false); ui.show('#hud'); ui.show('#tools'); ui.show('#next', false); ui.show('#hold', false); ui.white(0, .4); paused = false; canvas.focus();
}

// ---- passengers
function board(id, x, y, z, mesh) {
  const c = { id, mesh, u: clamp(x - wave.x, -W + 1, W - 1), v: 0, vu: 0, hop: 1, from: { x, y, z }, t: 0, r: CAST[id].r * 1.12, ph: rnd(0, 6), grip: rnd(8, 11.5) }; crew.push(c); wave.load += CAST[id].kg;
  audio.sfx('board'); splash(x, z, 40, 7); speak(CAST[id].board, 3, { cut: true });
}
function drop(c) {
  crew.splice(crew.indexOf(c), 1); wave.load -= CAST[c.id].kg; log.fell.push(c.id); audio.sfx('lose'); const p = c.mesh.position; splash(p.x, p.z, 30, 6);
  ents.push({ kind: 'adrift', id: c.id, x: p.x, z: p.z, mesh: c.mesh, done: true, t: 0, roll: 0, dy: 3, yaw: c.mesh.rotation.y });
  if (chat && chat.need.includes(c.id)) { chat = null; queue = []; } speak(CAST[c.id].fall, 3, { cut: true });
}
function moveCrew(dt) {
  const slick = .45 + .09 * wave.h; wobT -= dt;
  for (const c of crew) {
    let a = -wave.ax * slick * .62 - c.u * .5 - c.vu * 1.5;
    for (const o of crew) if (o !== c) { const d = c.u - o.u, m = c.r + o.r; if (Math.abs(d) < m) a += (d >= 0 ? 1 : -1) * Math.min(2.2, m - Math.abs(d)) * 11 * Math.min(1, .25 + c.t * .6); }
    c.vu += a * dt; c.u += c.vu * dt;
    // too low for too long and the back of the wave lets go of them
    c.v += wave.h < 1.9 ? -(1.9 - wave.h) * .85 * dt : Math.min(3.2 * dt, -c.v);
    c.t += dt; c.hop = Math.max(0, c.hop - dt * 1.6);
    const edge = Math.abs(c.u) / W;
    if (wobT <= 0 && c.t > 2 && ((edge > .78 && c.vu * c.u > 0) || c.v < -5)) { wobT = 6; const w = CAST[c.id].wobble; if (c.v < -5 && tell('They’re sliding off the back. Stand up for a moment and they’ll climb on again.', 'slide')) continue; if (w) { if (c.id === 'piano') audio.voice('slide'); speak([[CAST[c.id].wobbleBy || c.id, w[Math.floor(Math.random() * w.length)]]], 2); } }
    const s = seat(c.u, c.v), k = ss(0, .55, c.t), f = c.from; const g = (seat(c.u, c.v + .7).y - seat(c.u, c.v - .7).y) / 1.4, gx = (seat(c.u + .7, c.v).y - seat(c.u - .7, c.v).y) / 1.4;
    c.mesh.position.set(f.x + (s.x - f.x) * k, f.y + (s.y - f.y) * k + Math.sin(k * Math.PI) * 2.6 + Math.abs(Math.sin(c.hop * 6.3)) * c.hop * .8 + .1, f.z + (s.z - f.z) * k + (1 - k) * wave.vz * c.t * .5);
    c.mesh.rotation.set(-Math.atan(g) * .7 + .05 * Math.sin(clock * 2 + c.ph), .12 * Math.sin(clock * .9 + c.ph) + c.u * -.02, Math.atan(gx) * .8 + clamp(-c.vu * .035, -.4, .4) + .04 * Math.sin(clock * 2.6 + c.ph));
    if (c.mesh._arm) c.mesh._arm.rotation.z = edge > .75 ? .5 + .5 * Math.sin(clock * 14) : 2.7;
  }
  for (const c of [...crew]) if (Math.abs(c.u) > W + .5 || c.v < -c.grip) drop(c);
}
function jolt(f) { for (const c of crew) c.vu += (c.u >= 0 ? 1 : -1) * rnd(.4, 1) * f; shake = Math.max(shake, .5); }

// ---- what's out there
function updateEnts(dt) {
  wave.gust = 0; wave.reef = 0; const reefs = [], winds = [];
  while (tutorial >= 5 && plan.length && plan[0].z < wave.z + 330) spawn(plan.shift());
  for (const e of [...ents]) {
    e.t += dt; const dz = e.z - wave.z, u = e.x - wave.x; const q = e.z - ridgeZ(clamp(u, -30, 30));
    if (e.kind === 'wind') {
      winds.push(e.x, e.z, 13, e.len); if (dz < 170 && dz > 0) tell('That pale streak is wind. Stand up tall in it and it fills you.', 'wind');
      const inn = clamp(1.25 - Math.abs(u) / 14, 0, 1) * (Math.abs(dz) < e.len ? 1 : 0); wave.gust = Math.max(wave.gust, inn); if (inn > .3 && !e.hit) { e.hit = true; audio.sfx('wind'); }
      if (dz < -110) ents.splice(ents.indexOf(e), 1); continue;
    }
    if (e.kind === 'reef') {
      reefs.push(e.x, e.z, e.r, 1); if (dz < 150 && dz > 20) tell('Pale water is shallow. Lie low over it, or it’ll trip you.', 'reef');
      if (Math.hypot(u, dz * .8) < e.r) { wave.reef = 1; if (wave.h > 2.6) { shake = Math.max(shake, .3); e.s = (e.s || 0) - dt; if (e.s <= 0) { e.s = .4; audio.sfx('shallow'); jolt(1.6); splash(wave.x + rnd(-9, 9), wave.z + 2, 14, 5); } } }
      if (dz < -70) ents.splice(ents.indexOf(e), 1); continue;
    }
    // boats and the like drift into your path while they're still far off
    if (dz > 185 && ['boat', 'gulls', 'whale'].includes(e.kind)) { const m = clamp(wave.x - e.x, -9, 9) * dt * .9; e.x += m; if (e.mum) e.mx += m; }
    // floating
    const y = heightAt(e.x, e.z), sx = (heightAt(e.x + 1, e.z) - heightAt(e.x - 1, e.z)) / 2, sz = (heightAt(e.x, e.z + 1) - heightAt(e.x, e.z - 1)) / 2;
    if (e.kind === 'rock') { e.mesh.position.set(e.x, -.4, e.z); e.mesh.rotation.y = e.yaw; }
    else {
      e.dy = Math.max(0, e.dy - dt * 6); if (e.tip) e.roll += (e.tip * 2.9 - e.roll) * Math.min(1, dt * 2.4);
      const deep = e.kind === 'boat' ? (e.tip ? -.6 * Math.min(1, e.t) : -.5) : .05; const c = Math.cos(e.yaw), s = Math.sin(e.yaw);
      e.mesh.position.set(e.x, y + e.dy + deep + (e.kind === 'whale' ? -.1 : 0), e.z);
      e.mesh.rotation.set(-(sz * c + sx * s) * .7 + .05 * Math.sin(e.t * 1.5), e.yaw, (sx * c - sz * s) * .7 + e.roll + .05 * Math.sin(e.t * 1.9));
    }
    if (e.mum) { e.mum.position.set(e.mx, -1 + .5 * Math.sin(e.t * .9) + heightAt(e.mx, e.z + 4), e.z + 4 + Math.sin(e.t * .3) * 3); e.mum.rotation.set(.08 * Math.sin(e.t * .9), e.mx > e.x ? -1.2 : 1.2, 0); reefs.push(e.x, e.z, e.r, 0); }
    if (!e.done && dz < 105 && dz > 8 && Math.abs(u) < 34 && !e.near) {
      e.near = true;
      if (e.kind === 'pick') { speak(CAST[e.id].near, 2); if (e.id === 'howard') queue.push([null, 'Steer into him, and be standing up when you get there.']); }
      if (e.kind === 'boat') { if (e.id === 'vicar') audio.sfx('party'); if (!tell('People, having a nice time. Lie low and you’ll slip right underneath.', 'boat') && e.id === 'vicar') speak([[null, 'A wedding, dancing. They haven’t seen you.']], 3); }
      if (e.kind === 'gulls') speak([[null, 'Nine gulls, asleep. Tall waves wake gulls.']], 3);
      if (e.kind === 'whale') { audio.sfx('calf'); speak([[null, 'A small whale, stuck on a sandbar. Hit it as tall as you can.']], 4); }
    }
    if (e.kind === 'rock' && !e.done && dz < 100 && dz > 20 && Math.abs(u) < 16) tell('Rocks. Steer round them. Gently, with people on.', crew.length ? 'rock' : 'rock0');
    // the crest arrives
    if (!e.done && q < .4) {
      e.done = true; const reach = Math.abs(u), h = wave.h;
      if (e.kind === 'pick') {
        if (reach < W + 1.5 && h >= CAST[e.id].min) { ents.splice(ents.indexOf(e), 1); const p = e.mesh.position; board(e.id, p.x, p.y, p.z, e.mesh); continue; }
        log.missed.push(e.id); if (reach < 32) speak(CAST[e.id].miss, 2); if (reach < W + 1.5 && h < CAST[e.id].min) tell('Too low to lift that. Heavy things need a taller wave.', 'lift');
      } else if (e.kind === 'boat' && reach < W + 3) {
        if (h > 3) {
          e.tip = u > 0 ? -1 : 1; e.t = 0; audio.sfx('tip'); splash(e.x, e.z, 90, 10, 8); wave.strength = Math.max(4, wave.strength - 8); shake = .7; log.tipped.push(e.id);
          const m = make[e.id](); m.position.copyFrom(e.mesh.position); board(e.id, e.x, e.mesh.position.y + 1, e.z, m); if (e.id === 'maureen') speak([['maureen', 'I was having my TEA.']], 3);
        } else {
          log.ducked.push(e.id); audio.sfx('duck'); wave.strength = Math.min(100, wave.strength + 6);
          speak([[e.id, { maureen: 'Evening, wave.', ingrid: 'Day two hundred and twelve. Overtaken. Politely.', vicar: 'Ooh! Did anybody else feel that? Lovely.' }[e.id]]], 3); cur && (cur.ent = e);
        }
      } else if (e.kind === 'gulls' && reach < W + 3) {
        if (h > 2.8) { audio.sfx('gulls'); e.mesh.dispose(); ents.splice(ents.indexOf(e), 1); for (let i = 0; i < 8; i++) { const m = make.gull(); ents.push({ kind: 'fly', x: e.x + rnd(-4, 4), z: e.z, y: 4, mesh: m, t: rnd(0, 3), done: true, vx: rnd(-9, 9), vz: rnd(14, 26), vy: rnd(5, 9) }); } board('gull', e.x, h + 2, e.z, make.gull()); continue; }
        audio.sfx('duck'); speak([['gull', '(asleep, and very slightly higher for a moment)']], 3); cur && (cur.ent = e); log.gulls = 'low';
      } else if (e.kind === 'whale') {
        if (reach < W + 1 && h > 4.4) {
          log.whale = 'freed'; audio.sfx('whale'); splash(e.x, e.z, 100, 11, 9); wave.strength = Math.min(100, wave.strength + 30); shake = .6;
          companions = [{ mesh: e.mesh, s: 1, d: 17, t: 0 }, { mesh: e.mum, s: -1, d: 21, t: .8 }]; ents.splice(ents.indexOf(e), 1);
          speak([['calf', '(a small, proud noise)'], ['whale', '(a very large thank you)'], [null, 'They swim beside you for a while, and you feel stronger.']], 3); continue;
        }
        log.whale = 'stuck'; speak([['calf', reach < W + 1 ? '(a small sigh. Nearly.)' : '(a small sigh)']], 3);
      } else if (e.kind === 'rock' && reach < 9.5) {
        audio.sfx('rock'); splash(e.x, e.z, 80, 11, 5); wave.strength = Math.max(2, wave.strength - 5 - wave.h); for (const c of crew) { const d = c.u - u; if (Math.abs(d) < 8) c.vu += (d >= 0 ? 1 : -1) * (8 - Math.abs(d)) * 1.15; } shake = .9; wave.vh -= 4;
      }
    }
    if (dz < -75) { e.mesh.dispose(); e.mum?.dispose(); ents.splice(ents.indexOf(e), 1); }
  }
  for (const e of ents) if (e.kind === 'fly') { e.x += e.vx * dt; e.z += e.vz * dt; e.y += e.vy * dt; e.mesh.position.set(e.x, e.y + Math.sin(e.t * 9) * .5, e.z); e.mesh.rotation.set(-.2, Math.PI + Math.atan2(e.vx, e.vz), Math.sin(e.t * 9) * .3); if (e.y > 70) { e.mesh.dispose(); ents.splice(ents.indexOf(e), 1); } }
  if (companions) for (const c of [...companions]) { c.t += dt; const x = wave.x + c.s * (c.d + Math.sin(c.t * .6) * 2), z = wave.z - 1 + ss(0, 3, c.t) * 7 - ss(13, 17, c.t) * 60, a = c.t * 1.7; const y = Math.sin(a) * 2.1 - .6 - ss(13, 16, c.t) * 6; c.mesh.position.set(x, y + heightAt(x, z) * .3, z); c.mesh.rotation.set(-Math.cos(a) * .5, 0, c.s * .1); if (y > 0 && y < .35 && Math.cos(a) < 0) splash(x, z, 3, 6, 5); if (c.t > 17) { c.mesh.dispose(); companions = companions.filter(o => o !== c); if (!companions.length) companions = null; } }
  while (reefs.length < 16) reefs.push(0); while (winds.length < 12) winds.push(0); ocean.mat.setArray4('uReef', reefs.slice(0, 16)); ocean.mat.setArray4('uWind', winds.slice(0, 12));
}

// ---- first minute
function teach(dt) {
  if (tutorial >= 9) return; busyT += dt;
  const go = (n, text) => { tutorial = n; busyT = 0; if (text) { curPrio = 0; cur = null; queue = []; speak([[null, text]], 5); } };
  if (tutorial === 0 && busyT > 1.2) go(1, 'You’re a wave. That big glowing one. Good evening.');
  else if (tutorial === 1 && busyT > 3.4) go(2, 'Steer with the mouse, or with A and D.');
  else if (tutorial === 2) { if (cur) cur.t = 1; if (busyT > 1.6 && Math.abs(wave.vx) > 5 || busyT > 9) go(3, 'Hold the mouse button, or Space, to stand up tall.'); }
  else if (tutorial === 3) { if (cur) cur.t = 1; if (wave.h > 5.6 && busyT > 1 || busyT > 10) go(4, 'Now let go, and lie low.'); }
  else if (tutorial === 4) { if (cur) cur.t = 1; if (wave.h < 2 || busyT > 7) { let z = wave.z + 250; plan.forEach(p => { p.z = Math.max(p.z, z); z = p.z + (p.kind === 'pick' && p.side < 0 ? 75 : 95); }); go(5, 'Tall is fast and lifts things up, but it uses up your strength. Low is a rest, and it’s kind to boats.'); } }
  else if (tutorial === 5 && !cur) go(6, 'The sea is full of lost things, and the shore is a few minutes away.');
  else if (tutorial === 6 && !cur) tutorial = 9;
}

// ---- landfall
function startBreak() {
  mode = 'break'; clock = 0; const id = Object.keys(PLACES).sort((a, b) => Math.abs(PLACES[a].x - wave.x) - Math.abs(PLACES[b].x - wave.x))[0];
  landing = { id, h: wave.h, high: wave.h > 4.4, n: crew.length }; ui.show('#hud', false); ui.caption(); cur = null; queue = []; resume = null; audio.sfx('crash');
}
const key = (id, k) => id + ':' + k;
function buildStories(tired) {
  const S = [], place = landing?.id; const list = [...crew].sort((a, b) => a.u - b.u);
  if (!tired) list.forEach((c, i) => {
    const E = CAST[c.id].end; let k = landing.high && E.high ? 'high' : E.home === place ? place : 'away'; if (c.id === 'cake' && flags.eaten) k = 'eaten'; if (c.id === 'vicar' && flags.married) k = 'married';
    const perch = landing.high && shore.perches[place][i % shore.perches[place].length]; let x = PLACES[place].x + c.u * 1.75, z = SHORE + (landing.h < 2.6 ? 6.5 : 15) + (i % 2) * 2.2, y = groundAt(x, z) + .15;
    if (c.id === 'howard' && k === 'cove') { x = 71; z = SHORE + 33; y = groundAt(x, z) + .3; }
    if (perch && i < shore.perches[place].length) [x, y, z] = perch; c.mesh.position.set(x, y, z); c.mesh.rotation.set(0, rnd(-.3, .3), perch ? rnd(-.15, .15) : 0); c.home = [x, y, z];
    S.push({ id: c.id, k, text: E[k], at: [x, y + 1.5, z], mesh: c.mesh, boom: c.id === 'mine' && k === 'high' });
  });
  const off = [...new Set(tired ? [...log.fell, ...crew.map(c => c.id)] : log.fell)].filter(id => CAST[id].end.fell); shuffle(off).slice(0, tired ? 4 : 3).forEach(id => S.push({ id, k: 'fell', text: CAST[id].end.fell, sea: id }));
  const others = []; log.ducked.forEach(id => others.push({ id, k: 'ducked', text: CAST[id].ducked, sea: { maureen: 'fishing', ingrid: 'rowboat', vicar: 'party' }[id] }));
  if (log.whale === 'freed') others.push({ id: 'whale', k: 'freed', text: 'Two whales were seen off the headland: a large one, and a small one showing off.', sea: 'whales' });
  if (log.whale === 'stuck') others.push({ id: 'whale', k: 'stuck', text: 'The tide came in at four and lifted the small whale off the sand, the slow way.', sea: 'whales' });
  if (!tired) S.push(...others.slice(-3)); return S;
}
let tale = null;
function startMorning(tired) {
  sprayQ.length = 0; spray.manualEmitCount = 0; spray.reset();
  mode = 'morning'; clock = 0; ents.forEach(e => { e.mesh?.dispose(); e.mum?.dispose(); }); ents = []; companions?.forEach(c => c.mesh.dispose()); companions = null;
  ocean.mat.setArray4('uReef', new Array(16).fill(0)); ocean.mat.setArray4('uWind', new Array(12).fill(0));
  const stories = buildStories(tired); const mem = store.get(); mem.s = mem.s || {}; stories.forEach(s => mem.s[key(s.id, s.k)] = 1); mem.n = (mem.n || 0) + 1; store.set(mem);
  const q = tired ? { x: wave.x, z: Math.min(wave.z, SHORE - 260) } : { x: PLACES[landing.id].x * .7, z: SHORE - 230 };
  if (tired) crew.forEach(c => c.mesh.setEnabled(false));
  wave.h = 0; wave.vh = 0; wave.vx = 0; wave.tan = 0; wave.x = q.x; wave.z = tired ? wave.z : SHORE - 420; wave.gust = 0; wave.strength = 100; audio.state.quiet = true; audio.state.wind = 0;
  tale = { tired, stories, i: -1, t: 0, q, step: 'intro', n: landing?.n || 0 };
  if (!tired) { const kx = PLACES[landing.id].x + 3, kid = make.kid(); kid.position.set(kx, groundAt(kx, SHORE + 4) + .05, SHORE + 4); extras.push(kid); tale.kid = kid; }
  storyLine(tired ? 'You got tired, and lay down, and the sea closed over you like a blanket. It happens to most waves.' : landing.high ? `You broke tall ${PLACES[landing.id].at}, all at once, and threw everything you had.` : `You broke ${PLACES[landing.id].at}, low and slow, and set everything down.`);
  ui.white(0, 1.6); ui.show('#next');
  const x = tired ? q.x : PLACES[landing.id].x; if (tired) { camPos.set(x, 6, q.z - 20); look.set(x, 2, q.z + 30); } else { camPos.set(x - 8, 17, SHORE - 46); look.set(x, 5, SHORE + 30); } tale.cam = { p: camPos.clone(), l: look.clone(), drift: 1 };
}
function storyLine(text, col) { ui.caption('', '', text, 'story'); tale.t = 0; tale.need = 2.6 + text.length * .058; tale.text = text; }
function advanceTale() {
  if (!tale || tale.t < .5) return; audio.sfx('ui'); tale.i++;
  const s = tale.stories[tale.i]; if (tale.fire) { tale.fire = null; sparks(false); } if (tale.prop) { tale.prop.forEach(m => m.dispose()); tale.prop = null; }
  if (s) {
    if (s.at) { const [x, y, z] = s.at, sd = tale.i % 2 ? 1 : -1; tale.cam = { p: new Vector3(x + sd * 4.4, y + 2.2, z - 11.5), l: new Vector3(x, y + .2, z), drift: -sd }; const c = crew.find(c => c.id === s.id); if (c) c.hop = 1; if (VOICES[s.id === 'cake' ? 'bride' : s.id]) audio.voice(s.id === 'cake' ? 'bride' : s.id); if (s.boom) { tale.cam.p.set(x + 4, y + 5, z - 38); tale.cam.l.set(x, y + 10, z); audio.sfx('boom'); flash = .8; c && c.mesh.setEnabled(false); tale.fire = { x, y: y + 17, z, t: 0, n: 0 }; } }
    else { tale.prop = s.sea === 'whales' ? [make.whale(1.2), make.whale(.6)] : [make[s.sea]()]; const q = tale.q, d = s.sea === 'whales' || s.k === 'ducked' ? 24 : 12; tale.cam = { p: new Vector3(q.x - 3, 4.6, q.z - 3), l: new Vector3(q.x, 1.4, q.z + d), drift: 1, sea: d, cut: !tale.wasSea }; tale.sea = d; }
    tale.wasSea = !s.at; storyLine(s.text); return;
  }
  if (tale.tired) { showCard(); return; }
  if (tale.step !== 'end' && tale.step !== 'wave') {
    tale.step = 'end'; const x = PLACES[landing.id].x; tale.cam = { p: new Vector3(x + 3, groundAt(x, SHORE + 31) + 6.6, SHORE + 31), l: new Vector3(x - 1, 2.6, SHORE - 34), drift: .4, cut: true }; wave.x = x - 3; wave.z = SHORE - 56; wave.h = .8; T_kid(x);
    storyLine(tale.n ? 'And you? You ran up the sand as far as you could go, put everyone down, and slid back out, the way waves do.' : 'And you? You arrived with nothing to carry, so you tidied the sand instead. It had never looked better.'); return;
  }
  if (tale.step === 'end') { tale.step = 'wave'; storyLine('Somebody on the beach put up a hand, and waved.'); ui.show('#next', false); tale.t = 0; }
}
// the child stands where nobody else is in the way
function T_kid(x) { const k = tale.kid; let best = x, gap = -1; for (let i = -5; i <= 5; i += .5) { const g = Math.min(9, ...crew.filter(c => c.home).map(c => Math.abs(c.home[0] - (x + i)))); if (g > gap + .4) { gap = g; best = x + i; } } k.position.set(best, 0, SHORE + 3); }
function showCard() {
  mode = 'card'; ui.caption(); ui.show('#next', false); ui.show('#hold', false); ui.show('#tools', false); const n = tale.n, names = a => { const l = a.map(id => CAST[id].label); return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };
  ui.$('#card h2').textContent = tale.tired ? 'You became the sea' : n >= 6 ? 'What a wave' : n >= 3 ? 'A good crossing' : n ? 'A quiet arrival' : 'A tidy beach';
  const up = crew.map(c => c.id), off = [...new Set(tale.tired ? [...log.fell, ...up] : log.fell)]; const b = ui.$('#card .body'); b.innerHTML = ''; const row = (h, t) => { const p = document.createElement('p'), s = document.createElement('b'); s.textContent = h + ' '; p.append(s, t); b.append(p); };
  if (tale.tired) row('Where:', `${Math.round(prog() * 100)}% of the way across. Next time, stand up in the wind and lie low between.`); else { row('Ashore:', up.length ? names(up) + '.' : 'nobody.'); row('Where:', `${PLACES[landing.id].at}, ${landing.high ? 'tall' : 'gently'}. There are three places to land, and tall is not the same as low.`); }
  if (off.length) row(tale.tired ? 'Still floating:' : 'Got off early:', names(off) + '.'); if (log.ducked.length) row('Never noticed you:', names(log.ducked) + '.');
  mem('#card .mem'); ui.show('#card'); ui.$('#again').focus();
}
function mem(sel) { const m = store.get(); const n = Object.keys(m.s || {}).length; ui.$(sel).textContent = n ? `Endings seen so far: ${n} of ${TOTAL}.` : ''; }

function morning(dt) {
  const T = tale; T.t += dt; if (T.fire) { const f = T.fire; f.t -= dt; if (f.t <= 0) { f.t = .75; sparks(true, f.n); sprayQ.push({ x: f.x + (f.n ? rnd(-13, 13) : 0), y: f.y + (f.n ? rnd(-4, 5) : 0), z: f.z + 6, n: f.n ? 90 : 190, f: f.n ? 9 : 13, w: .5, fire: 1 }); f.n++; } } const c = T.cam; if (c.cut) { camPos.copyFrom(c.p); look.copyFrom(c.l); c.cut = false; }
  c.p.x += c.drift * dt * .28; const k = 1 - Math.exp(-dt * 1.9); Vector3.LerpToRef(camPos, c.p, k, camPos); Vector3.LerpToRef(look, c.l, k, look);
  if (T.prop) T.prop.forEach((m, i) => { const x = T.q.x + (i ? 7 : 0) + (T.prop.length > 1 ? -3 : 0), z = T.q.z + T.sea + i * -4, a = clock * 1.5 + i * 1.3; if (T.prop.length > 1) { m.position.set(x, Math.sin(a) * (i ? 2.6 : 1.3) - .4, z); m.rotation.set(-Math.cos(a) * .5, 1.35, 0); } else { m.position.set(x, heightAt(x, z) + (T.sea > 20 ? -.4 : 0), z); m.rotation.set(.05 * Math.sin(clock * 1.4), T.sea > 20 ? 1.2 : .2, .07 * Math.sin(clock * 1.8)); } });
  for (const p of crew) if (p.home) { p.hop = Math.max(0, p.hop - dt * 1.4); const j = T.answered ? Math.abs(Math.sin(clock * 5 + p.ph)) * .7 : Math.abs(Math.sin(p.hop * 6.3)) * p.hop * .8; p.mesh.position.y = p.home[1] + j; if (p.mesh._arm) p.mesh._arm.rotation.z = (T.step === 'wave') ? .35 + .5 * Math.sin(clock * 7 + p.ph) : 2.7; }
  if (T.kid) { T.kid._arm.rotation.z = T.step === 'wave' ? .3 + .55 * Math.sin(clock * 8) : 2.7; T.kid.position.y = groundAt(T.kid.position.x, T.kid.position.z) + (T.answered ? Math.abs(Math.sin(clock * 6)) * .8 : 0); }
  if (T.step === 'wave') {
    if (!T.answered) { if (T.t > 2.2) { ui.show('#hold'); ui.$('#hold').textContent = 'Hold to wave back'; } if (held && T.t > 1.4) { T.up = (T.up || 0) + dt; if (T.up > .35) { T.answered = true; T.t = 0; audio.sfx('answer'); ui.show('#hold', false); ui.caption(); } } else T.up = 0; if (T.t > 25) showCard(); }
    else if (T.t > 6.5) { showCard(); }
    const tgt = T.answered && T.t < 4.4 ? 8.6 : T.up ? 3 : .9; wave.vh += (7 * (tgt - wave.h) - 3.2 * wave.vh) * dt; wave.h = Math.max(.3, wave.h + wave.vh * dt); wave.strength = 100;
  } else if (T.t > T.need) advanceTale();
}

// ---- every frame
function projected(x, y, z) { const w = engine.getRenderWidth(), h = engine.getRenderHeight(), p = Vector3.Project(new Vector3(x, y, z), Matrix.IdentityReadOnly, scene.getTransformMatrix(), cam.viewport.toGlobal(w, h)); return p.z > 0 && p.z < 1 ? [p.x * innerWidth / w, p.y * innerHeight / h] : null; }
function marksUp() {
  let i = 0; const nar = innerWidth;
  if (mode === 'cross') {
    if (prog() > .885) {
      const L = Object.values(PLACES).map(p => ({ n: p.name, s: projected(p.x, 27, SHORE + 30) })), gap = 175;
      if (L.every(l => l.s)) { const xs = L.map(l => l.s[0]); xs[0] = Math.min(xs[0], xs[1] - gap); xs[2] = Math.max(xs[2], xs[1] + gap); L.forEach((l, j) => ui.mark(i++, clamp(xs[j], 90, nar - 90), clamp(l.s[1], 84, innerHeight * .4), 'place', 1, l.n)); }
    }
    for (const e of ents) { if (i >= ui.marks) break; if (e.done || cur?.who && VOICES[cur.who]?.on === e.id || !['pick', 'boat', 'gulls', 'whale'].includes(e.kind)) continue; const dz = e.z - wave.z, d = Math.abs(e.x - wave.x); if (dz > 190 || dz < 2) continue; const s = projected(e.x, e.mesh.position.y + (e.kind === 'boat' ? 9 : 4.6), e.z); if (s && s[1] > 60) ui.mark(i++, s[0], s[1], e.kind === 'boat' || e.kind === 'gulls' ? 'low' : 'tall', clamp((190 - dz) / 50, 0, 1) * (d < 40 ? 1 : .5)); }
  }
  for (; i < ui.marks; i++) ui.mark(i, null);
  const v = cur && VOICES[cur.who]; const c = v && crew.find(c => c.id === v.on), e = cur?.ent || (v && !c && ents.find(e => e.id === v.on && e.mesh)); const m = c?.mesh || e?.mesh;
  if (m && mode === 'cross') { const s = projected(m.position.x, m.position.y + (m._top || 6) * 1.25 + .5, m.position.z); s && s[1] < innerHeight - 170 ? ui.bubble(s[0], s[1]) : ui.bubble(null); } else ui.bubble(null);
}
function step(dt) {
  clock += dt; if (mode === 'title') { wave.time += dt; wave.h = 5.2 + 1.3 * Math.sin(wave.time * .5); wave.tan = .1 * Math.sin(wave.time * .3); if (Math.random() < dt * .09) { flash = .7; audio.sfx('thunder'); } }
  if (mode === 'cross') {
    const s = usingKeys ? keySteer : pointer; steer += (s - steer) * Math.min(1, dt * 9); const p = prog();
    let st = steer; if (wave.z > SHORE - 170) { const near = Object.values(PLACES).sort((a, b) => Math.abs(a.x - wave.x) - Math.abs(b.x - wave.x))[0]; st = clamp(st * .35 + (near.x - wave.x) * .12, -1, 1); }
    moveWave(dt, st, held, wave.z > SHORE - 760 ? 80 : 46); updateEnts(dt); moveCrew(dt); teach(dt); chatter(dt);
    if (wave.h > 5 && !calmMotion || wave.h > 6) spray.manualEmitCount = Math.max(0, spray.manualEmitCount) + (Math.random() < dt * 60 ? Math.round((wave.h - 4) * 1.4) : 0);
    if (p < .09 && Math.random() < dt * .16) { flash = rnd(.5, 1); audio.sfx('thunder', 1); }
    if (wave.strength < 18) tell(wave.strength < 3 && held ? 'You’ve nothing left. Let go, and rest.' : 'You’re thinning out. Lie low to rest, and look for wind.', (wave.strength < 3 ? 'out' : 'thin') + Math.floor(wave.z / 600));
    tiredT = wave.strength <= .5 ? tiredT + dt : 0; if (tiredT > 7) { mode = 'fade'; clock = 0; ui.white(1, 2); ui.show('#hud', false); ui.caption(); cur = null; }
    if (p > .885) tell('Land! The harbour on the left, the long beach ahead, the cove on the right. Choose one.', 'land'); if (p > .945) tell('Stand tall and you’ll throw everyone up the beach. Lie low and you’ll set them down.', 'break');
    if (wave.z > SHORE - 30) startBreak();
    ui.strength(wave.strength, wave.gust > .3); ui.trip(p);
  } else if (mode === 'break') {
    wave.time += dt; const z0 = SHORE + 8; wave.vz = Math.max(3, wave.vz - dt * 5); if (wave.z < z0) wave.z += wave.vz * dt; const t = clamp((wave.z - (SHORE - 18)) / 24, 0, 1); if (clock < .5) wave.h += dt * 2.6 * (landing.high ? 1 : .5); wave.h *= 1 - t * dt * 2.4; wave.ax = 0; moveCrew(dt); shake = .5 * (landing.high ? 1 : .4);
    if (Math.random() < dt * 60) splash(wave.x + rnd(-16, 16), wave.z + rnd(0, 5), landing.high ? 14 : 6, landing.high ? 12 : 5, 6);
    if (clock > 1.3 && !landing.w) { landing.w = 1; ui.white(1, 1.1); } if (clock > 3) startMorning(false);
  } else if (mode === 'fade') { wave.time += dt; wave.h *= 1 - dt; for (const c of crew) { c.mesh.position.y = heightAt(c.mesh.position.x, c.mesh.position.z); } if (clock > 2.6) startMorning(true); }
  else if (mode === 'morning' || mode === 'card') { wave.time += dt; if (mode === 'morning') morning(dt); }
  spray.manualEmitCount = Math.max(0, spray.manualEmitCount) + sprayQ.reduce((n, s) => n + (s.seen ? 0 : (s.seen = 1, s.n)), 0);
  look3(dt); paint(dt); audio.state.h = wave.h; audio.state.aboard = crew.length; audio.state.piano = aboard('piano'); audio.state.wind = wave.gust; const p = prog(); audio.state.phase = mode === 'title' ? 0 : mode === 'cross' ? (p < .09 ? 0 : p < .55 ? 1 : p < .85 ? 2 : 3) : 3; audio.update(dt);
}
function look3(dt) {
  if (mode === 'title') { const a = Math.sin(wave.time * .13) * .35; camPos.set(Math.sin(a) * 34 + 3, 3.6, Math.cos(a) * 31); look.set(0, 5.6, 0); }
  else if (mode === 'cross' || mode === 'break' || mode === 'fade') {
    const h = wave.h, k = mode === 'cross' && wave.z < 45 ? 1 - Math.exp(-dt * 3) : 1 - Math.exp(-dt * 9); const p = new Vector3(wave.x - wave.vx * .12, 15.5 + h * 1.15, wave.z - 33 - h * .7), l = new Vector3(wave.x + wave.vx * .45, 1 + h * .6, wave.z + 15);
    if (mode === 'break') { p.y += clock * 1.5; }
    camPos.x += (p.x - camPos.x) * k; camPos.y += (p.y - camPos.y) * Math.min(1, k * .8); camPos.z = Math.abs(camPos.z - p.z) < 6 ? p.z : camPos.z + (p.z - camPos.z) * k + wave.vz * dt; look.x += (l.x - look.x) * k; look.y += (l.y - look.y) * k; look.z = l.z; cam.fov += (.86 + (wave.vz - 13) * .009 - cam.fov) * Math.min(1, dt * 2);
  } else cam.fov += (.8 - cam.fov) * Math.min(1, dt * 2);
  shake = Math.max(0, shake - dt * 1.8); const s = calmMotion ? 0 : shake * shake * .9; cam.position.set(camPos.x + (Math.random() - .5) * s, camPos.y + (Math.random() - .5) * s, camPos.z); cam.setTarget(look);
}
function paint(dt) {
  const want = mode === 'title' ? .015 : mode === 'cross' || mode === 'break' || mode === 'fade' ? prog() : 2; palP = want; pal = palette(palP); const k = pal; if (mode === 'title') { k.fog = 300; k.hor = k.hor.map(v => v * 1.15); }
  wave.chop = k.chop; flash = Math.max(0, flash - dt * 1.7); const fl = calmMotion ? 0 : flash * .55; const m = ocean.mat, s = ocean.skyMat;
  const far = mode === 'morning' || mode === 'card'; m.setVector2('uCentre', far ? { x: cam.position.x, y: cam.position.z + (tale?.step === 'end' || tale?.step === 'wave' ? -78 : 14) } : { x: wave.x, y: wave.z });
  m.setVector2('uW', { x: wave.x, y: wave.z }); m.setFloat('uTime', wave.time); m.setFloat('uH', wave.h); m.setFloat('uTan', wave.tan); m.setFloat('uChop', k.chop); m.setFloat('uStrength', mode === 'title' ? 1 : wave.strength / 100);
  const hor = k.hor.map(v => v + fl * .3); V(m, 'uDeep', k.deep); V(m, 'uLight', k.light); V(m, 'uHor', hor); V(m, 'uGlow', k.glow); V(m, 'uSunDir', k.sd); V(m, 'uSunCol', k.sun); m.setVector3('uCam', cam.position); m.setVector2('uFog', { x: k.fog * .3, y: k.fog }); m.setFloat('uGlit', 1 - k.cloud * .75); m.setFloat('uFoam', far ? .8 : 1);
  V(s, 'uTop', k.top); V(s, 'uHor', hor); V(s, 'uSunDir', k.sd); V(s, 'uSunCol', k.sun); s.setFloat('uStars', k.stars); s.setFloat('uCloud', k.cloud); s.setFloat('uTime', wave.time); s.setFloat('uFlash', fl); s.setFloat('uSunSize', k.size);
  scene.fogStart = k.fog * .3; scene.fogEnd = k.fog; scene.fogColor.set(...hor); hemi.intensity = k.amb * 1.2; if (palP > 1) hemi.groundColor.set(.62, .55, .5); else hemi.groundColor.set(k.deep[0] + .12, k.deep[1] + .12, k.deep[2] + .15); mats().glowMat.alpha = palP > 1 ? .1 : 1 - ss(.75, 1, palP) * .6; shore.lamps.forEach(l => l.setEnabled(palP <= 1)); hemi.diffuse.set(.74 + hor[0] * .3, .72 + hor[1] * .3, .74 + hor[2] * .24); sun.intensity = palP > 1 ? .75 : .6 + .15 * palP; sun.diffuse.set(...k.sun);
  shore.root.setEnabled(far || wave.z > SHORE - 1150); shore.beam.scaling.setAll(palP > 1 ? .01 : .8 + .4 * Math.sin(wave.time * 1.6));
  const wet = mode === 'title' ? .5 : mode === 'cross' ? 1 - ss(.05, .1, palP) : 0; for (const [r, o] of [[rain, 0], [rain2, 15]]) { r.setEnabled(wet > .02); r.alpha = wet * .34; r.position.set(cam.position.x + (mode === 'title' ? 0 : 0), cam.position.y - 15 + 15 - ((wave.time * 26 + o) % 30), mode === 'title' ? cam.position.z - 48 : cam.position.z + 3); }
}

// ---- input
const editable = e => e.target instanceof HTMLButtonElement;
addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || e.buttons) { const x = (e.clientX / innerWidth - .5) * 2.5; pointer = clamp(Math.abs(x) < .06 ? 0 : x, -1, 1); usingKeys = false; } });
canvas.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'touch') pointer = clamp((e.clientX / innerWidth - .5) * 2.5, -1, 1); held = true; if (mode === 'morning') { if (tale.step !== 'wave') advanceTale(); } });
addEventListener('pointerup', () => { held = false; }); addEventListener('pointercancel', () => { held = false; }); addEventListener('blur', () => { held = false; keys.clear(); keySteer = 0; }); addEventListener('contextmenu', e => { if (e.target === canvas) e.preventDefault(); });
const keys = new Set(); const sync = () => { const l = keys.has('KeyA') || keys.has('ArrowLeft'), r = keys.has('KeyD') || keys.has('ArrowRight'); keySteer = (r ? 1 : 0) - (l ? 1 : 0); };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const c = e.code;
  if (c === 'KeyM' && !e.repeat) { toggleMute(); return; } if ((c === 'KeyP' || c === 'Escape') && !e.repeat) { setPause(!paused); return; }
  if (['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(c)) {
    if (editable(e) && (c === 'Enter' || c === 'Space') && mode !== 'cross' ) return; if (paused) return; if (c !== 'Enter') { e.preventDefault(); held = true; }
    if (!e.repeat) { if (mode === 'title') begin(); else if (mode === 'morning' && tale.step !== 'wave') advanceTale(); }
  }
  if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(c)) { keys.add(c); usingKeys = true; sync(); e.preventDefault(); }
});
addEventListener('keyup', e => { keys.delete(e.code); sync(); if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) held = false; });
function toggleMute() { audio.mute(!audio.on); drawMute(); const m = store.get(); m.mute = !audio.on; store.set(m); }
function drawMute() { ui.$('#mute').textContent = audio.on ? 'Sound on' : 'Sound off'; }
function setPause(v) { if (mode !== 'cross' && mode !== 'morning') return; paused = v; held = false; ui.show('#paused', v); audio.pause(v); if (v) ui.$('#resume').focus(); else canvas.focus(); }
ui.$('#go').onclick = begin; ui.$('#again').onclick = begin; ui.$('#resume').onclick = () => setPause(false); ui.$('#over').onclick = () => { audio.pause(false); begin(); }; ui.$('#mute').onclick = () => { toggleMute(); canvas.focus(); }; ui.$('#pause').onclick = () => setPause(true);
document.addEventListener('visibilitychange', () => { if (!paused) audio.pause(document.hidden); });
if (store.get().mute) audio.mute(false); drawMute(); mem('#title .mem'); addEventListener('resize', () => engine.resize());

// ---- the loop. If the machine is struggling, draw fewer pixels.
let slow = 0, hold = false;
reset();
let shown = false;
engine.runRenderLoop(() => {
  if (!shown && ocean.mat.isReady(ocean.mesh) && ocean.skyMat.isReady(ocean.sky)) { shown = true; canvas.className = 'ready'; }
  if (shown && WARM.length) { const [n, ...a] = WARM.shift(); make[n](...a).dispose(); }
  const ms = engine.getDeltaTime(); if (!hold) { if (!paused) step(Math.min(.05, ms / 1000)); if (ms > 24 && ms < 200) slow += ms; else slow = Math.max(0, slow - ms * .5); if (slow > 2500 && scaling < 1.7) { scaling *= 1.25; engine.setHardwareScalingLevel(scaling); slow = 0; } }
  scene.particlesEnabled = !paused; scene.render(); marksUp();
});
// for testing: step time by hand, or skip ahead
window.__wave = {
  wave, get mode() { return mode; }, get crew() { return crew; }, get ents() { return ents; }, get log() { return log; }, get tale() { return tale; }, flags: () => flags, begin, hold(v) { hold = v; }, engine, scene, audio, PLACES,
  input(s, h) { usingKeys = true; keySteer = s; if (h != null) held = h; }, step(sec, fn) { for (let i = 0; i < sec * 60; i++) { fn && fn(); step(1 / 60); } scene.render(); marksUp(); return this.sum(); },
  sum() { return JSON.stringify({ mode, z: Math.round(wave.z), x: +wave.x.toFixed(1), h: +wave.h.toFixed(2), s: Math.round(wave.strength), crew: crew.map(c => c.id + ' ' + c.u.toFixed(1) + '/' + c.v.toFixed(1)), log, cap: cur?.line?.join(': ') || tale?.text, tut: tutorial }); },
  to(z) { wave.z = z; plan = plan.filter(p => p.z > z + 60); tutorial = 9; }, next: () => { if (tale) tale.t = 1; advanceTale(); }, add(id) { const m = make[id](); board(id, wave.x, 4, wave.z, m); },
};

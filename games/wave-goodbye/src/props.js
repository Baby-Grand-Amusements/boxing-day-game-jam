// Everything solid is built here out of small primitives with painted-on vertex colours.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { CreateIcoSphere } from '@babylonjs/core/Meshes/Builders/icoSphereBuilder.js';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js';

let scene, matte, lit, glowMat;
export function initProps(s) {
  scene = s;
  matte = new StandardMaterial('matte', s); matte.specularColor = Color3.Black(); matte.emissiveColor = new Color3(.05, .06, .09);
  matte.backFaceCulling = false;
  lit = new StandardMaterial('lit', s); lit.disableLighting = true; lit.emissiveColor = Color3.White(); lit.fogEnabled = true;
  const t = new DynamicTexture('g', { width: 128, height: 128 }, s, true); const c = t.getContext();
  const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,140,.75)'); g.addColorStop(.3, 'rgba(255,180,90,.24)'); g.addColorStop(1, 'rgba(255,150,60,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); t.update(); t.hasAlpha = true;
  glowMat = new StandardMaterial('glow', s); glowMat.disableLighting = true; glowMat.emissiveColor = Color3.White(); glowMat.diffuseTexture = t; glowMat.opacityTexture = t;
  glowMat.alphaMode = 1; glowMat.disableDepthWrite = true; glowMat.backFaceCulling = false;
}
export const mats = () => ({ matte, lit, glowMat });
const rgb = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
function paint(m, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const glow = hex[0] === '!'; const c = rgb(glow ? hex.slice(1) : hex); const n = m.getTotalVertices(); const a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = 1; }
  m.setVerticesData('color', a); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m._lit = glow; return m;
}
export const box = (w, h, d, c, ...p) => paint(CreateBox('b', { width: w, height: h, depth: d }, scene), c, ...p);
export const cyl = (top, bot, h, c, x, y, z, rx, ry, rz, t = 10) => { const m = CreateCylinder('c', { diameterTop: top, diameterBottom: bot, height: h, tessellation: t }, scene); m.convertToFlatShadedMesh(); return paint(m, c, x, y, z, rx, ry, rz); };
export const ball = (d, c, x, y, z, sx = 1, sy = 1, sz = 1, sub = 2) => { const m = CreateIcoSphere('s', { radius: d / 2, subdivisions: sub, flat: true }, scene); m.scaling.set(sx, sy, sz); return paint(m, c, x, y, z); };
export const ring = (d, th, c, x, y, z, rx, ry, rz) => { const m = CreateTorus('t', { diameter: d, thickness: th, tessellation: 14 }, scene); m.convertToFlatShadedMesh(); return paint(m, c, x, y, z, rx, ry, rz); };

// make every face's normal point away from the middle
export function outward(pos, nrm, mid) { for (let i = 0; i < pos.length; i += 9) { const p = [0, 1, 2].map(k => (pos[i + k] + pos[i + 3 + k] + pos[i + 6 + k]) / 3), m = mid(p); let d = 0; for (let k = 0; k < 3; k++) d += (p[k] - m[k]) * nrm[i + k]; if (d < 0) for (let k = 0; k < 9; k++) nrm[i + k] *= -1; } }
// a lofted body: rings of points along z. st = [z, halfWidth, halfHeight, y]
export function loft(st, top, bot, sides = 8, deck) {
  const pos = [], col = [], idx = [], a = rgb(top), b = rgb(bot), dk = deck && rgb(deck);
  const pt = (s, k) => { const t = k / sides * Math.PI * 2; let y = Math.sin(t) * s[2]; if (deck) y = Math.min(y, 0); return [Math.cos(t) * s[1], y + s[3], s[0]]; };
  const tri = (p, q, r, c) => { const i = pos.length / 3; pos.push(...p, ...q, ...r); for (let k = 0; k < 3; k++) col.push(...c, 1); idx.push(i, i + 1, i + 2); };
  for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < sides; k++) {
    const p = pt(st[i], k), q = pt(st[i], k + 1), r = pt(st[i + 1], k + 1), s = pt(st[i + 1], k);
    const up = Math.sin((k + .5) / sides * Math.PI * 2) > -.1; const c = up ? (dk || a) : (deck ? (Math.sin((k + .5) / sides * Math.PI * 2) > -.75 ? a : b) : b);
    tri(p, q, r, c); tri(p, r, s, c);
  }
  const nrm = []; VertexData.ComputeNormals(pos, idx, nrm); outward(pos, nrm, p => [0, (st.find(s => s[0] >= p[2]) || st[0])[3] - .3, p[2]]); const vd = new VertexData(); vd.positions = pos; vd.indices = idx; vd.normals = nrm; vd.colors = col;
  vd.uvs = new Array(pos.length / 3 * 2).fill(0);
  const m = new Mesh('loft', scene); vd.applyToMesh(m); m._keep = true; return m;
}
export const at = (m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scaling.scaleInPlace(s); return m; };

const BIG = new Set(['howard', 'piano', 'cat', 'cake', 'bottle', 'sleeper', 'mine', 'gull', 'maureen', 'ingrid', 'vicar']);
// merge a pile of parts into one draw call (two if some of it glows)
export function merge(parts, name = 'prop', scale = 1) {
  const root = new Mesh(name, scene); if (BIG.has(name)) scale *= 1.25;
  for (const [list, mat] of [[parts.filter(p => !p._lit), matte], [parts.filter(p => p._lit), lit]]) {
    if (!list.length) continue;
    for (const p of list) if (!p.isVerticesDataPresent('uv')) p.setVerticesData('uv', new Float32Array(p.getTotalVertices() * 2));
    const m = Mesh.MergeMeshes(list, true, true); m.material = mat; m.parent = root; m.isPickable = false; m.useVertexColors = true; m.hasVertexAlpha = false;
  }
  root.scaling.setAll(scale); root._s = scale; return root;
}
export function lamp(parent, x, y, z, size = 4) {
  const p = CreatePlane('glow', { size }, scene); p.material = glowMat; p.billboardMode = 7; p.parent = parent; p.position.set(x, y, z); p.isPickable = false; p.applyFog = false; return p;
}

// ---- people. They look back over the stern, towards you.
const SKIN = ['#f0c39c', '#b97a52', '#e2a883', '#8a5638'];
function head(x, y, z, skin, extra = []) {
  return [ball(.62, skin, x, y, z), box(.08, .11, .05, '#1b1b28', x - .13, y + .04, z - .3), box(.08, .11, .05, '#1b1b28', x + .13, y + .04, z - .3), box(.09, .09, .1, skin, x, y - .06, z - .33), ...extra];
}
function person(x, y, z, o) {
  const p = [cyl(.46, .74, .95, o.top, x, y + .5, z), ...head(x, y + 1.22, z, o.skin), box(.2, .62, .22, o.top, x + .42, y + .6, z - .05, .2, 0, .25)];
  if (o.stripe) for (const h of [.3, .52, .74]) p.push(cyl(.66 - h * .17, .7 - h * .17, .09, o.stripe, x, y + h + .02, z));
  if (o.sit) p.push(box(.24, .22, .72, o.legs, x - .17, y + .12, z - .42), box(.24, .22, .72, o.legs, x + .17, y + .12, z - .42));
  if (o.beard) p.push(ball(.46, o.beard, x, y + 1.05, z - .1, 1, .9, .9, 1));
  return p;
}
function arm(root, col, skin, x, y, z) {
  const a = merge([box(.18, .62, .2, col, 0, .28, 0), ball(.24, skin, 0, .66, 0, 1, 1, 1, 1)], 'arm'); a.parent = root; a.position.set(x, y, z); a.rotation.z = 2.7; root._arm = a;
}

const build = {
  howard() {
    const door = [box(3.7, .24, 1.9, '#2f6fb0', 0, 0, 0), box(1.1, .06, .62, '#3f86cc', -1.05, .13, -.45), box(1.1, .06, .62, '#3f86cc', -1.05, .13, .45), box(1.25, .06, .62, '#3f86cc', .85, .13, -.45), box(1.25, .06, .62, '#3f86cc', .85, .13, .45),
      box(.12, .08, .5, '#e8c04a', -.1, .15, 0), ball(.22, '#e8c04a', 1.6, .24, -.05), box(.3, .07, .22, '#f6f2e6', -1.05, .16, 0)];
    const r = merge([...door, ...person(.35, .15, .1, { top: '#f2ead8', stripe: '#c8453c', skin: SKIN[0], legs: '#33406a', sit: 1, beard: '#9a5a34' }), cyl(.5, .64, .3, '#c8453c', .35, 1.72, .1), ball(.2, '#f2ead8', .35, 1.93, .1, 1, 1, 1, 1)], 'howard', 1.25);
    arm(r, '#f2ead8', SKIN[0], -.05, .92, .05); r._top = 2.9; return r;
  },
  piano() {
    const k = [box(2.7, 1.75, .9, '#5b3226', 0, .9, .25), box(2.9, .14, 1.05, '#74432f', 0, 1.82, .25), box(2.7, .16, .62, '#74432f', 0, .82, -.42), box(2.5, .08, .46, '#f7f1df', 0, .93, -.44), box(.14, .8, .14, '#74432f', -1.2, .4, -.62), box(.14, .8, .14, '#74432f', 1.2, .4, -.62), box(1.5, .5, .06, '#7d4a34', 0, 1.35, -.22), box(.5, .36, .04, '#f7f1df', 0, 1.4, -.28)];
    for (let i = 0; i < 12; i++) if (i % 7 !== 2 && i % 7 !== 6) k.push(box(.1, .06, .27, '#1c1a22', -1.1 + i * .2, .99, -.36));
    k.push(cyl(.12, .16, .3, '#e8c04a', .95, 2.03, .2), cyl(.1, .1, .3, '#f7f1df', .95, 2.3, .2), ball(.2, '!#ffd27a', .95, 2.56, .2, .7, 1.2, .7, 1));
    k.push(cyl(.02, .5, .55, '#f08a4a', -.8, 2.05, .2, 0, 0, 1.35, 5), ball(.44, '#f7a35c', -.55, 2.02, .2, 1.4, .8, .5, 1));
    const r = merge(k, 'piano', 1.15); lamp(r, .95, 2.55, .15, 3.2); r._top = 3.1; return r;
  },
  cat() {
    const k = [box(1.7, .12, 1.4, '#a87848', 0, .1, 0), box(1.7, .9, .12, '#c08c56', 0, .5, -.7), box(1.7, .9, .12, '#a87848', 0, .5, .7), box(.12, .9, 1.4, '#b58250', -.8, .5, 0), box(.12, .9, 1.4, '#b58250', .8, .5, 0), box(1.72, .07, .02, '#7d5630', 0, .5, -.77), box(.9, .22, .03, '#f3e6c8', .1, .7, -.78, 0, 0, .06), box(.62, .06, .04, '#b83a30', .1, .7, -.8, 0, 0, .06),
      ball(.95, '#3b3a4a', 0, .95, 0, 1, 1.1, .9), ball(.66, '#3b3a4a', 0, 1.62, -.12), cyl(0, .24, .3, '#3b3a4a', -.2, 1.95, -.08, 0, 0, .2, 4), cyl(0, .24, .3, '#3b3a4a', .2, 1.95, -.08, 0, 0, -.2, 4), box(.13, .1, .05, '!#ffe04d', -.14, 1.66, -.44), box(.13, .1, .05, '!#ffe04d', .14, 1.66, -.44), box(.04, .1, .06, '#15131c', -.14, 1.66, -.46), box(.04, .1, .06, '#15131c', .14, 1.66, -.46), box(.08, .05, .06, '#ff9aa8', 0, 1.55, -.46), ball(.5, '#f3f0ea', 0, 1.02, -.3, .8, 1, .7, 1), cyl(.12, .16, .9, '#3b3a4a', .5, 1.35, .2, -.3, 0, -.45, 6)];
    const r = merge(k, 'cat', 1.2); r._top = 2.7; return r;
  },
  cake(eaten) {
    const k = [cyl(2.7, 2.5, .12, '#cfd8e6', 0, .1, 0, 0, 0, 0, 16)]; const tier = (d, h, y) => {
      k.push(cyl(d, d, h, '#fff6ee', 0, y + h / 2, 0, 0, 0, 0, 16), cyl(d + .08, d + .08, .1, '#ff9fb8', 0, y + .06, 0, 0, 0, 0, 16));
      const n = Math.round(d * 5); for (let i = 0; i < n; i++) k.push(ball(.16, i % 2 ? '#ff9fb8' : '#ffd6df', Math.cos(i / n * 6.283) * d * .48, y + h, Math.sin(i / n * 6.283) * d * .48, 1, 1, 1, 1));
    };
    let y = .16; if (!eaten) { tier(2.3, .66, y); y += .66; } else { k.push(ball(.3, '#fff6ee', -.7, .2, -.5, 1, .5, 1, 1), ball(.2, '#ff9fb8', .7, .2, -.4, 1, .5, 1, 1)); }
    tier(1.6, .56, y); y += .56; tier(1, .48, y); y += .48;
    k.push(cyl(.1, .42, .52, '#ffffff', -.2, y + .26, 0), ball(.24, SKIN[1], -.2, y + .62, 0, 1, 1, 1, 1), ball(.27, '#3a2418', -.2, y + .68, .05, 1, .8, 1, 1), box(.3, .5, .22, '#22243a', .2, y + .27, 0), ball(.24, SKIN[2], .2, y + .64, 0, 1, 1, 1, 1), cyl(.18, .18, .18, '#22243a', .2, y + .82, 0), box(.3, .03, .3, '#22243a', .2, y + .74, 0));
    const r = merge(k, 'cake', 1.15); r._top = y + 1.2; return r;
  },
  bottle() {
    const r = merge([cyl(.8, .8, 1.35, '#4fae7c', 0, .75, 0), cyl(.34, .8, .4, '#5fc08c', 0, 1.62, 0), cyl(.32, .34, .5, '#5fc08c', 0, 2.02, 0), cyl(.3, .26, .3, '#c99a62', 0, 2.35, 0), box(.5, .72, .06, '#f8efd2', 0, .85, -.4, .04, 0, .1), box(.32, .05, .03, '#8a7a5a', 0, 1.02, -.44, 0, 0, .1), box(.32, .05, .03, '#8a7a5a', 0, .88, -.44, 0, 0, .1), box(.2, .05, .03, '#8a7a5a', -.05, .74, -.44, 0, 0, .1)], 'bottle', 1.05); r._top = 2.9; return r;
  },
  sleeper() {
    const k = []; for (let i = 0; i < 6; i++) k.push(box(.21, .06, 2.3, i % 2 ? '#f7f1df' : '#e2574c', -.52 + i * .21, .72, 0, -.5));
    k.push(box(.1, .1, 2.6, '#c99a62', -.68, .7, 0, -.5), box(.1, .1, 2.6, '#c99a62', .68, .7, 0, -.5), box(.1, .1, 1.7, '#c99a62', -.68, .5, .1, .7), box(.1, .1, 1.7, '#c99a62', .68, .5, .1, .7),
      ball(1.05, '#7fc4b0', 0, .98, .12, .85, .62, 1.1), box(.24, .24, 1, SKIN[2], -.2, .5, -.85, -.35), box(.24, .24, 1, SKIN[2], .2, .5, -.85, -.35), ball(.6, SKIN[2], 0, 1.55, .72), cyl(.4, .5, .22, '#f3dc9a', 0, 1.72, .5, -.9), cyl(1, 1, .06, '#f3dc9a', 0, 1.62, .46, -.9), box(.22, .7, .22, SKIN[2], .78, .95, .1, .3, 0, .5),
      cyl(.3, .2, .4, '#ff9d4d', 1.05, 1.3, .05), cyl(0, .5, .16, '#e84f8a', 1.1, 1.72, .05, 0, 0, .3, 8), cyl(.03, .03, .4, '#fff', 1.07, 1.55, .05, 0, 0, .1, 4));
    const r = merge(k, 'sleeper', 1.2); r._top = 2.7; return r;
  },
  mine() {
    const k = [ball(1.9, '#4a4650', 0, .85, 0, 1, 1, 1, 2), ring(1.93, .14, '#8a5a44', 0, .85, 0)];
    for (const [a, b] of [[0, 1.1], [1.25, .85], [2.5, .85], [3.8, .85], [5.05, .85], [.6, .1], [1.9, .1], [3.2, .1], [4.4, .1], [5.7, .1]]) { const x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b); k.push(ball(.3, '#a8685a', x * 1.02, .85 + y * 1.02, z * 1.02, 1, 1, 1, 1)); }
    k.push(box(.16, .2, .05, '#f7f1df', -.26, 1.08, -.93), box(.16, .2, .05, '#f7f1df', .26, 1.08, -.93), box(.08, .11, .06, '#15131c', -.24, 1.06, -.95), box(.08, .11, .06, '#15131c', .28, 1.06, -.95), box(.3, .05, .05, '#15131c', 0, .74, -.96));
    const r = merge(k, 'mine', 1.1); r._top = 2.5; return r;
  },
  gull() {
    const r = merge([ball(.8, '#f7f5f0', 0, .55, 0, .75, .75, 1.2), ball(.46, '#ffffff', 0, 1.05, -.36), cyl(0, .17, .34, '#ff9a3a', 0, 1.02, -.7, -1.57, 0, 0, 5), box(.07, .09, .05, '#15131c', -.13, 1.12, -.55), box(.07, .09, .05, '#15131c', .13, 1.12, -.55), box(.1, .3, .95, '#9aa6b8', -.32, .62, .12, .1), box(.1, .3, .95, '#9aa6b8', .32, .62, .12, .1), box(.06, .3, .06, '#ff9a3a', -.12, .15, 0), box(.06, .3, .06, '#ff9a3a', .12, .15, 0)], 'gull', 1.1); r._top = 1.8; return r;
  },
  maureen() {
    const r = merge([box(1.9, .16, 1.3, '#8a6a48', 0, 0, 0), box(1.9, .1, .3, '#d8443a', 0, .1, .52), ...person(0, .08, 0, { top: '#ffd21f', skin: SKIN[2], legs: '#2d3a4e' }), cyl(.5, .95, .3, '#ffd21f', 0, 1.62, .06), ball(.5, '#ffd21f', 0, 1.7, .06, 1, .8, 1, 1), box(.55, .06, .05, '#8a8f99', .62, .55, -.3), ball(.6, '#9fc0d8', .7, .7, -.3, .4, .9, .3, 1)], 'maureen', 1.3);
    arm(r, '#ffd21f', SKIN[2], -.38, .85, 0); r._top = 2.8; return r;
  },
  ingrid() {
    const r = merge([box(2.2, .3, 1.2, '#f4f0e6', 0, .05, 0), box(2.24, .1, 1.24, '#ff7a2f', 0, .2, 0), box(1.5, .1, .5, '#8a6a48', 0, .36, 0), ...person(0, .3, .05, { top: '#ff7a2f', skin: SKIN[3], legs: '#22243a', sit: 1 }), ball(.66, '#1d1518', 0, 1.62, .12, 1, .8, 1, 1), cyl(.62, .62, .14, '#f4f0e6', 0, 1.68, .08), box(3.4, .1, .1, '#c99a62', .5, .78, -.45, 0, .2, .15), box(.55, .06, .3, '#ff7a2f', 2.3, 1.05, -.8, 0, .2, .15)], 'ingrid', 1.2);
    arm(r, '#ff7a2f', SKIN[3], -.38, 1.1, .05); r._top = 2.7; return r;
  },
  vicar() {
    const r = merge([ring(1.5, .42, '#f4f0e6', 0, .15, 0), ring(1.52, .43, '#d8443a', 0, .15, 0, .02, 0, 0), ...person(0, .1, 0, { top: '#262436', skin: SKIN[1], legs: '#262436' }), cyl(.36, .36, .1, '#ffffff', 0, 1.02, 0), ball(.62, '#c9c4bc', 0, 1.42, .1, 1, .7, 1, 1), cyl(.22, .08, .3, '#fff3b8', .6, 1.05, -.15), cyl(.05, .05, .3, '#dfe8ee', .6, .78, -.15)], 'vicar', 1.3);
    arm(r, '#262436', SKIN[1], -.38, .85, 0); r._top = 2.7; return r;
  },
  kid() {
    const r = merge([...person(0, 0, 0, { top: '#e84f8a', skin: SKIN[1], legs: '#33406a' }), ball(.64, '#2a1a18', 0, 1.36, .08, 1, .8, 1, 1), ball(.3, '#2a1a18', -.34, 1.45, .1, 1, 1, 1, 1), ball(.3, '#2a1a18', .34, 1.45, .1, 1, 1, 1, 1), cyl(.5, .36, .4, '#ffd21f', .7, .2, -.2)], 'kid', .95);
    arm(r, '#e84f8a', SKIN[1], -.38, .85, 0); r._top = 1.8; return r;
  },
  // ---- boats
  fishing() {
    const k = [loft([[-4, 1.5, 1.2, 1], [-1, 1.9, 1.5, .95], [2, 1.7, 1.5, 1.05], [4.4, .7, 1.2, 1.4], [5.2, .05, .4, 1.7]], '#c8453c', '#22344e', 10, '#b08c60'),
      box(1.9, 1.8, 1.9, '#f4f0e6', 0, 1.9, .9), box(2.2, .16, 2.3, '#2f6fb0', 0, 2.86, .9), box(1.5, .55, .06, '!#ffdf96', 0, 2.2, -.08), box(.06, .55, 1.2, '!#ffdf96', -.97, 2.2, .9), box(.06, .55, 1.2, '!#ffdf96', .97, 2.2, .9), cyl(.1, .14, 3.6, '#8a6a48', 0, 3.9, 1.6), cyl(.08, .1, 2.6, '#8a6a48', 0, 2.6, -2, -.9), ball(.36, '!#ffe9ae', 0, 5.7, 1.6), box(1, .6, .8, '#c99a62', .7, 1.3, -2.6), ball(.5, '#5f8c7a', -.7, 1.3, -2.8, 1.4, .7, 1),
      ...person(-.55, .95, -1.3, { top: '#ffd21f', skin: SKIN[2], legs: '#2d3a4e' }), ball(.6, '#ffd21f', -.55, 2.6, -1.24, 1.3, .6, 1.3, 1)];
    const r = merge(k, 'fishing', 1.25); lamp(r, 0, 5.7, 1.6, 6); lamp(r, 0, 2.2, -.4, 5); return r;
  },
  rowboat() {
    const k = [loft([[-3.8, .1, .3, .7], [-2.4, .75, .7, .55], [0, 1, .8, .5], [2.4, .75, .7, .55], [3.8, .1, .3, .8]], '#f4f0e6', '#ff7a2f', 10, '#d9c6a0'), box(1.3, .75, 1.3, '#ff7a2f', 0, .85, 2), ball(.24, '!#ffe9ae', 0, 1.5, 2.3), box(5.4, .09, .09, '#c99a62', 0, 1.1, -.5), box(.7, .06, .3, '#ff7a2f', 2.9, 1.1, -.5), box(.7, .06, .3, '#ff7a2f', -2.9, 1.1, -.5),
      ...person(0, .5, -.1, { top: '#ff7a2f', skin: SKIN[3], legs: '#22243a', sit: 1 }), ball(.66, '#1d1518', 0, 1.86, 0, 1, .8, 1, 1), cyl(.02, .02, 1.4, '#ddd', -.4, 1.7, 2.6, 0, 0, 0, 4), box(.6, .36, .03, '#d8443a', -.1, 2.2, 2.6)];
    const r = merge(k, 'rowboat', 1.25); lamp(r, 0, 1.5, 2.3, 4); return r;
  },
  party() {
    const k = [loft([[-6, 2.2, 1.4, 1.2], [-2, 2.7, 1.7, 1.1], [3, 2.4, 1.7, 1.2], [6, 1, 1.3, 1.6], [7, .05, .4, 1.9]], '#f4f0e6', '#8a4a78', 10, '#d9b98a'), box(3.2, 1.6, 2.4, '#f4f0e6', 0, 2, 3), box(3.7, .16, 2.9, '#8a4a78', 0, 2.9, 3), box(2.4, .6, .06, '!#ffdf96', 0, 2.1, 1.77)];
    for (const [x, z] of [[-2, -5], [2, -5], [-2.2, 1], [2.2, 1]]) k.push(cyl(.1, .12, 3.6, '#c99a62', x, 2.8, z));
    const cols = ['!#ffe08a', '!#ff9fb8', '!#9fe8ff', '!#ffc070'];
    for (const s of [-1, 1]) for (let i = 0; i <= 12; i++) { const t = i / 12; k.push(ball(.24, cols[i % 4], s * (2 + .2 * t), 4.5 - Math.sin(t * 3.14) * .8, -5 + 6 * t, 1, 1, 1, 1)); }
    for (let i = 0; i <= 9; i++) { const t = i / 9; k.push(ball(.24, cols[(i + 1) % 4], -2 + 4 * t, 4.5 - Math.sin(t * 3.14) * .7, -5, 1, 1, 1, 1)); }
    const g = [['#ffffff', SKIN[1], -.5, -2.4], ['#22243a', SKIN[2], .5, -2.4], ['#e84f8a', SKIN[0], -1.5, -3.6], ['#7fc4b0', SKIN[3], 1.5, -3.4], ['#262436', SKIN[1], 0, -.6], ['#ffb36b', SKIN[2], -1.6, -1], ['#6a7ad8', SKIN[0], 1.6, -1.1]];
    for (const [c, s, x, z] of g) k.push(...person(x, 1.1, z, { top: c, skin: s, legs: '#333' }));
    const r = merge(k, 'party', 1.25); lamp(r, 0, 4, -3, 13); lamp(r, 0, 2.1, 1.3, 6); return r;
  },
  // ---- the sea's own
  whale(s = 1) {
    const f = [loft([[-6.4, .12, .12, .3], [-4.6, .5, .45, .1], [-2, 1.35, 1.15, 0], [1, 1.75, 1.5, 0], [3.4, 1.5, 1.3, -.05], [4.8, .8, .8, -.2], [5.3, .1, .2, -.3]], '#3f5f8a', '#cfdcea', 10),
      box(3.2, .16, 1.1, '#3f5f8a', 0, .36, -6.9), at(box(1.2, .14, .7, '#3f5f8a'), -1.7, .36, -7.3, 0, .5), at(box(1.2, .14, .7, '#3f5f8a'), 1.7, .36, -7.3, 0, -.5), at(box(2.2, .16, .8, '#38557c'), -2.1, -.5, 1.8, 0, .5, .35), at(box(2.2, .16, .8, '#38557c'), 2.1, -.5, 1.8, 0, -.5, -.35), ball(.2, '#15131c', -1.36, .25, 3.3, 1, 1, 1, 1), ball(.2, '#15131c', 1.36, .25, 3.3, 1, 1, 1, 1), box(.5, .5, .9, '#38557c', 0, 1.2, -1.6, .5)];
    return merge(f, 'whale', s);
  },
  rock(seed = 1, s = 1) {
    const k = []; const rnd = i => { const v = Math.sin(seed * 91.7 + i * 47.3) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < 4; i++) { const m = CreateIcoSphere('r', { radius: 1.6 + rnd(i) * 1.5, subdivisions: 2, flat: false }, scene); const p = m.getVerticesData('position'); for (let j = 0; j < p.length; j += 3) { const q = 1 + .3 * Math.sin(p[j] * 2.1 + seed) * Math.cos(p[j + 2] * 1.7 + i); p[j] *= q; p[j + 2] *= q; p[j + 1] *= 1.25 + rnd(i + 5) * .9; } m.setVerticesData('position', p); m.convertToFlatShadedMesh(); k.push(paint(m, ['#4a5268', '#586078', '#414a60', '#525a70'][i], (rnd(i + 9) - .5) * 4, .3, (rnd(i + 13) - .5) * 3.4)); }
    return merge(k, 'rock', s);
  },
  gulls() {
    const k = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = Math.sqrt(i) * 1.3, x = Math.cos(a) * r, z = Math.sin(a) * r; k.push(ball(.9, '#f7f5f0', x, .3, z, .8, .7, 1.25, 1), ball(.5, i % 3 ? '#e8e6e2' : '#ffffff', x + .1, .68, z + .15), box(.5, .2, .9, '#9aa6b8', x, .5, z + .1)); }
    return merge(k, 'gulls', 1.1);
  },
};

// each model is built once, then copied, so nothing hitches when it comes over the horizon
const first = {};
function copy(name, args) {
  const k = name + args.join(); if (!first[k]) { const f = build[name](...args); f.setEnabled(false); f.position.set(0, -500, 0); first[k] = f; }
  const f = first[k], m = f.clone(name); m.position.setAll(0); m.rotation.setAll(0); m._top = f._top; m.setEnabled(true); m._arm = m.getChildren(c => c.name.endsWith('arm'), true)[0]; return m;
}
export const make = Object.fromEntries(Object.keys(build).map(n => [n, (...a) => copy(n, a)]));
export const WARM = [...Object.keys(build).filter(n => !['rock', 'whale', 'kid'].includes(n)).map(n => [n]), ['whale', .62], ['whale', 1.25], ['whale', 1.2], ['whale', .6], ['cake', true], ['kid'], ...[1, 2, 3, 4, 5].map(i => ['rock', i, 1.2])];

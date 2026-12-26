import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { SHORE, ss } from './wave.js';
import { box, cyl, ball, merge, lamp, loft, mats, at, outward } from './props.js';

const Z = SHORE;
export function groundAt(x, z) {
  const d = z - Z, ax = Math.abs(x);
  let y = d < 0 ? d * .09 : d < 34 ? d * .06 : 2.04 + (d - 34) * .02;
  const start = x > 36 ? 40 : 66;
  y += ss(start, start + 95, d) * (17 + 7 * Math.sin(x * .043 + 1) + 4 * Math.sin(x * .11));
  const side = c => (1 - ss(3, 13, Math.abs(ax - c)));
  const head = Math.max(side(36), ss(100, 122, ax));
  const reach = ax > 100 ? -34 : -20;
  y += head * ss(reach, reach + 26, d) * (8 + 2.5 * Math.sin(x * .7 + z * .3) + 3 * ss(0, 60, d));
  return y;
}
function ground(scene) {
  const pos = [], col = [], idx = [];
  const c = (x, z, y, st) => {
    const d = z - Z, j = (Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1 * .05;
    const base = st > .8 ? [.66, .60, .60] : (d < 44 && y < 3.4) ? (d < 5 ? [.80, .67, .48] : [.95, .83, .60]) : y > 13 ? [.42, .62, .40] : [.52, .71, .42];
    return base.map(v => v + j);
  };
  const xs = []; for (let x = -460; x <= 460; x += Math.abs(x) < 135 ? 4 : 13) xs.push(x);
  const zs = []; for (let z = Z - 44; z <= Z + 280; z += z < Z + 90 ? 4 : 11) zs.push(z);
  const jx = (x, z) => x + Math.sin(z * 3.1 + x) * 1.1, jz = (x, z) => z + Math.sin(x * 2.3 + z) * 1.1;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
    const q = [[xs[i], zs[j]], [xs[i + 1], zs[j]], [xs[i + 1], zs[j + 1]], [xs[i], zs[j + 1]]].map(([x, z]) => { const a = jx(x, z), b = jz(x, z); return [a, groundAt(a, b), b]; });
    for (const t of [[0, 1, 2], [0, 2, 3]]) {
      const p = t.map(k => q[k]); const ys = p.map(v => v[1]); const st = (Math.max(...ys) - Math.min(...ys)) / (xs[i + 1] - xs[i]);
      const cc = c((p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][2] + p[1][2] + p[2][2]) / 3, (ys[0] + ys[1] + ys[2]) / 3, st);
      const n = pos.length / 3; for (const v of p) { pos.push(...v); col.push(...cc, 1); } idx.push(n, n + 1, n + 2);
    }
  }
  const nrm = []; VertexData.ComputeNormals(pos, idx, nrm); if (nrm[1] < 0) for (let i = 0; i < nrm.length; i++) nrm[i] *= -1;
  const vd = new VertexData(); vd.positions = pos; vd.indices = idx; vd.normals = nrm; vd.colors = col;
  const m = new Mesh('land', scene); vd.applyToMesh(m); m.material = mats().matte; m.hasVertexAlpha = false; m.isPickable = false; return m;
}
// a pitched roof, ridge running along x
function roof(w, h, d, c, x, y, z) {
  const a = w / 2, b = d / 2; const P = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-a, h, 0], [a, h, 0]];
  const T = [[0, 5, 1], [0, 4, 5], [2, 4, 3], [2, 5, 4], [0, 3, 4], [1, 5, 2]]; const pos = [], idx = [], col = []; const g = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  for (const t of T) for (const k of t) { idx.push(pos.length / 3); pos.push(...P[k]); col.push(...g, 1); }
  const nrm = []; VertexData.ComputeNormals(pos, idx, nrm); outward(pos, nrm, () => [0, h * .35, 0]); const vd = new VertexData(); vd.positions = pos; vd.indices = idx; vd.normals = nrm; vd.colors = col; vd.uvs = new Array(pos.length / 3 * 2).fill(0);
  const m = new Mesh('roof'); vd.applyToMesh(m); m.position.set(x, y, z); return m;
}

export function makeShore(scene) {
  const root = new Mesh('shore', scene); const perches = { harbour: [], beach: [], cove: [] };
  ground(scene).parent = root;
  const add = (parts, name) => { const m = merge(parts, name); m.parent = root; return m; };
  const G = (x, d) => groundAt(x, Z + d);

  // ---- harbour
  let k = []; const hx = -72;
  const quay = Z + 30; k.push(box(56, 3.4, 4, '#8b8f9c', hx, 1.1, quay), box(56, .3, 4.6, '#a9adb8', hx, 2.9, quay));
  for (let i = 0; i < 7; i++) k.push(box(4, .34, .7, '#a9adb8', hx + 12, 2.5 - i * .4, quay - 2.3 - i * .6));
  k.push(box(3, 2.6, 46, '#8b8f9c', hx - 27, .7, Z + 6), box(3.6, .3, 46, '#a9adb8', hx - 27, 2.05, Z + 6));
  const L = [hx - 27, Z - 16]; k.push(cyl(3.4, 4.6, 3, '#f7f1df', L[0], 3.6, L[1]), cyl(2.9, 3.4, 3, '#d8443a', L[0], 6.6, L[1]), cyl(2.4, 2.9, 3, '#f7f1df', L[0], 9.6, L[1]), cyl(2, 2.4, 2.6, '#d8443a', L[0], 12.4, L[1]), cyl(3, 3, .3, '#33406a', L[0], 13.8, L[1]), cyl(1.5, 1.5, 1.6, '!#fff0b0', L[0], 14.7, L[1]), cyl(0, 2.4, 1.3, '#33406a', L[0], 16.1, L[1]));
  const cols = ['#f3b0a0', '#a8d4dc', '#f7e2a0', '#c9b4e0', '#b9dcae', '#f7f1df'];
  for (let i = 0; i < 6; i++) {
    const x = hx - 21 + i * 8.6, h = 5 + (i * 7 % 3), z = Z + 41, y = 2.4; const win = '!#ffe2a0';
    k.push(box(7.4, h, 7, cols[i], x, y + h / 2, z), roof(8.2, 2.8, 8, ['#a84a42', '#4a5a7a', '#b8603e'][i % 3], x, y + h, z), box(1.3, 2.4, .2, '#33406a', x - 1.8, y + 1.2, z - 3.55), box(.9, 1.7, .9, '#8a4a42', x + 2.2, y + h + 2.3, z + .4));
    for (const [a, b] of [[1.5, 1.8], [-1.8, h - 1.4], [1.5, h - 1.4]]) k.push(box(1.5, 1.3, .12, '#ffffff', x + a, y + b, z - 3.5), box(1.2, 1, .2, (i + a > 2) ? win : '#5d7f9a', x + a, y + b, z - 3.52));
    perches.harbour.push([x - .8, y + h + 2.75, z]);
  }
  for (const [x, z, c, s] of [[hx - 14, 6, '#2f6fb0', .8], [hx + 4, 2, '#7fc4b0', .7], [hx + 19, 9, '#ffb36b', .75]]) { const b = loft([[-3, .9, .8, .9], [0, 1.2, .9, .8], [2.6, .6, .8, 1], [3.4, .05, .3, 1.2]], '#f4f0e6', c, 10, '#c9a87a'); k.push(at(b, x, G(x, z) + .1, Z + z, 0, x, .12, s * 1.3)); }
  k.push(box(1.1, 2.2, 1.1, '#d8443a', hx + 3, 4.1, quay)); add(k, 'harbour');

  // ---- the long beach
  k = []; const bz = Z + 58, by = 2.4; k.push(box(40, 13, 11, '#fbf3e4', 0, by + 6.5, bz), box(42, .7, 12.4, '#e8d3b8', 0, by + 13.2, bz), box(11, 17, 12.4, '#fff9ee', 0, by + 8.5, bz), roof(12.4, 4, 13.6, '#4a7a8a', 0, by + 17, bz), box(41, .4, 12, '#e8d3b8', 0, by + 4.3, bz), box(16, .4, 4, '#4a7a8a', 0, by + 3.6, bz - 8), box(3.2, 3, .3, '!#ffe2a0', 0, by + 1.5, bz - 6.3));
  for (const x of [-7.4, 7.4]) k.push(cyl(.4, .4, 3.6, '#ffffff', x, by + 1.8, bz - 9.6));
  for (let f = 0; f < 4; f++) for (let i = 0; i < 12; i++) { const x = -18 + i * 3.27; const mid = Math.abs(x) < 5.6; if (f === 0 && mid) continue; k.push(box(1.5, 1.8, .16, (i * 5 + f * 3) % 4 ? '#7fa8c0' : '!#ffe2a0', x, by + 2 + f * 3.1, bz - (mid ? 6.25 : 5.55)), box(1.8, .2, .4, '#ffffff', x, by + 1 + f * 3.1, bz - (mid ? 6.3 : 5.6))); }
  for (const x of [-20, 20]) k.push(cyl(3.6, 3.6, 3, '#fff9ee', x, by + 14.6, bz - 4), cyl(0, 4.6, 3, '#4a7a8a', x, by + 17.6, bz - 4));
  k.push(cyl(.14, .16, 6, '#c99a62', 0, by + 23, bz), box(2.8, 1.5, .08, '#e84f8a', 1.45, by + 25, bz));
  for (let i = 0; i < 10; i++) { const x = (i < 5 ? -31 + i * 3 : 19 + (i - 5) * 3), z = Z + 40, y = G(x, 40); k.push(box(2.3, 2.8, 2.6, cols[i % 6], x, y + 1.4, z), roof(3, 1.2, 3, '#fbf3e4', x, y + 2.8, z), box(1, 1.9, .12, '#ffffff', x, y + 1, z - 1.34)); if (i % 2 === 0) perches.beach.push([x, y + 3.9, z]); }
  perches.beach.unshift([-13, by + 13.6, bz - 3], [12, by + 13.6, bz - 3], [-8, by + 13.6, bz - 3], [16, by + 13.6, bz - 2]);
  const sc = ['#e2574c', '#2f6fb0', '#e8b83a', '#4f9e7c'];
  for (let i = 0; i < 16; i++) { const x = -26 + (i % 8) * 7.2 + (i > 7 ? 3 : 0), d = i > 7 ? 32 : 27, y = G(x, d); for (let s = 0; s < 4; s++) k.push(box(.3, .06, 2, s % 2 ? '#fbf3e4' : sc[(i * 3) % 4], x - .45 + s * .3, y + .75, Z + d, -.5)); k.push(box(1.3, .1, .1, '#c99a62', x, y + .3, Z + d - .6), box(.1, 1.3, .1, '#c99a62', x - .62, y + .6, Z + d + .3, .5), box(.1, 1.3, .1, '#c99a62', x + .62, y + .6, Z + d + .3, .5)); }
  for (let i = 0; i <= 30; i++) { const x = -30 + i * 2, sag = Math.sin((i % 10) / 10 * 3.14) * 1.2; k.push(box(.6, .7, .05, sc[i % 4], x, by + 6.4 - sag, Z + 37, 0, 0, .78)); if (i % 10 === 0) k.push(cyl(.16, .2, 6.6, '#ffffff', x, by + 3.2, Z + 37)); }
  add(k, 'beach');

  // ---- the cove
  k = []; const cx = 72, cz = Z + 41, cy = G(cx, 41) + .1; k.push(box(9, 4.6, 6.6, '#fff9ee', cx, cy + 2, cz), roof(10.4, 3.8, 8.2, '#c9a05a', cx, cy + 4.3, cz), box(1.1, 2.4, 1.1, '#a86a52', cx + 3, cy + 7.6, cz + .4), box(2, 3.3, .2, '#1b1a26', cx, cy + 1.7, cz - 3.32), box(2.4, .3, .3, '#8a6a48', cx, cy + 3.5, cz - 3.35), box(.3, 3.4, .3, '#8a6a48', cx - 1.15, cy + 1.7, cz - 3.35), box(.3, 3.4, .3, '#8a6a48', cx + 1.15, cy + 1.7, cz - 3.35));
  for (const x of [-2.9, 2.9]) k.push(box(1.7, 1.5, .14, '#ffffff', cx + x, cy + 2.3, cz - 3.3), box(1.4, 1.2, .2, '!#ffd98a', cx + x, cy + 2.3, cz - 3.32), box(1.9, .3, .5, '#8a6a48', cx + x, cy + 1.4, cz - 3.5), ball(.5, '#e84f8a', cx + x - .4, cy + 1.75, cz - 3.55, 1, 1, 1, 1), ball(.5, '#ffb36b', cx + x + .3, cy + 1.75, cz - 3.55, 1, 1, 1, 1));
  for (let i = 0; i < 9; i++) k.push(box(1.5, .1, 1, '#c9c2b0', cx + Math.sin(i * .8) * .8, G(cx, 36 - i * 2.6) + .1, Z + 36 - i * 2.6, 0, i));
  for (let i = 0; i < 12; i++) if (i < 5 || i > 6) k.push(box(.3, 1.3, .16, '#ffffff', cx - 8 + i * 1.45, G(cx, 32) + .6, Z + 32), box(1.5, .16, .1, '#ffffff', cx - 8 + i * 1.45, G(cx, 32) + .8, Z + 32));
  for (const [x, d, s] of [[-14, 47, 1], [13, 50, 1.3], [17, 44, .8]]) { const y = G(cx + x, d); k.push(cyl(.5, .7, 3 * s, '#7a5638', cx + x, y + 1.5 * s, Z + d), ball(4.6 * s, '#5f9a58', cx + x, y + 4.4 * s, Z + d, 1, .9, 1, 2), ball(3.2 * s, '#74ad62', cx + x + 1.4 * s, y + 5.4 * s, Z + d, 1, .9, 1, 2)); }
  k.push(cyl(.4, .7, 1, '#3f7f68', cx - .55 + 2.2, cy + .5, cz - 4.2), ball(.6, '#f0c39c', cx + 1.65, cy + 1.35, cz - 4.2), ball(.66, '#b8b4bc', cx + 1.65, cy + 1.5, cz - 4.1, 1, .8, 1, 1), box(.08, .1, .05, '#1b1b28', cx + 1.53, cy + 1.38, cz - 4.5), box(.08, .1, .05, '#1b1b28', cx + 1.77, cy + 1.38, cz - 4.5));
  perches.cove.push([cx - 3, cy + 8, cz], [cx, cy + 8, cz], [cx + 3, cy + 8.9, cz + .4], [cx - 1.5, cy + 8, cz], [cx + 1.4, cy + 8, cz]);
  add(k, 'cove');
  const beam = lamp(root, L[0], 14.7, L[1] - 1.4, 20);
  const lamps = [lamp(root, cx - 2.9, cy + 2.3, cz - 3.8, 8), lamp(root, cx + 2.9, cy + 2.3, cz - 3.8, 8)];
  return { root, perches, beam, lamps };
}

// The shape of Tuppence, and the sea that sits on it.
export const TAU = Math.PI * 2;
export const D = Math.PI / 180;
export const R = 226;
export const N = 240;
export const RMIN = 320;
export const RMAX = 373;

export const wrap = (a) => {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
};
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// degrees clockwise from the top : height above calm water
const PROFILE = [
  [0, 19], [8, 19], [16, 17], [20, 14], [22, -20], [32, -22], [34, -8], [36, 1], [38, -8], [42, -42],
  [60, -48], [76, -42], [81, -16], [84, 14], [87, 20], [104, 20], [108, 8], [112, -30], [125, -48],
  [140, -40], [146, -14], [149, -2], [156, 8], [163, 14], [169, 19], [179, 19], [184, 9], [188, -4],
  [190, -7], [203, -7], [205, 4], [208, 22], [220, 24], [223, 5], [226, -34], [238, -40], [242, -26],
  [245, -23], [248, -26], [252, -40], [260, -34], [263, 0], [265, 8], [267, 0], [270, -17], [281, -17],
  [285, 2], [288, 19], [291, 25], [316, 25], [319, 2], [322, -18], [331, -18], [335, 5], [338, 18],
  [345, 20], [360, 19],
];

export function height(a) {
  let d = ((a / D) % 360 + 360) % 360;
  for (let i = 1; i < PROFILE.length; i++) {
    if (d <= PROFILE[i][0]) {
      const [d0, h0] = PROFILE[i - 1];
      const [d1, h1] = PROFILE[i];
      const t = (d - d0) / (d1 - d0);
      return lerp(h0, h1, t * t * (3 - 2 * t));
    }
  }
  return 19;
}

// One ring of shallow water, pushed about by the moon's tide.
// Always stepped at a fixed rate by the scene.
export class Sea {
  constructor() {
    this.eta = new Float64Array(N);
    this.u = new Float64Array(N);
    this.eq = new Float64Array(N);
    this.energy = 0;
  }
  step(dt, pulls) {
    const { eta, u, eq } = this;
    const dx = TAU / N;
    const c2 = 2.2 * 2.2;
    for (let i = 0; i < N; i++) {
      let e = 0;
      for (const p of pulls) e += p.A * Math.cos(2 * (i * dx - p.phi));
      eq[i] = e;
    }
    let en = 0;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const grad = (eta[j] - eq[j] - eta[i] + eq[i]) / dx;
      u[i] += (-c2 * grad - 1.6 * u[i]) * dt;
      en += Math.abs(u[i]);
    }
    for (let i = 0; i < N; i++) {
      const j = (i + N - 1) % N;
      eta[i] -= ((u[i] - u[j]) / dx) * dt;
      const over = Math.abs(eta[i]) - 40;
      if (over > 0) eta[i] -= Math.sign(eta[i]) * over * 3 * dt;
    }
    this.energy = en / N;
  }
  at(a) {
    let f = (a / TAU) * N;
    f = ((f % N) + N) % N;
    const i = Math.floor(f);
    return lerp(this.eta[i], this.eta[(i + 1) % N], f - i);
  }
}

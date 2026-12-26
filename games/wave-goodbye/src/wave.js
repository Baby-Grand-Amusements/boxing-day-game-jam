// The player: one wave. Pure maths and motion, mirrored in the ocean shader.
export const W = 11;          // half width you can carry things on
export const LOW = 1.1, HIGH = 6.8;
export const SHORE = 4300;

export const wave = {
  x: 0, z: 0, h: LOW, vh: 0, vx: 0, vz: 13, tan: 0, strength: 80,
  chop: 1, load: 0, time: 0, held: false, gust: 0, tired: 0, reef: 0,
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export { clamp, ss };

export function chopAt(x, z) {
  const t = wave.time;
  const calm = 1 - ss(SHORE - 120, SHORE + 6, z);
  return wave.chop * (0.15 + 0.85 * calm) * (0.42 * Math.sin(x * .13 + z * .05 + t * .9) + 0.34 * Math.sin(z * .17 - x * .06 - t * 1.1 + 1.7)
    + 0.2 * Math.sin(x * .31 + z * .27 + t * 1.6) + 0.14 * Math.sin(x * -.43 + z * .39 - t * 1.9));
}
export function ridgeZ(u) { return wave.z - wave.tan * u - 0.012 * u * u; }
export function prof(q) { return q > 0 ? Math.exp(-(q * q) / 11.5) : Math.exp(-(q * q) / 50); }
export function env(u) { return (1 - ss(W * .85, W * 2.1, Math.abs(u))) * (1 - .16 * Math.min(u * u / (W * W), 1.6)) * (1 + .045 * Math.sin(u * .5 + wave.time * 1.7) + .03 * Math.sin(u * 1.15 - wave.time * 2.3)); }

export function heightAt(x, z) {
  const u = x - wave.x, q = z - ridgeZ(u), e = env(u);
  return chopAt(x, z) + wave.h * e * (prof(q) - 0.16 * Math.exp(-((q - 7) * (q - 7)) / 14));
}
// where a passenger sits: u along the crest, v fore and aft of it
export function seat(u, v) {
  const e = env(u), q = v - 1.3, p = prof(q);
  const curl = ss(3, 6.5, wave.h);
  const x = wave.x + u, z = ridgeZ(u) + q;
  return { x, z: z + e * p * p * wave.h * .28 * curl, y: chopAt(x, z) + wave.h * e * p };
}

// steer: -1..1, held: stand up. Returns nothing; mutates wave.
export function moveWave(dt, steer, held, limit) {
  const w = wave;
  w.time += dt; w.held = held;
  const cap = LOW + (HIGH - LOW) * clamp(w.strength / 16, 0, 1);
  let target = held ? cap : LOW;
  if (w.reef > 0 && w.h > 3) target = Math.min(target, 4);
  if (w.strength <= 0) target = .75;
  const heavy = 1 + w.load * .05, om = (held ? 3.4 : 3.9) / heavy;
  w.vh += (om * om * (target - w.h) - 2 * .72 * om * w.vh) * dt;
  w.h = clamp(w.h + w.vh * dt, .4, 8);
  const tall = clamp((w.h - LOW) / (HIGH - LOW), 0, 1.1);
  const wantZ = 13 + 11 * tall;
  w.vz += (wantZ - w.vz) * Math.min(1, dt * 1.6);
  const nimble = 3.6 - 1.7 * tall;
  let vxT = steer * (15 + 3 * tall);
  // the current gently turns you back at the edges
  if (w.x > limit && vxT > 0) vxT *= clamp(1 - (w.x - limit) / 8, -.4, 1);
  if (w.x < -limit && vxT < 0) vxT *= clamp(1 - (-limit - w.x) / 8, -.4, 1);
  const before = w.vx;
  w.vx += (vxT - w.vx) * Math.min(1, dt * nimble / Math.sqrt(heavy));
  w.ax = (w.vx - before) / Math.max(dt, .001);
  w.x += w.vx * dt; w.z += w.vz * dt;
  w.tan += (w.vx / w.vz * .8 - w.tan) * Math.min(1, dt * 5);
  const drain = (held ? .2 : -.9 * (1 - clamp(tall * 3, 0, 1))) + 3 * Math.pow(tall, 1.25) * (1 + w.load * .05) + (w.reef > 0 && w.h > 2.6 ? 9 : 0);
  w.strength = clamp(w.strength - drain * dt + w.gust * (3.5 + 8.5 * tall) * dt, 0, 100);
}

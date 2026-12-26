// The body, in grave coordinates: (0,0) is the middle of the pit, head up.
export const PIT = { w: 540, h: 716 };
export const HEAD = { x: 0, y: -196 };
export const SHOULDER = [{ x: -56, y: -122 }, { x: 56, y: -122 }];
export const HIP = [{ x: -27, y: 38 }, { x: 27, y: 38 }];
export const ARM = [80, 78];
export const LEG = [96, 94];
export const CHEST = { x: 0, y: -80 };
export const LAP = { x: 0, y: 34 };

export const freshPose = () => ({
  head: { ...HEAD, rot: 0, off: false },
  hands: [{ x: -92, y: 28, s: 1 }, { x: 92, y: 28, s: -1 }],
  feet: [{ x: -42, y: 225, s: 1 }, { x: 42, y: 225, s: -1 }],
});

export const rot = (x, y, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: x * c - y * s, y: x * s + y * c };
};
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// two-bone reach. Returns the middle joint and both angles.
export function reach(root, target, [l1, l2], sign) {
  let dx = target.x - root.x, dy = target.y - root.y;
  let d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 6, l1 + l2 - 0.5);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const a1 = base + sign * a;
  const mid = { x: root.x + Math.cos(a1) * l1, y: root.y + Math.sin(a1) * l1 };
  const end = { x: root.x + Math.cos(base) * d, y: root.y + Math.sin(base) * d };
  return { mid, end, a1, a2: Math.atan2(end.y - mid.y, end.x - mid.x) };
}

// elbows and knees like to point outwards; keep the current bend unless it's clearly worse
export function bend(root, target, lens, side, cur) {
  const out = (s) => reach(root, target, lens, s).mid.x * side;
  return out(-cur) > out(cur) + 14 ? -cur : cur;
}

export function boxDist(it, p, pad = 0) {
  const l = rot(p.x - it.x, p.y - it.y, -it.rot);
  const dx = Math.max(Math.abs(l.x) - it.w / 2 + pad, 0), dy = Math.max(Math.abs(l.y) - it.h / 2 + pad, 0);
  return Math.hypot(dx, dy);
}

export function headPoints(pose) {
  const h = pose.head;
  const f = (x, y) => { const r = rot(x, y, h.rot); return { x: h.x + r.x, y: h.y + r.y }; };
  return { crown: f(0, -34), face: f(0, 22) };
}

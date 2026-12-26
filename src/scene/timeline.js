// No three.js import here: the page itself uses this file, and 3D code must stay in its own download.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

/* One frame per data-k element, in page order.
   wide / tall: [x, y, size] on wide and narrow screens. x and y run from -1 to 1 across the screen.
   sideways: optional position for phones held sideways
   open: how far the armour plates float out (0 = closed)   plates: plate size   lean: tilt towards you   drag: visitor can spin it */
const frame = (wide, tall, open, rest = {}) => ({ wide, tall, open, plates: 1, lean: 0.25, drag: 0, ...rest });
export const FRAMES = [
  frame([-0.42, 0.17, 0.66], [0, 0.14, 0.44], 0.62, { sideways: [-0.34, 0.3, 0.56] }),
  frame([0.62, 0, 0.98], [0.35, 0.62, 0.36], 1, { lean: 0.5 }),
  frame([0.74, 0.62, 0.36], [0.62, 0.66, 0.2], 0.3),
  frame([-0.48, -0.02, 1], [0, 0.36, 0.56], 0.8),
  frame([-0.48, -0.02, 1], [0, 0.36, 0.56], 0.5),
  frame([-0.48, -0.02, 1], [0, 0.36, 0.56], 0.22),
  frame([-0.48, -0.02, 1.08], [0, 0.36, 0.6], 0),
  frame([1.7, 0.2, 0.7], [1.9, 0.4, 0.4], 0.1),
  frame([-0.46, 0, 1.3], [0, 0.44, 0.68], 1.5, { plates: 0, lean: 0.32, drag: 1 }),
  frame([-0.54, -0.36, 0.74], [0.5, 0.58, 0.3], 0.1),
];

// Shared by every 3D part. Written once per frame by Director, never through React state.
export const stage = { x: 0, y: 0, size: 1, open: 1, plates: 1, lean: 0, drag: 0, p: null, intro: 0, mx: 0, my: 0, grab: null, spin: 0, spinSpeed: 0 };

export function sample(p, narrow, sideways) {
  const i = Math.min(FRAMES.length - 2, Math.floor(p)), a = FRAMES[i], b = FRAMES[i + 1], t = ease(p - i);
  const spot = (f) => (!narrow ? f.wide : (sideways && f.sideways) || f.tall), from = spot(a), to = spot(b);
  ["x", "y", "size"].forEach((n, j) => { stage[n] = mix(from[j], to[j], t); });
  for (const n of ["open", "plates", "lean", "drag"]) stage[n] = mix(a[n], b[n], t);
}

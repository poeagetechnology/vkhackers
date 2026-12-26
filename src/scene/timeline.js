// No three.js import here: the page itself uses this file, and 3D code must stay in its own download.
export const PIN_COUNT = 6;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

/* One keyframe per page section, in order.
   cam / look: camera position and target    side: +1 puts the object left, -1 right
   open: shell apart   glass: shell see-through   set: pins picked   pick: pick inserted
   key: key travel (0 = fully in)   lift: key height   turn: quarter turn
   drop: lock leaves   spin: key can spin   glow: light behind the object */
const frame = (cam, look, side, rest = {}) => ({ cam, look, side, open: 0, glass: 0, set: 0, pick: 0, key: 16, lift: 0, turn: 0, drop: 0, spin: 0, glow: 1, ...rest });

export const FRAMES = [
  frame([8.8, 4.3, 13.6], [0, 1.1, 0], -1.1),
  frame([13.5, 4.6, 9.5], [0, 1.1, 0.7], 1, { open: 0.13, glass: 1 }),
  ...Array.from({ length: PIN_COUNT }, (_, i) =>
    frame([14.8 - (i % 2) * 0.9, 3 + (i % 3) * 0.9, 3.4 - i * 1.2], [0, 1.55, 0.5 - i * 0.12], 1, { open: 1, glass: 1, set: i + 1, pick: 1 })),
  frame([16.5, 2.8, 4], [0, 1.4, 2.3], 1, { open: 1, glass: 1, set: 6, key: 0 }),
  frame([3.6, 5.2, 18.5], [0, 1.1, 1.6], -1, { set: 6, key: 0, turn: 1 }),
  frame([7, 2, 17], [0, 1, 0], -1, { set: 6, key: 9, lift: 12, drop: 1, glow: 0 }),
  frame([21, 1.6, 10.6], [0, 0, 8.6], 1, { set: 6, key: 6, drop: 1, spin: 1 }),
  frame([-6, 4.6, 18], [0, 1, 1.8], -1, { set: 6, key: 0, turn: 1 }),
];
const NAMES = Object.keys(FRAMES[0]).filter((n) => n !== "cam" && n !== "look");

// Shared by every 3D part. Written once per frame by Director, never through React state.
export const stage = { ...FRAMES[0], cam: [...FRAMES[0].cam], look: [...FRAMES[0].look], p: null, intro: 0, speed: 0, mx: 0, my: 0, small: false, grab: null, spin: 0, spinSpeed: 0, keySpin: 0 };

export function sample(p) {
  const i = Math.min(FRAMES.length - 2, Math.floor(p)), a = FRAMES[i], b = FRAMES[i + 1], t = ease((p - i - 0.12) / 0.76);
  for (const n of NAMES) stage[n === "spin" ? "keySpin" : n] = mix(a[n], b[n], t);
  for (let n = 0; n < 3; n++) { stage.cam[n] = mix(a.cam[n], b.cam[n], t); stage.look[n] = mix(a.look[n], b.look[n], t); }
}

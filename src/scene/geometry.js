import * as T from "three";
import { PIN_COUNT } from "./timeline.js";

export const BOW = 5.35;
export const pinZ = (i) => 2.1 - i * 0.85;
export const PIN_LENGTHS = [0.72, 0.93, 0.6, 0.85, 0.66, 0.9];
export const CUTS = PIN_LENGTHS.map((l) => 1 - l); // pin height when its top meets the edge of the plug

const extrude = (shape, depth, bevel = 0.035) =>
  new T.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 64 }).translate(0, 0, bevel);
const trace = (path, points, ox = 0) => { points.forEach(([x, y], i) => (i ? path.lineTo(x + ox, y) : path.moveTo(x + ox, y))); path.closePath(); return path; };

const R = 1.7, B = 1.03, W = 0.8, G = 0.34, SHOULDER = Math.atan2(1.5, W);

export function housingHalf() {
  const s = new T.Shape(), a = Math.acos(G / B), y = Math.sin(a) * B;
  s.moveTo(G, y); s.lineTo(G, 4.1); s.lineTo(W - 0.25, 4.1); s.quadraticCurveTo(W, 4.1, W, 3.85); s.lineTo(W, 1.5);
  s.absarc(0, 0, R, SHOULDER, -Math.acos(G / R), true); s.lineTo(G, -y); s.absarc(0, 0, B, -a, a, false);
  return extrude(s, 5.7);
}
export function facePlate() {
  const s = new T.Shape();
  s.moveTo(W, 1.5); s.lineTo(W, 3.85); s.quadraticCurveTo(W, 4.1, W - 0.25, 4.1); s.lineTo(-W + 0.25, 4.1); s.quadraticCurveTo(-W, 4.1, -W, 3.85); s.lineTo(-W, 1.5);
  s.absarc(0, 0, R, Math.PI - SHOULDER, SHOULDER + Math.PI * 2, false);
  s.holes.push(new T.Path().absarc(0, 0, B, 0, Math.PI * 2, true));
  return extrude(s, 0.3, 0.05);
}
export function plugHalf() {
  const s = new T.Shape(), a = Math.acos(0.3);
  s.moveTo(0.3, -Math.sin(a)); s.absarc(0, 0, 1, -a, a, false); s.closePath();
  return extrude(s, 5.7);
}
export function plugDisc() {
  const s = new T.Shape(); s.absarc(0, 0, 1, 0, Math.PI * 2, false);
  s.holes.push(trace(new T.Path(), [[-.16, -.8], [-.16, -.2], [-.25, -.12], [-.25, .08], [-.16, .16], [-.16, .68], [.16, .68], [.16, .3], [.24, .22], [.24, .04], [.16, -.04], [.16, -.8]]));
  return extrude(s, 0.36, 0.05);
}
export const keyPin = (l) =>
  new T.LatheGeometry([[0, 0], [.09, 0], [.26, .13], [.26, l - .03], [.23, l], [0, l]].map(([x, y]) => new T.Vector2(x, y)), 40);

class Coil extends T.Curve {
  getPoint(t, o = new T.Vector3()) { const a = t * Math.PI * 16; return o.set(Math.cos(a) * 0.2, t, Math.sin(a) * 0.2); }
}
export const spring = () => new T.TubeGeometry(new Coil(), 260, 0.032, 8);

// Height of the key's cut edge at lock position z when the key is fully in.
export function keyTop(z) {
  if (z > 2.75) return 0.6;
  if (z < -2.95) return -1;
  let y = 0.6;
  for (let i = 0; i < PIN_COUNT; i++) y = Math.min(y, CUTS[i] + Math.max(0, Math.abs(z - pinZ(i)) - 0.13) * 1.25);
  return Math.min(y, (z + 2.95) * 1.3 - 0.35);
}
export function vkKey() {
  const s = new T.Shape(), x = (z) => -z;
  s.moveTo(x(3.15), 0.6);
  for (let z = 2.75; z > -2.94; z -= 0.05) s.lineTo(x(z), keyTop(z));
  for (const [z, y] of [[-2.93, -.42], [-2.6, -.74], [3.15, -.74], [3.15, -.95], [3.5, -.95], [3.5, -1.05]]) s.lineTo(x(z), y);
  s.quadraticCurveTo(x(3.5), -1.55, x(4), -1.55); s.lineTo(x(6.7), -1.55); s.quadraticCurveTo(x(7.2), -1.55, x(7.2), -1.05);
  s.lineTo(x(7.2), 1.05); s.quadraticCurveTo(x(7.2), 1.55, x(6.7), 1.55); s.lineTo(x(4), 1.55); s.quadraticCurveTo(x(3.5), 1.55, x(3.5), 1.05);
  s.lineTo(x(3.5), 0.82); s.lineTo(x(3.15), 0.82); s.closePath();
  s.holes.push(trace(new T.Path(), [[0, .95], [.45, .95], [.78, -.25], [1.11, .95], [1.56, .95], [1, -.95], [.56, -.95]], -6.95));
  s.holes.push(trace(new T.Path(), [[0, .95], [.42, .95], [.42, .22], [.95, .95], [1.48, .95], [.8, .08], [1.52, -.95], [1, -.95], [.42, -.12], [.42, -.95], [0, -.95]], -5.22));
  return extrude(s, 0.27, 0.03).translate(BOW, 0, -0.135).rotateY(Math.PI / 2);
}
export const pickRod = () =>
  new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [0, -.12, .03], [0, -.36, .2], [0, -.42, .6], [0, -.42, 3], [0, -.42, 7]].map((p) => new T.Vector3(...p))), 90, 0.065, 12);

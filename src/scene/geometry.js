import * as T from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";

const ring = (count, radius, y, turn = 0) =>
  Array.from({ length: count }, (_, i) => { const a = ((i + turn) / count) * Math.PI * 2; return new T.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius); });

// A brilliant-cut diamond: flat table, crown, girdle, pavilion and point.
export const diamond = () => new ConvexGeometry([
  ...ring(8, 0.8, 0.66), ...ring(8, 1.17, 0.42, 0.5), ...ring(16, 1.42, 0.09), ...ring(16, 1.42, 0), ...ring(8, 0.68, -0.86, 0.5), new T.Vector3(0, -1.62, 0),
]);

// Sixteen armour plates that follow the diamond's shape: eight above, eight below.
export function armour() {
  const SIDES = 8, top = ring(SIDES, 0.92, 1.02), middle = ring(SIDES, 1.86, 0.12), low = ring(SIDES, 0.42, -1.86), plates = [];
  const plate = (corners, row, i) => {
    const centre = corners.reduce((s, c) => s.add(c), new T.Vector3()).multiplyScalar(1 / corners.length);
    const normal = new T.Vector3().crossVectors(corners[1].clone().sub(corners[0]), corners[3].clone().sub(corners[0])).normalize();
    if (normal.dot(centre) < 0) normal.negate();
    const at = (c, shrink, depth) => c.clone().sub(centre).multiplyScalar(shrink).addScaledVector(normal, depth);
    // three layers give each plate a bevelled edge that catches light
    const points = corners.flatMap((c) => [at(c, 0.9, 0), at(c, 0.965, -0.045), at(c, 0.95, -0.15)]);
    plates.push({ geometry: new ConvexGeometry(points), centre, normal, row, i, order: (i + row * 0.5) / SIDES });
  };
  for (let i = 0; i < SIDES; i++) {
    const n = (i + 1) % SIDES;
    plate([top[i], top[n], middle[n], middle[i]], 0, i);
    plate([middle[i], middle[n], low[n], low[i]], 1, i);
  }
  return plates;
}

// Painted studio the diamond refracts: bright softboxes, brand blues and dark gaps for sparkle.
export function studio() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const g = c.getContext("2d"), box = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#ffffff"); sky.addColorStop(0.45, "#c9d4ff"); sky.addColorStop(0.7, "#5a6cff"); sky.addColorStop(1, "#1a2bd8");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 8; i++) {
    const x = i * 128;
    box("#0a0f2c", x + 6, 70 + (i % 3) * 30, 20, 250); box("#2236ff", x + 34, 120, 30 + (i % 2) * 16, 210);
    box("#ffffff", x + 78, 40 + (i % 2) * 60, 30, 210); box(i % 2 ? "#7fe0ff" : "#aab6ff", x + 112, 180, 12, 170);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.mapping = T.EquirectangularReflectionMapping; t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.minFilter = T.LinearFilter;
  return t;
}
export function softShadow() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(10,15,44,.42)"); r.addColorStop(0.5, "rgba(10,15,44,.13)"); r.addColorStop(1, "rgba(10,15,44,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

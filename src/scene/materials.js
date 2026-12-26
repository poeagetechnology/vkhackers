import * as T from "three";

// Fine machining lines, drawn once on a small canvas and used for bump and roughness.
function brushed() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"); g.fillStyle = "#c8c8c8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = 165 + Math.random() * 90; g.fillStyle = `rgba(${v},${v},${v},.35)`;
    g.fillRect(Math.random() * 256 - 60, Math.random() * 256, 60 + Math.random() * 200, 1);
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.5, 1.6); t.anisotropy = 8;
  return t;
}
const lines = brushed();
const metal = (color, roughness, machined, extra) =>
  new T.MeshPhysicalMaterial({ color, roughness, metalness: 1, ...(machined && { roughnessMap: lines, bumpMap: lines, bumpScale: 0.05 }), ...extra });

export const steel = metal("#cfccca", 0.42, true);
export const dull = metal("#8d8683", 0.6, true);
export const brass = metal("#e0a94e", 0.38, true);
export const gold = metal("#f0bd62", 0.22, false, { clearcoat: 0.6, clearcoatRoughness: 0.12 });
export const keyGold = metal("#f2bf66", 0.24, false, { clearcoat: 0.5, clearcoatRoughness: 0.15 });
export const chrome = metal("#f2f0ee", 0.1);
export const handle = new T.MeshPhysicalMaterial({ color: "#cb2510", roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 });

// These two change from metal to glass while scrolling.
export const shellSteel = steel.clone(), shellBrass = brass.clone();
shellSteel.userData = { solid: 0.42, bump: 0.05, tint: new T.Color("#cfccca"), clear: new T.Color("#ffffff") };
shellBrass.userData = { solid: 0.38, bump: 0.05, tint: new T.Color("#e0a94e"), clear: new T.Color("#ffd89a") };
for (const m of [shellSteel, shellBrass]) Object.assign(m, { ior: 1.22, thickness: 0.2, specularIntensity: 1 });

export function setGlass(m, g) {
  const u = m.userData;
  m.metalness = 1 - g; m.transmission = g < 0.01 ? 0 : g;
  m.roughness = T.MathUtils.lerp(u.solid, 0.04, g); m.bumpScale = u.bump * (1 - g);
  m.color.lerpColors(u.tint, u.clear, g);
}

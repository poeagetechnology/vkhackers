import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { armour, diamond, softShadow, studio } from "./geometry.js";
import { diamondMaterial } from "./diamondMaterial.js";
import { clamp, ease, stage } from "./timeline.js";

const ink = new T.MeshPhysicalMaterial({ color: "#3a47b8", metalness: 0.85, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
const silver = new T.MeshPhysicalMaterial({ color: "#dfe3f2", metalness: 1, roughness: 0.2 });
const blue = new T.MeshPhysicalMaterial({ color: "#2236ff", metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 });
const paint = (p) => (p.row ? (p.i % 2 ? silver : p.i % 4 ? blue : ink) : p.i % 4 === 1 ? blue : p.i % 4 === 3 ? ink : silver);

export default function Diamond({ simple }) {
  const place = useRef(null), turn = useRef(null), gem = useRef(null), shadow = useRef(null), plates = useRef([]);
  const { stone, glass, parts, dark } = useMemo(() => { const stone = diamond(); return { stone, glass: diamondMaterial(stone, studio(), simple), parts: armour(), dark: softShadow() }; }, [simple]);

  useFrame(({ clock, viewport }) => {
    const t = clock.elapsedTime, start = 1 - ease(stage.intro), size = stage.size * (1 - start * 0.35), bob = Math.sin(t * 0.9) * 0.07;
    place.current.position.set((stage.x * viewport.width) / 2, (stage.y * viewport.height) / 2 + bob, 0); place.current.scale.setScalar(size);
    const free = t * 0.16 + scrollY * 0.0012 - start * 2.4;
    turn.current.rotation.set(stage.lean + stage.my * 0.22, free + stage.spin + stage.mx * 0.45, stage.mx * -0.08);
    gem.current.rotation.y = -t * 0.3;
    parts.forEach((p, i) => {
      const m = plates.current[i], out = ease(clamp((stage.open + start * 1.4) * 1.5 - p.order * 0.5, 0, 1)) + Math.max(0, stage.open + start - 1);
      m.position.copy(p.centre).addScaledVector(p.normal, out * 1.35 + (out ? Math.sin(t * 1.2 + i * 1.7) * 0.05 * out : 0));
      m.rotation.set(out * Math.sin(i * 2.1) * 0.7, out * Math.cos(i * 1.3) * 0.6, 0);
      m.scale.setScalar(Math.max(0.001, stage.plates)); m.visible = stage.plates > 0.01;
    });
    shadow.current.position.y = -2.75 - bob; shadow.current.scale.set(4.6 + stage.open, 0.62, 1); shadow.current.material.opacity = 0.85 - stage.open * 0.35;
  });

  return (
    <group ref={place}>
      <mesh ref={shadow}><planeGeometry /><meshBasicMaterial map={dark} transparent depthWrite={false} toneMapped={false} /></mesh>
      <group ref={turn}>
        <mesh ref={gem} geometry={stone} material={glass} />
        {parts.map((p, i) => <mesh key={i} ref={(m) => { if (m) plates.current[i] = m; }} geometry={p.geometry} material={paint(p)} castShadow receiveShadow />)}
      </group>
    </group>
  );
}

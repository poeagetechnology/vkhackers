import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { BOW, CUTS, keyTop, pickRod, pinZ, vkKey } from "./geometry.js";
import { chrome, gold, handle, keyGold } from "./materials.js";
import { PIN_COUNT, clamp, ease, mix, stage } from "./timeline.js";

export function VKKey() {
  const ref = useRef(null), shape = useMemo(vkKey, []);
  useFrame(({ clock }) => {
    const k = ref.current, s = stage.keySpin;
    k.visible = stage.key < 15.5;
    k.position.set(0, stage.lift + s * Math.sin(clock.elapsedTime * 1.1) * 0.12, BOW + stage.key);
    // spins about its own middle, so shift the pivot from the bow to the centre of the key
    const a = s * (stage.spin + stage.mx * 0.3 + 0.2);
    k.rotation.set(0, a, (-stage.turn * Math.PI) / 2);
    if (s) { k.position.x += Math.sin(a) * 3.2 * s; k.position.z += (Math.cos(a) - 1) * 3.2 * s; }
  });
  return <mesh ref={ref} geometry={shape} material={keyGold} castShadow receiveShadow />;
}

export function Pick() {
  const ref = useRef(null), rod = useMemo(pickRod, []);
  useFrame(() => {
    const f = clamp(stage.set - 1, 0, PIN_COUNT - 1), j = Math.floor(f), r = f - j, next = Math.min(PIN_COUNT - 1, j + 1), on = r > 0.6 ? next : j;
    const lift = Math.max(mix(-0.25, CUTS[on], ease(stage.set - on)), stage.key < 8 ? keyTop(pinZ(on) - stage.key) : -1);
    const dip = r > 0 && r < 0.6 ? Math.sin((r / 0.6) * Math.PI) * 0.35 : 0; // ducks under the wall between pins
    ref.current.visible = stage.pick > 0.02;
    ref.current.position.set(0, Math.max(-0.32, lift - 0.07 - dip), mix(pinZ(j), pinZ(next), ease(r * 1.6)) + (1 - stage.pick) * 11);
  });
  return (
    <group ref={ref}>
      <mesh geometry={rod} material={chrome} castShadow />
      <mesh material={handle} rotation-x={Math.PI / 2} position={[0, -0.42, 8.6]} castShadow><capsuleGeometry args={[0.24, 3.4, 8, 24]} /></mesh>
    </group>
  );
}

const seen = new T.Vector3();

// Brass filings that hang in the air, fly out as the lock opens and drift past while scrolling.
export function Filings({ count }) {
  const ref = useRef(null), o = useMemo(() => new T.Object3D(), []);
  const bits = useMemo(() => Array.from({ length: count }, () => {
    const a = Math.random() * 6.283, r = 2.5 + Math.random() * 5;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: Math.random() * 14, s: 0.02 + Math.random() ** 3 * 0.05, k: 0.4 + Math.random(), r: Math.random() * 6 };
  }), [count]);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime, middle = stage.small ? 0 : -stage.side * 0.43, push = 0.55 + ease(stage.intro) * 0.45 + stage.speed * 0.12;
    bits.forEach((b, i) => {
      o.position.set(b.x * push, ((((b.y + stage.p * 2.2 * b.k + t * 0.12 * b.k) % 14) + 14) % 14) - 6, b.z * push + stage.look[2]);
      // fade out near the text column so nothing floats over the words
      const near = stage.small ? 1 : clamp((0.62 - Math.abs(seen.copy(o.position).project(camera).x - middle)) / 0.2), size = b.s * stage.glow * near;
      o.rotation.set(b.r + t * b.k, b.r * 2 + t * 0.6, stage.p * b.k * 3);
      o.scale.set(size, size * 0.35, size * 2); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, count]} material={gold} frustumCulled={false}><octahedronGeometry args={[1, 0]} /></instancedMesh>;
}

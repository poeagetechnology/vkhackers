import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import Backdrop from "./Backdrop.jsx";
import Director from "./Director.jsx";
import Lock from "./Lock.jsx";
import { Filings, Pick, VKKey } from "./Tools.jsx";

const small = innerWidth <= 820, still = matchMedia("(prefers-reduced-motion:reduce)").matches;

export default function Stage() {
  const top = Math.min(devicePixelRatio, small ? 1.6 : 1.8);
  const [dpr, setDpr] = useState(top);
  return (
    <div id="stage" aria-hidden="true">
      <Canvas shadows="percentage" dpr={dpr} frameloop={still ? "demand" : "always"} camera={{ fov: 32, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: "high-performance" }} style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => { gl.toneMappingExposure = 1.08; if (small) gl.transmissionResolutionScale = 0.5; }}>
        {/* lowers the resolution on slower devices to keep scrolling smooth */}
        {!still && <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.9, d - 0.3))} onIncline={() => setDpr((d) => Math.min(top, d + 0.3))} flipflops={3} />}
        <Director />
        <Backdrop />
        <directionalLight color="#fff1df" intensity={3} position={[9, 13, 9]} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03}>
          <orthographicCamera attach="shadow-camera" args={[-9, 9, 9, -9, 1, 45]} />
        </directionalLight>
        <directionalLight color="#ff4a2a" intensity={1.6} position={[-8, 2, -7]} />
        <Environment resolution={256} frames={1} environmentIntensity={1}>
          <color attach="background" args={["#92959a"]} />
          <Lightformer intensity={5} position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[14, 5, 1]} />
          <Lightformer intensity={3.5} position={[9, 3, 6]} rotation-y={-Math.PI / 2} scale={[3, 9, 1]} />
          <Lightformer intensity={2} position={[8, 1, -6]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#fff0dc" />
          <Lightformer intensity={3} position={[-9, 2, 3]} rotation-y={Math.PI / 2} scale={[5, 6, 1]} color="#ffe9dc" />
          <Lightformer intensity={2.2} position={[1, 1, 12]} rotation-y={Math.PI} scale={[3, 8, 1]} />
        </Environment>
        <Lock /><Pick /><VKKey />
        <Filings count={small ? 14 : 40} />
      </Canvas>
    </div>
  );
}

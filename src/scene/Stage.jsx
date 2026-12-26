import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import Director from "./Director.jsx";
import Diamond from "./Diamond.jsx";

const small = innerWidth < 900, still = matchMedia("(prefers-reduced-motion:reduce)").matches;

export default function Stage() {
  const top = Math.min(devicePixelRatio, small ? 1.6 : 1.8);
  const [dpr, setDpr] = useState(top);
  return (
    <div id="stage" aria-hidden="true">
      <Canvas shadows="percentage" dpr={dpr} frameloop={still ? "demand" : "always"} camera={{ fov: 30, position: [0, 0, 14], near: 1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} style={{ pointerEvents: "none" }}>
        {/* lowers the resolution on slower devices to keep scrolling smooth */}
        {!still && <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.9, d - 0.3))} onIncline={() => setDpr((d) => Math.min(top, d + 0.3))} flipflops={3} />}
        <Director />
        <directionalLight intensity={2.6} position={[5, 9, 8]} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} shadow-normalBias={0.02}>
          <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 1, 30]} />
        </directionalLight>
        <directionalLight color="#6f80ff" intensity={2.4} position={[-7, -3, 3]} />
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#c3c9e2"]} />
          <Lightformer intensity={5} position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
          <Lightformer intensity={4} position={[7, 2, 6]} rotation-y={-Math.PI / 2} scale={[3, 9, 1]} />
          <Lightformer intensity={3} position={[-8, 1, 4]} rotation-y={Math.PI / 2} scale={[4, 7, 1]} color="#b9c3ff" />
          <Lightformer intensity={2.5} position={[0, -7, 3]} rotation-x={-Math.PI / 2} scale={[9, 3, 1]} color="#4a5cff" />
        </Environment>
        <Diamond simple={small} />
      </Canvas>
    </div>
  );
}

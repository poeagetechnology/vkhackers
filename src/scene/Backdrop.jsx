import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { bands } from "./Director.jsx";
import { stage } from "./timeline.js";

const TONES = { red: new T.Color("#cb2510"), dark: new T.Color("#170706"), bone: new T.Color("#f4ede6") };

// Full-screen shader behind everything. Section colours meet in a liquid edge that moves with scroll speed.
export default function Backdrop() {
  const [geometry, material] = useMemo(() => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = new T.ShaderMaterial({
      depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: {
        uEdge: { value: [1e6, 1e6, 1e6] }, uTone: { value: [0, 1, 2, 3].map(() => new T.Color()) },
        uSize: { value: new T.Vector2(1, 1) }, uTime: { value: 0 }, uWave: { value: 0 }, uGlow: { value: new T.Vector3() },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy,1.,1.); }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uEdge[3], uTime, uWave; uniform vec3 uTone[4], uGlow; uniform vec2 uSize;
        void main(){
          float x = vUv.x*6.2832, y = (1.-vUv.y)*uSize.y;
          float wave = (sin(x*.8+uTime*.9)+.55*sin(x*1.9-uTime*1.4)+.25*sin(x*4.1+uTime*2.1))*uWave;
          vec3 c = uTone[0];
          for(int i=0;i<3;i++) c = mix(c, uTone[i+1], smoothstep(-1.,1., y+wave-uEdge[i]));
          vec2 d = (vUv-uGlow.xy)*vec2(uSize.x/uSize.y,1.);
          float g = exp(-dot(d,d)*7.)*uGlow.z;
          c = c*(1.+.45*g)+vec3(.03,.006,.004)*g;
          c += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.003;
          gl_FragColor = vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    });
    return [g, m];
  }, []);

  useFrame(({ size, clock }) => {
    if (!bands.length) return;
    const u = material.uniforms, top = scrollY;
    let i = 0; while (i < bands.length - 1 && bands[i + 1].top + 90 < top) i++;
    for (let n = 0; n < 4; n++) {
      const b = bands[Math.min(i + n, bands.length - 1)];
      u.uTone.value[n].copy(TONES[b.tone]);
      if (n) u.uEdge.value[n - 1] = i + n < bands.length ? b.top - top : 1e6;
    }
    u.uSize.value.set(size.width, size.height); u.uTime.value = clock.elapsedTime;
    u.uWave.value = stage.speed * (stage.small ? 14 : 42);
    u.uGlow.value.set(0.5 - stage.side * 0.215, 0.5, stage.small ? 0 : stage.glow);
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={-10} />;
}

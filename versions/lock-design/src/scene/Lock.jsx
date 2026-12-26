import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { NAME } from "../content.js";
import { CUTS, PIN_LENGTHS, facePlate, housingHalf, keyPin, keyTop, pinZ, plugDisc, plugHalf, spring } from "./geometry.js";
import { brass, chrome, dull, gold, setGlass, shellBrass, shellSteel, steel } from "./materials.js";
import { PIN_COUNT, clamp, ease, mix, stage } from "./timeline.js";

const Part = (p) => <mesh castShadow receiveShadow {...p} />;
const Block = ({ size, ...p }) => <Part {...p}><boxGeometry args={size} /></Part>;

// The company name, stamped into the side of the housing.
function Stamp(props) {
  const [map, setMap] = useState(null);
  useEffect(() => {
    let live = true, texture;
    document.fonts.load("800 100px 'Anybody Variable'").catch(() => {}).then(() => {
      if (!live) return;
      const c = document.createElement("canvas"); c.width = 1024; c.height = 160;
      const g = c.getContext("2d"); g.font = "800 118px 'Anybody Variable',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.font = `800 ${Math.min(118, 118 * 980 / g.measureText(NAME).width)}px 'Anybody Variable',sans-serif`; g.fillText(NAME, 512, 84);
      texture = new T.CanvasTexture(c); texture.anisotropy = 8; setMap(texture);
    });
    return () => { live = false; texture?.dispose(); };
  }, []);
  return map && <mesh {...props}><planeGeometry args={[4.6, 0.72]} /><meshStandardMaterial map={map} transparent color="#2a1c18" metalness={0.6} roughness={0.55} polygonOffset polygonOffsetFactor={-2} /></mesh>;
}

function Pins({ plug }) {
  const low = useRef([]), high = useRef([]), coil = useRef([]);
  const shapes = useMemo(() => PIN_LENGTHS.map(keyPin), []), coilShape = useMemo(spring, []);
  useFrame(() => {
    PIN_LENGTHS.forEach((l, i) => {
      let y = mix(-0.25, CUTS[i], ease(stage.set - i));
      if (stage.key < 8 && !stage.drop) y = Math.max(y, Math.min(0.6, keyTop(pinZ(i) - stage.key))); // the key pushes pins up as it passes
      const top = Math.max(y + l, stage.turn > 0.01 ? 1 : -9);
      low.current[i].position.y = y; high.current[i].position.y = top + 0.55;
      coil.current[i].position.y = top + 1.1; coil.current[i].scale.y = Math.max(0.1, 2.84 - top);
    });
    for (const m of low.current) m.parent.rotation.z = plug.current.rotation.z;
  });
  return (
    <>
      <group>{shapes.map((g, i) => <Part key={i} ref={(m) => { if (m) low.current[i] = m; }} geometry={g} material={gold} position-z={pinZ(i)} />)}</group>
      {shapes.map((_, i) => (
        <group key={i} position-z={pinZ(i)}>
          <Part ref={(m) => { if (m) high.current[i] = m; }} material={chrome}><cylinderGeometry args={[0.26, 0.26, 1.1, 40]} /></Part>
          <Part ref={(m) => { if (m) coil.current[i] = m; }} geometry={coilShape} material={dull} />
        </group>
      ))}
    </>
  );
}

export default function Lock() {
  const all = useRef(null), plug = useRef(null), shell = useRef(null), plugShell = useRef(null), face = useRef(null), disc = useRef(null), frames = useRef(0);
  const g = useMemo(() => ({ half: housingHalf(), face: facePlate(), plug: plugHalf(), disc: plugDisc() }), []);

  useFrame(() => {
    const { open, drop, turn, glass, intro } = stage, start = 1 - ease(intro);
    all.current.position.y = -16 * drop * drop; all.current.visible = drop < 0.97;
    const slide = ease(open * 2) + start, fall = ease(open * 2 - 1);
    [[shell, 3], [plugShell, 1.7]].forEach(([r, x]) => { r.current.position.set(x * slide, -15 * fall, 0); r.current.rotation.z = -0.5 * fall; r.current.visible = fall < 0.97; });
    const burst = Math.sin(Math.PI * clamp(open)) + start * 1.4;
    face.current.position.z = burst * 2.1; disc.current.position.z = 2.74 + burst * 1.05;
    plug.current.rotation.z = (-turn * Math.PI) / 2;
    // Show glass faintly for the first frames so its shader is compiled before anyone scrolls to it.
    const g = frames.current++ < 4 ? 0.02 : glass;
    setGlass(shellSteel, g); setGlass(shellBrass, g);
    shell.current.children[0].castShadow = plugShell.current.children[0].castShadow = glass < 0.5;
  });

  return (
    <group ref={all}>
      <Part geometry={g.half} material={steel} rotation-y={Math.PI} position-z={2.7} />
      <Stamp position={[-0.806, 2.75, -0.15]} rotation-y={-Math.PI / 2} />
      <group ref={shell}><Part geometry={g.half} material={shellSteel} position-z={-3} /><Stamp position={[0.806, 2.75, -0.15]} rotation-y={Math.PI / 2} /></group>
      <group ref={face}><Part geometry={g.face} material={steel} position-z={2.72} /></group>
      <Block size={[0.68, 0.16, 5.6]} position={[0, 4.02, -0.15]} material={steel} />
      <Block size={[0.68, 0.6, 5.6]} position={[0, -1.36, -0.15]} material={dull} />
      {Array.from({ length: PIN_COUNT + 1 }, (_, i) => <Block key={i} size={[0.68, 2.9, 0.2]} position={[0, 2.55, pinZ(i) + 0.425]} material={dull} />)}
      <group ref={plug}>
        <Part geometry={g.plug} material={brass} rotation-y={Math.PI} position-z={2.7} />
        <group ref={plugShell}><Part geometry={g.plug} material={shellBrass} position-z={-3} /></group>
        <Part ref={disc} geometry={g.disc} material={brass} />
        <Block size={[0.6, 0.12, 5.6]} position={[0, -0.88, -0.15]} material={brass} />
        {Array.from({ length: PIN_COUNT + 1 }, (_, i) => <Block key={i} size={[0.6, 0.24, 0.2]} position={[0, 0.8, pinZ(i) + 0.425]} material={brass} />)}
      </group>
      <Pins plug={plug} />
    </group>
  );
}

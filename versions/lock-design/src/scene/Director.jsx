import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { clamp, ease, mix, sample, stage } from "./timeline.js";

const calm = matchMedia("(prefers-reduced-motion:reduce)");
const v = new T.Vector3(), q = new T.Vector3();
export const bands = []; // section edges on the page: { top, height }

// Turns scroll position into camera and scene state, once per frame, before every other part.
export default function Director() {
  const { camera, size, invalidate } = useThree();
  const fill = useRef(null), dom = useRef({ blocks: [], sheet: null }), pointer = useRef([0, 0]), lastY = useRef(scrollY);

  useEffect(() => {
    dom.current = { blocks: [...document.querySelectorAll(".scene .txt")], sheet: document.getElementById("sheet") };
    const measure = () => {
      bands.length = 0;
      for (const s of document.querySelectorAll("[data-k]")) { const r = s.getBoundingClientRect(); bands.push({ top: r.top + scrollY, height: r.height }); }
      invalidate();
    };
    const move = (e) => { if (e.pointerType === "mouse" && !calm.matches) pointer.current = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; };
    const redraw = () => invalidate();
    const seen = new ResizeObserver(measure); seen.observe(document.body);
    measure();
    addEventListener("resize", measure); addEventListener("pointermove", move, { passive: true }); addEventListener("scroll", redraw, { passive: true });
    return () => { seen.disconnect(); removeEventListener("resize", measure); removeEventListener("pointermove", move); removeEventListener("scroll", redraw); };
  }, [invalidate]);

  useFrame((_, delta) => {
    if (bands.length < 2) return;
    const dt = Math.min(delta, 0.05), w = size.width, h = size.height, still = calm.matches, k = still ? 1 : 1 - Math.exp(-dt * 7);
    document.body.classList.add("gl");
    stage.small = w <= 820 && w / h < 1.15; // same rule as the stacked layout in styles.css

    const y = scrollY + h / 2, mid = (n) => bands[n].top + bands[n].height / 2;
    let i = 0; while (i < bands.length - 2 && y > mid(i + 1)) i++;
    const t = clamp((y - mid(i)) / (mid(i + 1) - mid(i))), goal = i + (still ? Math.round(t) : t);
    stage.p = stage.p === null ? goal : mix(stage.p, goal, k);
    stage.intro = still ? 1 : Math.min(1, stage.intro + dt / 2.2);
    stage.speed = mix(stage.speed, still ? 0 : clamp(Math.abs(scrollY - lastY.current) / 60), 0.12); lastY.current = scrollY;
    stage.mx = mix(stage.mx, pointer.current[0], k * 0.6); stage.my = mix(stage.my, pointer.current[1], k * 0.6);
    if (stage.grab === null) { stage.spin += stage.spinSpeed; stage.spinSpeed *= Math.exp(-dt * 2.2); }
    sample(stage.p);

    // Camera, pulled back on narrow screens and shifted so the object sits beside or above the text.
    q.fromArray(stage.look);
    const far = stage.small ? clamp(1.02 / (w / h), 1.3, 1.95) : clamp(1.6 / (w / h), 0.95, 1.5);
    v.fromArray(stage.cam).sub(q).multiplyScalar(far * (1 + 0.35 * (1 - ease(stage.intro))));
    v.applyAxisAngle(T.Object3D.DEFAULT_UP, stage.mx * 0.1 - 0.9 * (1 - ease(stage.intro))); v.y += stage.my * 0.7;
    camera.position.copy(v).add(q); camera.lookAt(q);
    camera.setViewOffset(w, h, stage.small ? 0 : stage.side * w * 0.215, stage.small ? h * 0.21 : 0, w, h);
    fill.current.position.copy(camera.position).sub(q); fill.current.position.y += 5; fill.current.position.x += stage.mx * 9;

    if (still) return;
    // Text swings up from the page in 3D and is always readable.
    for (const b of dom.current.blocks) {
      const r = b.parentNode.getBoundingClientRect(), d = (r.top + r.height / 2 - h / 2) / h;
      b.style.transform = stage.small || Math.abs(d) > 1.3 || Math.abs(d) < 0.004 ? "" : `perspective(1100px) rotateX(${(-clamp(d, -1, 1) * 28).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 110).toFixed(1)}px)`;
    }
    const r = dom.current.sheet.parentNode.getBoundingClientRect(), d = clamp((r.top + r.height / 2 - h / 2) / h, -1, 1);
    dom.current.sheet.style.transform = `rotateX(${(d * 38 - stage.my * 3).toFixed(2)}deg) rotateY(${(stage.small ? 0 : -9 - d * 14 + stage.mx * 6).toFixed(2)}deg) rotateZ(${(stage.small ? 0 : 1.2 + d * 5).toFixed(2)}deg)`;
  }, -1);

  return <directionalLight ref={fill} color="#ffe2b8" intensity={1.3} />;
}

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { clamp, mix, sample, stage } from "./timeline.js";

const calm = matchMedia("(prefers-reduced-motion:reduce)");

// Turns scroll position into the diamond's state, once per frame, before every other part.
export default function Director() {
  const invalidate = useThree((s) => s.invalidate), stops = useRef([]), pointer = useRef([0, 0]), sheet = useRef(null);

  useEffect(() => {
    sheet.current = document.getElementById("sheet");
    const measure = () => {
      const h = innerHeight;
      // Each stop holds while its section fills the screen, so tall sections keep one pose.
      stops.current = [...document.querySelectorAll("[data-k]")].map((e) => { const r = e.getBoundingClientRect(), top = r.top + scrollY, half = Math.min(r.height, h) / 2; return [top + half, top + r.height - half]; });
      invalidate();
    };
    const move = (e) => { if (e.pointerType === "mouse" && !calm.matches) pointer.current = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; };
    const redraw = () => invalidate();
    const seen = new ResizeObserver(measure); seen.observe(document.body);
    measure();
    addEventListener("resize", measure); addEventListener("pointermove", move, { passive: true }); addEventListener("scroll", redraw, { passive: true });
    return () => { seen.disconnect(); removeEventListener("resize", measure); removeEventListener("pointermove", move); removeEventListener("scroll", redraw); };
  }, [invalidate]);

  useFrame(({ size }, delta) => {
    const s = stops.current; if (s.length < 2) return;
    const dt = Math.min(delta, 0.05), still = calm.matches, k = still ? 1 : 1 - Math.exp(-dt * 7), y = scrollY + innerHeight / 2;
    let i = 0; while (i < s.length - 2 && y >= s[i + 1][0]) i++;
    const t = clamp((y - s[i][1]) / Math.max(1, s[i + 1][0] - s[i][1])), goal = i + (still ? Math.round(t) : t);
    stage.p = stage.p === null ? goal : mix(stage.p, goal, k);
    stage.intro = still ? 1 : Math.min(1, stage.intro + dt / 1.8);
    stage.mx = mix(stage.mx, pointer.current[0], k * 0.6); stage.my = mix(stage.my, pointer.current[1], k * 0.6);
    if (stage.grab === null) { stage.spin += stage.spinSpeed; stage.spinSpeed *= Math.exp(-dt * 2); }
    sample(stage.p, size.width < 900, size.width > size.height);

    if (still) return;
    const r = sheet.current.parentNode.getBoundingClientRect(), d = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1), flat = size.width < 900;
    sheet.current.style.transform = `rotateX(${(d * 34 - stage.my * 3).toFixed(2)}deg) rotateY(${(flat ? 0 : d * 16 + stage.mx * 7).toFixed(2)}deg)`;
  }, -1);
  return null;
}

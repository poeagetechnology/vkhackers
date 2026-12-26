import { useEffect, useRef } from "react";
import { SERVICES } from "../content.js";

// One drawing per service, in the same order as SERVICES in content.js.
const ART = [
  <><rect x="10" y="10" width="180" height="105" rx="8" /><path d="M10 36h180M24 23h.1M38 23h.1M52 23h.1" /><path d="M78 92V74a22 22 0 0 1 44 0v18M68 92h64" /></>,
  <><rect x="66" y="6" width="68" height="112" rx="12" /><path d="M92 18h16M84 62l12 12 22-26" /><path d="M46 40c-10 14-10 30 0 44M154 40c10 14 10 30 0 44" /></>,
  <><path d="M100 60 40 26M100 60l62-32M100 60 36 98M100 60l66 36M40 26l-4 72M162 28l4 68" /><g fill="var(--card)"><circle cx="100" cy="60" r="17" /><circle cx="40" cy="26" r="11" /><circle cx="162" cy="28" r="11" /><circle cx="36" cy="98" r="11" /><circle cx="166" cy="96" r="11" /></g></>,
  <><path d="M58 98h88a28 28 0 0 0 4-56 42 42 0 0 0-80-8 32 32 0 0 0-12 64z" /><path d="M102 86V56M88 68l14-14 14 14" /></>,
  <><rect x="14" y="40" width="112" height="74" rx="8" /><path d="m16 46 54 40 54-40" /><path d="M170 4v66a19 19 0 0 1-38 0v-8l-10 12M170 4h.1" /></>,
  <><circle cx="82" cy="54" r="42" /><path d="m113 85 34 30M62 54h12l8-18 10 34 7-16h10" /></>,
];
const PINNED = "(min-width:900px) and (min-height:560px)";

// Wide screens: the section pins and the cards travel sideways, turning in 3D.
// Phones: the cards stack on top of each other (done in styles.css).
export default function Services() {
  const section = useRef(null), track = useRef(null);
  useEffect(() => {
    const wide = matchMedia(PINNED), calm = matchMedia("(prefers-reduced-motion:reduce)");
    let travel = 0;
    const place = () => {
      const cards = [...track.current.children];
      if (!wide.matches) { track.current.style.transform = ""; cards.forEach((c) => { c.style.transform = ""; }); return; }
      const box = section.current.getBoundingClientRect(), x = Math.min(travel, Math.max(0, -box.top));
      track.current.style.transform = `translate3d(${-x}px,0,0)`;
      if (calm.matches) return;
      for (const c of cards) {
        const d = Math.max(-1, Math.min(1, (c.offsetLeft + c.offsetWidth / 2 - x - innerWidth / 2) / innerWidth));
        c.style.transform = `perspective(1400px) rotateY(${(-d * 32).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 120).toFixed(1)}px)`;
      }
    };
    const measure = () => {
      travel = wide.matches ? Math.max(0, track.current.scrollWidth - innerWidth) : 0;
      section.current.style.height = wide.matches ? `${innerHeight + travel}px` : "";
      place();
    };
    measure();
    document.fonts.ready.then(() => track.current && measure());
    addEventListener("resize", measure); addEventListener("scroll", place, { passive: true });
    return () => { removeEventListener("resize", measure); removeEventListener("scroll", place); };
  }, []);

  return (
    <section id="services" ref={section} data-k>
      <div className="pin">
        <h2>Six ways in. We try them all.</h2>
        <div className="track" ref={track}>
          {SERVICES.map((s, i) => (
            <article key={s.title} style={{ "--n": i }}>
              <svg viewBox="0 0 200 122" aria-hidden="true">{ART[i % ART.length]}</svg>
              <div><h3>{s.title}</h3><p>{s.text}</p></div>
              <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

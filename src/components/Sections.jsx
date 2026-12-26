import { useEffect, useRef } from "react";
import { FINDING, NAME, NAME_PARTS, RULES, STEPS } from "../content.js";
import { stage } from "../scene/timeline.js";
import ContactForm from "./ContactForm.jsx";

export const Hero = () => (
  <section id="top" data-k>
    {/* sits behind the 3D diamond */}
    <p className="giant" aria-hidden="true">{NAME_PARTS.map((w) => <span key={w}>{w}</span>)}</p>
    <div className="base">
      <h1>We break in first, so criminals can’t.</h1>
      <div><p>{NAME} is an ethical hacking company. With your permission, we attack your websites, apps and networks, then show your team how to close every way in.</p>
        <a className="btn" href="#contact">Book a security test</a></div>
    </div>
  </section>
);

const CLAIM = "Most break-ins start with something small. A forgotten login page. An old server. A password shared in a chat. We find it before someone else does.";

export function Statement() {
  const ref = useRef(null);
  useEffect(() => { // words turn from grey to ink as they are reached
    const words = [...ref.current.children];
    const paint = () => {
      const r = ref.current.getBoundingClientRect(), t = (innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.22);
      words.forEach((w, i) => w.classList.toggle("on", t > i / words.length));
    };
    paint(); addEventListener("scroll", paint, { passive: true }); addEventListener("resize", paint);
    return () => { removeEventListener("scroll", paint); removeEventListener("resize", paint); };
  }, []);
  return <section id="why" data-k><p ref={ref}>{CLAIM.split(" ").map((w, i) => <span key={i}>{w} </span>)}</p></section>;
}

export const Process = () => (
  <section id="process">
    <div className="steps">
      <h2>How we armour your business</h2>
      <ol>{STEPS.map((s) => <li key={s.title} data-k><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol>
    </div>
  </section>
);

export const Report = () => (
  <section id="work" data-k>
    <div className="panel">
      <div className="lead">
        <h2>A report your developers can act on the same day</h2>
        <p>Managers get a plain summary. Developers get the steps to reproduce each problem and exactly what to change.</p>
        <p className="note">The page shown is a sample, not a real client finding.</p>
      </div>
      <div className="persp"><article id="sheet">
        <div className="sev"><span>High risk</span>Sample finding</div>
        <h3>{FINDING.title}</h3>
        <dl>{FINDING.parts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </article></div>
    </div>
  </section>
);

// Dragging sideways in this section spins the diamond.
const drag = {
  onPointerDown: (e) => { if (e.button === 0 && !e.target.closest(".words")) { stage.grab = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } },
  onPointerMove: (e) => { if (stage.grab !== null) { stage.spinSpeed = (e.clientX - stage.grab) * 0.01; stage.spin += stage.spinSpeed; stage.grab = e.clientX; } },
  onPointerUp: () => { stage.grab = null; },
  onPointerCancel: () => { stage.grab = null; },
};

export const Founder = () => (
  <section id="founder" data-k {...drag}>
    <div className="words">
      <h2>Vijay Krishana</h2>
      <p>Founder of {NAME}. The VK in our name stands for Vijay Krishana. The diamond in its armour stands for the job: find the weak points, then help you build something that does not break.</p>
      <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      <p className="note">Drag the diamond to spin it.</p>
    </div>
  </section>
);

export const Contact = () => (
  <section id="contact" data-k>
    <div className="ask">
      <h2>Find out if we can get in</h2>
      <p>Tell us what you want tested. We will use it to work out the scope with you.</p>
    </div>
    <div className="formbox"><ContactForm /></div>
  </section>
);

export const Footer = () => (
  <footer>
    <p>Ethical hacking and security testing. Founded by Vijay Krishana.</p>
    <a href="#top">Back to top</a>
    <p className="giant" aria-hidden="true">{NAME_PARTS.map((w) => <span key={w}>{w}</span>)}</p>
  </footer>
);

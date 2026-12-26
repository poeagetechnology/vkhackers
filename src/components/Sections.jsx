import { FINDING, RULES, STEPS } from "../content.js";
import { stage } from "../scene/timeline.js";
import ContactForm from "./ContactForm.jsx";

// Each Panel is one keyframe of the 3D scene, in page order (see scene/timeline.js).
function Panel({ tone, side = "", children, ...rest }) {
  return <section className={`${tone} scene ${side}`} data-k={tone} {...rest}><div className="in"><div className="txt">{children}</div></div></section>;
}

const HEADLINE = "We pick your locks before criminals do.";

export const Hero = () => (
  <Panel tone="red" id="top">
    <h1 aria-label={HEADLINE}>{HEADLINE.split(" ").map((w, i) => <span key={i} aria-hidden="true" className="word" style={{ "--i": i }}>{w} </span>)}</h1>
    <p>VKHACKERS is an ethical hacking company. We attack your websites, apps and networks with your permission, then show your team how to close every way in.</p>
    <div className="row"><a className="btn" href="#contact">Book a security test</a><a href="#services">See what we test</a></div>
  </Panel>
);

export const Inside = () => (
  <Panel tone="dark" side="right">
    <h2>Every lock looks strong from the outside.</h2>
    <p>So does most software. The weak points are inside: a forgotten login page, an old server, a password shared in a chat. We see through the shell to find them.</p>
  </Panel>
);

export const Service = ({ id, title, text, points }) => (
  <Panel tone="dark" side="right svc" id={id}>
    <h3>{title}</h3>
    <p>{text}</p>
    <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
  </Panel>
);

export const KeyHandover = () => (
  <Panel tone="dark" side="right">
    <h2>Then we hand you the key.</h2>
    <p>Six weak points, six fixes. When every pin lines up, the lock belongs to you again and only the right key turns it.</p>
  </Panel>
);

export const Process = () => (
  <Panel tone="red" id="process">
    <h2>From first call to locked door</h2>
    <ol>{STEPS.map((s) => <li key={s.title}><b>{s.title}</b>{s.text}</li>)}</ol>
  </Panel>
);

export const Report = () => (
  <section className="bone" data-k="bone" id="work"><div className="in report">
    <div>
      <h2>A report your developers can act on the same day</h2>
      <p>Each finding says what is wrong, how we proved it and exactly what to change. Managers get a plain summary. Developers get the steps to reproduce it.</p>
      <p className="note">The page shown is a sample, not a real client finding.</p>
    </div>
    <div className="persp"><article className="sheet" id="sheet">
      <div className="sev">Sample finding<span>High risk</span></div>
      <h3>{FINDING.title}</h3>
      <dl>{FINDING.parts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
    </article></div>
  </div></section>
);

// Dragging sideways anywhere in this section spins the key.
const drag = {
  onPointerDown: (e) => { if (e.button === 0 && !e.target.closest(".txt")) { stage.grab = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } },
  onPointerMove: (e) => { if (stage.grab !== null) { stage.spinSpeed = (e.clientX - stage.grab) * 0.012; stage.spin += stage.spinSpeed; stage.grab = e.clientX; } },
  onPointerUp: () => { stage.grab = null; },
  onPointerCancel: () => { stage.grab = null; },
};

export const Founder = () => (
  <Panel tone="dark" side="right grab" id="founder" {...drag}>
    <h2>Vijay Krishana</h2>
    <p>Founder of VKHACKERS. The initials on the key are the promise behind the company: whoever tests your locks should be someone you can hand the key to.</p>
    <ul className="rules">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
    <p className="hint">Drag the key to spin it.</p>
  </Panel>
);

export const Contact = () => (
  <Panel tone="red" id="contact">
    <h2>Find out if we can get in</h2>
    <p>Tell us what you want tested. We will use it to work out the scope with you.</p>
    <ContactForm />
  </Panel>
);

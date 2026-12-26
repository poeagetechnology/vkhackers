import { Component, lazy, Suspense, useEffect } from "react";
import Lenis from "lenis";
import Header from "./components/Header.jsx";
import { Contact, Founder, Hero, Inside, KeyHandover, Process, Report, Service } from "./components/Sections.jsx";
import { SERVICES } from "./content.js";

// The 3D code loads after the words, so the page can be read straight away.
const Stage = lazy(() => import("./scene/Stage.jsx"));

const canRender3D = () => {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
};

// If 3D fails on a device, the page stays complete with flat colours.
class Quiet extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { document.body.classList.remove("gl"); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function App() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });
    return () => lenis.destroy();
  }, []);

  return (
    <>
      {canRender3D() && <Quiet><Suspense fallback={null}><Stage /></Suspense></Quiet>}
      <Header />
      <main>
        <Hero />
        <Inside />
        {SERVICES.map((s, i) => <Service key={s.title} id={i ? undefined : "services"} {...s} />)}
        <KeyHandover />
        <Process />
        <Report />
        <Founder />
        <Contact />
      </main>
      <footer><div className="in"><strong>VKHACKERS</strong><span>Ethical hacking and security testing. Founded by Vijay Krishana.</span></div></footer>
    </>
  );
}

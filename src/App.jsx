import { Component, lazy, Suspense, useEffect } from "react";
import Lenis from "lenis";
import Header from "./components/Header.jsx";
import Services from "./components/Services.jsx";
import { Contact, Footer, Founder, Hero, Process, Report, Statement } from "./components/Sections.jsx";

// The 3D code loads after the words, so the page can be read straight away.
const Stage = lazy(() => import("./scene/Stage.jsx"));
const canRender3D = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };

// If 3D fails on a device, the page stays complete without it.
class Quiet extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function App() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });
    const menu = (e) => (e.detail ? lenis.stop() : lenis.start());
    addEventListener("site-menu", menu);
    return () => { removeEventListener("site-menu", menu); lenis.destroy(); };
  }, []);

  // In page order. Every element marked data-k has one matching 3D frame in scene/timeline.js.
  return (
    <>
      {canRender3D() && <Quiet><Suspense fallback={null}><Stage /></Suspense></Quiet>}
      <Header />
      <main><Hero /><Statement /><Services /><Process /><Report /><Founder /><Contact /></main>
      <Footer />
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { NAME } from "../content.js";

const LINKS = [["Services", "#services"], ["Process", "#process"], ["Reports", "#work"], ["Founder", "#founder"], ["Contact", "#contact"]];

export default function Header() {
  const [open, setOpen] = useState(false), button = useRef(null);
  useEffect(() => {
    dispatchEvent(new CustomEvent("site-menu", { detail: open })); // pauses smooth scrolling
    document.documentElement.classList.toggle("locked", open);
    if (!open) return;
    const key = (e) => { if (e.key === "Escape") { setOpen(false); button.current.focus(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  return (
    <>
      <header className={open ? "open" : ""}>
        <a className="logo" href="#top" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 32 28" aria-hidden="true"><path d="M8 1h16l7 9-15 17L1 10z" fill="currentColor" /><path d="M1 10h30M11 10l5 17 5-17-5-9z" fill="none" stroke="var(--cut)" strokeWidth="1.6" /></svg>
          {NAME}
        </a>
        <a className="btn" href="#contact">Book a test</a>
        <button ref={button} className="burger" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </header>
      <nav id="menu" aria-label="Main" className={open ? "open" : ""} inert={!open}>
        {LINKS.map(([name, to]) => <a key={to} href={to} onClick={() => setOpen(false)}>{name}</a>)}
      </nav>
    </>
  );
}

import { useEffect, useState } from "react";
import { NAME } from "../content.js";

const LINKS = [["Services", "#services"], ["Process", "#process"], ["Reports", "#work"], ["Founder", "#founder"]];

export default function Header() {
  const [open, setOpen] = useState(false); // phone and tablet menu
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.key === "Escape" || (e.type === "pointerdown" && !e.target.closest("header"))) setOpen(false); };
    addEventListener("keydown", close); addEventListener("pointerdown", close);
    return () => { removeEventListener("keydown", close); removeEventListener("pointerdown", close); };
  }, [open]);

  return (
    <header>
      <b><a href="#top">{NAME}</a></b>
      <nav id="menu" aria-label="Main" className={open ? "open" : ""} onClick={() => setOpen(false)}>
        {LINKS.map(([name, to]) => <a key={to} href={to}>{name}</a>)}
        <a className="btn" href="#contact">Book a test</a>
      </nav>
      <button className="burger" type="button" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}

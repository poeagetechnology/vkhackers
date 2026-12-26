const LINKS = [["Services", "#services"], ["Process", "#process"], ["Reports", "#work"], ["Founder", "#founder"]];

export default function Header() {
  return (
    <header>
      <b><a href="#top">VKHACKERS</a></b>
      <nav aria-label="Main">{LINKS.map(([name, to]) => <a key={to} href={to}>{name}</a>)}</nav>
      <a className="btn solid" href="#contact">Book a test</a>
    </header>
  );
}

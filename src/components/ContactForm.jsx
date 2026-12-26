import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL, NAME, SERVICES } from "../content.js";

const OPTIONS = [...SERVICES.map((s) => s.title), "Not sure yet"];
const EMPTY = { name: "", email: "", what: OPTIONS[0], more: "" };
const saved = () => { try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem("vk-draft")) }; } catch { return EMPTY; } };

export default function ContactForm() {
  const [form, setForm] = useState(saved);
  const [request, setRequest] = useState("");
  const [copied, setCopied] = useState("Copy request");
  const out = useRef(null), body = useRef(null);
  const field = (k) => ({ id: `f-${k}`, value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  // Keeps an unfinished form if the page reloads.
  useEffect(() => { try { sessionStorage.setItem("vk-draft", JSON.stringify(form)); } catch { /* storage is optional */ } }, [form]);
  useEffect(() => { if (request) out.current.scrollIntoView({ block: "nearest" }); }, [request]);

  const submit = (e) => {
    e.preventDefault();
    setRequest(`Security test request for ${NAME}\n\nName: ${form.name}\nEmail: ${form.email}\nTest: ${form.what}\n\n${form.more}`.trim());
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(request); setCopied("Copied"); }
    catch { getSelection().selectAllChildren(body.current); setCopied("Selected, now press copy"); }
    setTimeout(() => setCopied("Copy request"), 2500);
  };

  return (
    <>
      <form id="ask" onSubmit={submit}>
        <label htmlFor="f-name">Your name<input {...field("name")} required autoComplete="name" /></label>
        <label htmlFor="f-email">Work email<input {...field("email")} type="email" required autoComplete="email" /></label>
        <label className="wide" htmlFor="f-what">What should we test?<select {...field("what")}>{OPTIONS.map((o) => <option key={o}>{o}</option>)}</select></label>
        <label className="wide" htmlFor="f-more">Anything we should know?<textarea {...field("more")} /></label>
        <div className="wide row"><button className="btn" type="submit">Prepare my request</button></div>
      </form>
      <div aria-live="polite">
        {request && (
          <div id="out" ref={out}>
            <p>{CONTACT_EMAIL ? `Your request is ready. Send it to ${CONTACT_EMAIL}.` : "Your request is ready to copy. It has not been sent yet."}</p>
            <pre ref={body}>{request}</pre>
            <div className="row">
              <button className="btn" type="button" onClick={copy}>{copied}</button>
              {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Security test request")}&body=${encodeURIComponent(request)}`}>Open in email</a>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

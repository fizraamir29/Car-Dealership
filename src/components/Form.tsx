"use client";
import { useRef, useState, type FormEvent, type ReactNode } from "react";

/** Works without https too, for example when the site is opened from a phone on the same wifi. */
export function newId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join("");
}
type Field = { name: string; label: string; type?: string; auto?: string; long?: boolean; value?: string; hint?: string };
export const PERSON: Field[] = [{ name: "name", label: "Name", auto: "name" }, { name: "email", label: "Email", type: "email", auto: "email" }, { name: "phone", label: "Phone", type: "tel", auto: "tel" }];

export function Form({ to, extra = {}, fields, button, busyText, onDone, onRefused, children, build }: { to: string; extra?: object; fields: Field[]; button: string; busyText: string; onDone: (data: any) => void; onRefused?: () => void; children?: ReactNode; build?: (d: Record<string, string>) => object }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useRef("");
  const ref = useRef<HTMLFormElement>(null);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErrors({}); setNote("");
    id.current ||= newId();
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const r = await fetch(to, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId: id.current, ...extra, ...(build ? build(raw) : raw) }) });
      const b = await r.json();
      if (r.ok) { id.current = ""; onDone(b); return; }
      const lost = Object.entries(b.fields ?? {}).find(([k]) => !fields.some((f) => f.name === k));
      setErrors(b.fields ?? {}); setNote(lost ? (to.endsWith("leads") ? "Tell us which car it is." : String(lost[1])) : b.error);
      const first = Object.keys(b.fields ?? {}).find((f) => ref.current?.elements.namedItem(f));
      if (first) (ref.current!.elements.namedItem(first) as HTMLElement).focus();
      if (r.status === 409) onRefused?.();
    } catch { setNote("We couldn't reach the showroom. Check your connection and press the button again. It won't be sent twice."); }
    setBusy(false);
  };
  return (
    <form ref={ref} className="form" onSubmit={send} noValidate>
      {children}
      {fields.map((f) => (
        <div key={f.name} className={`field ${f.long ? "long" : ""}`}>
          <label htmlFor={`f-${f.name}`}>{f.label}</label>
          {f.long ? <textarea id={`f-${f.name}`} name={f.name} rows={4} defaultValue={f.value} placeholder={f.hint} aria-invalid={Boolean(errors[f.name])} aria-describedby={errors[f.name] && `e-${f.name}`} />
            : <input id={`f-${f.name}`} name={f.name} type={f.type ?? "text"} autoComplete={f.auto} defaultValue={f.value} placeholder={f.hint} aria-invalid={Boolean(errors[f.name])} aria-describedby={errors[f.name] && `e-${f.name}`} />}
          {errors[f.name] && <p className="err" id={`e-${f.name}`}>{errors[f.name]}</p>}
        </div>
      ))}
      <p className="err note" role="alert">{note}</p>
      <button className="btn" disabled={busy}>{busy ? busyText : button}</button>
    </form>
  );
}

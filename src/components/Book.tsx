"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { nameOf } from "@/lib/cars";
import { usd } from "@/lib/money";
import { sayDay, sayHour } from "@/lib/slots";
import { Form, PERSON } from "./Form";
import { Frame } from "./Frame";
import { useGarage } from "./Garage";
import { calm, gsap } from "./motion";

type Slot = { day: string; hours: string[] };
export function Book() {
  const { cars, get } = useGarage(), router = useRouter();
  const [car, setCar] = useState(""), [slots, setSlots] = useState<Slot[] | null>(null), [day, setDay] = useState(""), [hour, setHour] = useState(""), [trouble, setTrouble] = useState(false);
  const steps = useRef<HTMLDivElement>(null), done = useRef(false);
  const asked = useSearchParams().get("car");
  useEffect(() => { if (asked && get(asked)) setCar(asked); }, [asked]);
  const load = useCallback(() => {
    if (!car) return;
    setTrouble(false);
    fetch(`/api/slots?car=${car}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((s: Slot[]) => {
      setSlots(s);
      setDay((d) => { const ok = s.find((x) => x.day === d && x.hours.length) ?? s.find((x) => x.hours.length); setHour((h) => (ok?.day === d && ok.hours.includes(h) ? h : "")); return ok?.day ?? ""; });
    }).catch(() => setTrouble(true));
  }, [car]);
  useEffect(load, [load]);
  const step = !car ? 0 : !hour ? 1 : 2;
  const went = useRef(step);
  useEffect(() => {
    if (step <= went.current) { went.current = step; return; }
    went.current = step;
    const el = steps.current!.children[step] as HTMLElement;
    if (!calm()) gsap.fromTo(el, { y: 50, autoAlpha: 0.2 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "expo.out", clearProps: "all" });
    el.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }, [step]);
  const c = car ? get(car) : undefined, list = slots?.find((s) => s.day === day);
  return (
    <div className="book">
      <div className="book-steps" ref={steps}>
        <fieldset className="book-cars"><legend>Which car?</legend><div>{cars.filter((x) => x.status !== "sold").map((x) => <label key={x.slug}><input type="radio" name="car" checked={car === x.slug} onChange={() => { setCar(x.slug); setSlots(null); }} /><Frame photo={{ ...x.photos[0], alt: "" }} ratio={1.5} size={[44, 15]} /><span>{nameOf(x)}</span></label>)}</div></fieldset>
        <fieldset className="book-time" disabled={!car}><legend>When?</legend>
          {!car ? <p>Pick a car first.</p> : trouble ? <p>The calendar didn't load. <button type="button" className="text" onClick={load}>Try again</button></p> : !slots ? <p role="status">Looking for free hours</p> : !day ? <p>There is no free hour for this car in the next three weeks. Ask us and we'll find one.</p> : <>
            <div className="days" role="group" aria-label="Day">{slots.map((s) => { const [w, ...r] = sayDay(s.day, "short").split(", "); return <button type="button" key={s.day} disabled={!s.hours.length} aria-pressed={s.day === day} aria-label={sayDay(s.day)} onClick={() => { setDay(s.day); setHour(""); }}><span>{w}</span><b>{Number(s.day.slice(8))}</b><span>{r.join("").split(" ")[0]}</span></button>; })}</div>
            <div className="hours" role="group" aria-label={`Hours on ${sayDay(day)}`} key={day}>{list?.hours.map((h, i) => <button type="button" className="chip" key={h} style={{ animationDelay: `${i * 35}ms` }} aria-pressed={h === hour} onClick={() => setHour(h)}>{sayHour(h)}</button>)}</div>
            <p className="fine">Showroom time, New York. A drive takes about 45 minutes.</p></>}
        </fieldset>
        <div className="book-who" inert={!hour}><h2>Who is driving?</h2>
          <Form to="/api/bookings" extra={{ car, day, hour }} fields={[...PERSON, { name: "note", label: "Anything we should know? (optional)", long: true }]} button={hour ? `Book ${sayDay(day, "short")}, ${sayHour(hour)}` : "Pick a time first"} busyText="Booking" onDone={(d) => { done.current = true; router.push(`/booking/${d.token}?new=1`); }} onRefused={load} />
        </div>
      </div>
      <aside className="ticket" aria-live="polite">
        {c ? <><Frame key={c.slug} photo={c.photos[0]} ratio={1.4} size={[92, 30]} first /><h2>{nameOf(c)}</h2><p>{c.year}, {usd(c.price)}</p></> : <><div className="ticket-dark"><i /><i /></div><h2>Your test drive</h2><p>Pick a car to switch the lights on.</p></>}
        <dl><div><dt>Day</dt><dd>{hour ? sayDay(day) : "Not picked yet"}</dd></div><div><dt>Time</dt><dd>{hour ? sayHour(hour) : "Not picked yet"}</dd></div><div><dt>Bring</dt><dd>Driving licence</dd></div></dl>
      </aside>
    </div>
  );
}
export function CancelButton({ token }: { token: string }) {
  const [ask, setAsk] = useState(false), [err, setErr] = useState(""), [busy, setBusy] = useState(false), router = useRouter();
  const go = async () => { setBusy(true); const r = await fetch(`/api/bookings/${token}`, { method: "DELETE" }).catch(() => null); setBusy(false); if (r?.ok) router.refresh(); else setErr("That didn't work. Check your connection and try again."); };
  return ask ? <div className="acts"><button className="btn" disabled={busy} onClick={go}>Yes, cancel it</button><button className="btn ghost" onClick={() => setAsk(false)}>Keep it</button><p className="err" role="alert">{err}</p></div> : <button className="text" onClick={() => setAsk(true)}>Cancel this test drive</button>;
}

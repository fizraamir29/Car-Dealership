"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { nameOf } from "@/lib/cars";
import { HOLD_TEXT } from "./text";
import { Form, PERSON } from "./Form";
import { GarageProvider, useGarage } from "./Garage";
import { ScrollTrigger, calm, gsap } from "./motion";
import { Sheet } from "./Sheet";

const LINKS = [["/cars", "Cars"], ["/studio", "3D studio"], ["/sell", "Sell your car"], ["/finance", "Finance"], ["/visit", "Visit"]] as const;

export function Chrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return <>{children}</>;
  return <GarageProvider><a className="skip" href="#main">Skip to the content</a><Smooth /><Header /><main id="main">{children}</main><Footer /><Tray /><Panels /><Beam /></GarageProvider>;
}

function Smooth() {
  const path = usePathname();
  const lenis = useRef<Lenis | null>(null), back = useRef(false);
  useEffect(() => {
    const pop = () => (back.current = true);
    addEventListener("popstate", pop);
    if (calm()) return () => removeEventListener("popstate", pop);
    const l = (lenis.current = new Lenis({ lerp: 0.11, anchors: true }));
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const hold = (e: Event) => ((e as CustomEvent).detail ? l.stop() : l.start());
    addEventListener("ember:hold", hold);
    return () => { removeEventListener("popstate", pop); removeEventListener("ember:hold", hold); gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);
  useEffect(() => {
    if (!back.current) { lenis.current?.scrollTo(0, { immediate: true, force: true }); if (!location.hash) scrollTo(0, 0); }
    back.current = false;
    const t = setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => clearTimeout(t);
  }, [path]);
  return null;
}

/** Page change: headlights sweep across the dark, and the next page is there when they have passed. */
function Beam() {
  const router = useRouter(), path = usePathname();
  const ref = useRef<HTMLDivElement>(null), busy = useRef(false), shut = useRef(false);
  const lift = () => {
    if (!shut.current) return;
    shut.current = false;
    gsap.timeline({ onComplete: () => { gsap.set(ref.current, { autoAlpha: 0 }); busy.current = false; } })
      .fromTo(ref.current!.firstElementChild, { xPercent: -30 }, { xPercent: 130, duration: 0.8, ease: "power2.in" }, 0)
      .to(ref.current, { "--cut": "130%", duration: 0.8, ease: "power2.in" }, 0.08);
  };
  useEffect(() => {
    let safety: ReturnType<typeof setTimeout>;
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download") || calm()) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || to.pathname === location.pathname || /^\/(admin|api)/.test(to.pathname)) return;
      e.preventDefault(); e.stopPropagation();
      if (busy.current) return;
      busy.current = true;
      const href = to.pathname + to.search + to.hash;
      router.prefetch(href);
      gsap.set(ref.current, { autoAlpha: 1, "--cut": "-30%" });
      gsap.set(ref.current!.firstElementChild, { xPercent: -130 });
      gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.out", onComplete: () => { shut.current = true; router.push(href); safety = setTimeout(lift, 5000); } });
    };
    document.addEventListener("click", click, true);
    return () => { document.removeEventListener("click", click, true); clearTimeout(safety); };
  }, [router]);
  useEffect(() => { const t = setTimeout(lift, 60); return () => clearTimeout(t); }, [path]);
  return <div className="beam" ref={ref} aria-hidden><i /></div>;
}

function Header() {
  const { open, saved } = useGarage();
  const path = usePathname(), ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let last = scrollY;
    const on = () => { const y = scrollY; ref.current?.classList.toggle("up", y > last && y > 240); ref.current?.classList.toggle("solid", y > 80); last = y; };
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [path]);
  return (
    <header className="head" ref={ref}>
      <Link href="/" className="logo" aria-label="Ember Row, home"><i aria-hidden /><span>Ember Row</span></Link>
      <nav aria-label="Main">{LINKS.map(([h, t]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? "page" : undefined}>{t}</Link>)}</nav>
      <div>{saved.length > 0 && <Link className="wide-only" href="/cars?show=saved">Saved {saved.length}</Link>}<Link className="btn small" href="/book" aria-label="Book a test drive"><span className="wide-only">Book a test drive</span><span className="phone-only">Book</span></Link><button className="burger" onClick={() => open({ kind: "menu" })}>Menu</button></div>
    </header>
  );
}

function Tray() {
  const { compare, get, toggleCompare, clearCompare } = useGarage();
  const path = usePathname();
  if (!compare.length || path === "/compare" || path === "/book") return null;
  return (
    <aside className="tray" aria-label="Cars to compare">
      <ul>{compare.map((s) => <li key={s}><span>{nameOf(get(s)!)}</span><button onClick={() => toggleCompare(s)} aria-label={`Take out ${nameOf(get(s)!)}`}>×</button></li>)}</ul>
      <button className="text" onClick={clearCompare}>Clear</button>
      {compare.length > 1 ? <Link className="btn small" href={`/compare?cars=${compare.join(",")}`}>Compare {compare.length}</Link> : <p>Add one more to compare</p>}
    </aside>
  );
}

function Panels() {
  const { panel, open, get, refresh, say } = useGarage();
  const [held, setHeld] = useState<string | null>(null);
  const close = () => { open(null); setHeld(null); };
  if (!panel) return null;
  if (panel.kind === "menu") return <Sheet side="top" label="Menu" onClose={close}><nav className="menu" aria-label="Menu">{LINKS.map(([h, t], i) => <Link key={h} href={h} style={{ animationDelay: `${i * 50}ms` }}>{t}</Link>)}<Link href="/cars?show=saved" style={{ animationDelay: "250ms" }}>Saved cars</Link></nav></Sheet>;
  const car = panel.car ? get(panel.car) : undefined, text = panel.kind === "ask" ? panel.text : undefined;
  if (panel.kind === "hold" && car) return (
    <Sheet side="right" label="Hold this car" onClose={close}>
      <div className="panel">
        {held ? <><h2>It's yours for two days</h2><p>We took the {nameOf(car)} off the list until {new Date(held).toLocaleString("en-US", { weekday: "long", hour: "numeric", minute: "2-digit" })}. We'll call you to plan a visit.</p><Link className="btn" href={`/book?car=${car.slug}`}>Book a test drive too</Link></>
          : <><h2>Hold the {nameOf(car)}</h2><p>{HOLD_TEXT}</p><Form to="/api/holds" extra={{ car: car.slug }} fields={PERSON} button="Hold it for 48 hours" busyText="Holding the car" onDone={(d) => { setHeld(d.until); refresh(); }} onRefused={refresh} /></>}
      </div>
    </Sheet>
  );
  return (
    <Sheet side="right" label="Ask a question" onClose={close}>
      <div className="panel"><h2>{car ? `Ask about the ${nameOf(car)}` : "Ask us anything"}</h2><p>A person answers, usually the same day.</p>
        <Form to="/api/leads" extra={{ kind: text ? "studio" : "question" }} fields={[...PERSON.map((f) => (f.name === "phone" ? { ...f, label: "Phone (optional)" } : f)), { name: "details", label: "Your question", long: true, value: text }]} button="Send the question" busyText="Sending"
          build={(d) => ({ ...d, details: car && d.details ? `${nameOf(car)} (${car.slug}): ${d.details}` : d.details })} onDone={() => { close(); say("Question sent. We'll write back soon."); }} />
      </div>
    </Sheet>
  );
}

function Footer() {
  const { open } = useGarage();
  return (
    <footer className="foot">
      <div className="foot-in">
        <div><b>Showroom</b><p>18 Foundry Lane<br />Monday to Saturday, 10 am to 6 pm<br />Closed on Sundays</p></div>
        <nav aria-label="Buy"><b>Buy</b><Link href="/cars">All cars</Link><Link href="/finance">Finance</Link><Link href="/book">Test drives</Link></nav>
        <nav aria-label="More"><b>More</b><Link href="/sell">Sell your car</Link><Link href="/studio">3D studio</Link><button onClick={() => open({ kind: "ask" })}>Ask a question</button></nav>
      </div>
      <p className="foot-word" aria-hidden>Ember Row</p>
      <p className="fine">Demo dealership built for a portfolio. The cars, prices and address are examples and nothing here is for sale. 3D car by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0. Photos from Pexels.</p>
    </footer>
  );
}

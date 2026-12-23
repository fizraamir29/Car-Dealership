"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nameOf } from "@/lib/cars";
import { num, usd } from "@/lib/money";
import { Frame } from "./Frame";
import { useGarage } from "./Garage";
import { calm, gsap, useIso } from "./motion";

/** The showroom floor: cars stand in a curve and turn towards you as they come to the middle. */
export function Floor() {
  const { cars } = useGarage();
  const list = cars.filter((c) => c.slug !== "corvette-stingray-2017");
  const root = useRef<HTMLElement>(null), pos = useRef({ x: 0 }), drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const [at, setAt] = useState(0);
  const N = list.length, c = list[at];
  const lay = () => {
    const cards = root.current!.querySelectorAll<HTMLElement>(".bay"), w = cards[0].offsetWidth, phone = innerWidth < 801;
    cards.forEach((el, i) => {
      const d = i - pos.current.x, a = Math.abs(d), s = Math.sign(d);
      const x = phone ? d * w * 0.9 : s * (Math.min(a, 1) * w * 0.8 + Math.max(0, a - 1) * w * 0.36);
      el.style.transform = `translate3d(${x}px,0,${-Math.min(a, 1) * (phone ? 90 : 260) - Math.max(0, a - 1) * 130}px) rotateY(${-s * Math.min(a, 1) * (phone ? 24 : 48)}deg)`;
      el.style.zIndex = String(100 - Math.round(a * 10));
      el.style.opacity = String(a > 3.6 ? 0 : 1); el.style.visibility = a > 3.6 ? "hidden" : "visible";
      el.style.setProperty("--dim", String(Math.min(0.72, a * 0.42)));
    });
  };
  const go = (n: number) => { const i = Math.min(N - 1, Math.max(0, n)); setAt(i); gsap.to(pos.current, { x: i, duration: calm() ? 0 : 0.95, ease: "expo.out", overwrite: true, onUpdate: lay }); };
  useIso(() => {
    lay();
    addEventListener("resize", lay);
    let ctx: gsap.Context | undefined;
    if (!calm()) ctx = gsap.context(() => { gsap.from(pos.current, { x: -3, duration: 1.8, ease: "expo.out", onUpdate: lay, scrollTrigger: { trigger: root.current, start: "top 60%" } }); }, root);
    return () => { removeEventListener("resize", lay); ctx?.revert(); gsap.killTweensOf(pos.current); };
  }, []);
  return (
    <section className="floor" ref={root} aria-labelledby="floor-h">
      <div className="floor-top"><h2 id="floor-h">On the floor today</h2><Link className="btn ghost" href="/cars">All {cars.length} cars</Link></div>
      <div className="bays" tabIndex={0} role="group" aria-label="Cars, use the arrow keys"
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, from: pos.current.x, moved: false }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 6) d.moved = true; if (d.moved) { gsap.killTweensOf(pos.current); pos.current.x = Math.min(N - 0.6, Math.max(-0.4, d.from - dx / (innerWidth < 801 ? 260 : 420))); lay(); } }}
        onPointerUp={() => { const d = drag.current; drag.current = null; if (d?.moved) go(Math.round(pos.current.x)); }} onPointerCancel={() => { drag.current = null; go(at); }} onPointerLeave={() => { if (drag.current?.moved) go(Math.round(pos.current.x)); drag.current = null; }}>
        {list.map((x, i) => (
          <div className="bay" key={x.slug} aria-hidden={i !== at} onClick={() => i !== at && go(i)}>
            <Frame photo={x.photos[0]} ratio={1.6} size={[84, 50]} /><Frame photo={{ ...x.photos[0], alt: "" }} ratio={1.6} size={[84, 50]} className="wet" />
          </div>
        ))}
      </div>
      <div className="bay-text" aria-live="polite" key={c.slug}>
        <h3>{nameOf(c)}</h3><p className="facts"><span>{c.year}</span><span>{num(c.miles)} miles</span><span>{c.power} hp</span></p>
        <p className="cost">{c.status === "sold" ? "Sold" : usd(c.price)}</p><Link className="btn" href={`/cars/${c.slug}`}>See this car</Link>
      </div>
      <div className="arrows"><button onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous car"><svg viewBox="0 0 20 20" aria-hidden><path d="M12 4l-6 6 6 6" /></svg></button><span>{at + 1} of {N}</span><button onClick={() => go(at + 1)} disabled={at === N - 1} aria-label="Next car"><svg viewBox="0 0 20 20" aria-hidden><path d="M8 4l6 6-6 6" /></svg></button></div>
    </section>
  );
}

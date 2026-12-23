"use client";
import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { nameOf } from "@/lib/cars";
import { num, usd } from "@/lib/money";
import { Frame } from "./Frame";
import { useGarage } from "./Garage";

/** Tilts towards the pointer and carries a light across the glass. */
export function CarCard({ slug, first = false }: { slug: string; first?: boolean }) {
  const { get, saved, toggleSaved, compare, toggleCompare } = useGarage();
  const c = get(slug)!, ref = useRef<HTMLElement>(null);
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const b = ref.current!.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, s = ref.current!.style;
    s.setProperty("--rx", `${(0.5 - y) * 7}deg`); s.setProperty("--ry", `${(x - 0.5) * 9}deg`); s.setProperty("--lx", `${x * 100}%`); s.setProperty("--ly", `${y * 100}%`);
  };
  const out = () => { const s = ref.current!.style; s.setProperty("--rx", "0deg"); s.setProperty("--ry", "0deg"); };
  const on = saved.includes(slug), cmp = compare.includes(slug);
  return (
    <article className="car" ref={ref} onPointerMove={move} onPointerLeave={out}>
      <div className="car-in">
        <Link href={`/cars/${slug}`} className="car-pic" tabIndex={-1} aria-hidden><Frame photo={c.photos[0]} ratio={1.45} size={[94, 32]} first={first} />{c.photos[1] && <Frame photo={c.photos[1]} ratio={1.45} size={[94, 32]} className="over" />}</Link>
        {c.status !== "available" && <span className={`flag ${c.status}`}>{c.status === "sold" ? "Sold" : "On hold"}</span>}
        <button className={`heart ${on ? "on" : ""}`} aria-pressed={on} aria-label={`${on ? "Remove" : "Save"} ${nameOf(c)}`} onClick={() => toggleSaved(slug)}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 20S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 2.4C20.5 15 12 20 12 20z" /></svg></button>
        <div className="car-text">
          <h3><Link href={`/cars/${slug}`}>{nameOf(c)}</Link></h3><p className="cost">{usd(c.price)}</p>
          <p className="facts"><span>{c.year}</span><span>{num(c.miles)} miles</span><span>{c.power} hp</span></p>
          <label className="cmp"><input type="checkbox" checked={cmp} onChange={() => toggleCompare(slug)} />Compare</label>
        </div>
      </div>
    </article>
  );
}

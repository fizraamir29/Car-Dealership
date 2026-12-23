"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nameOf } from "@/lib/cars";
import { loan, num, usd } from "@/lib/money";
import { Frame } from "./Frame";
import { useGarage } from "./Garage";
import { calm, gsap } from "./motion";

export function Gallery({ slug }: { slug: string }) {
  const { get } = useGarage(), c = get(slug)!;
  const [i, setI] = useState(0), was = useRef(0), root = useRef<HTMLDivElement>(null), touch = useRef(0);
  useEffect(() => {
    if (was.current === i) return;
    const from = was.current; was.current = i;
    const pics = root.current!.querySelectorAll<HTMLElement>(".big > .frame");
    pics.forEach((p, n) => gsap.set(p, { zIndex: n === i ? 3 : n === from ? 2 : 1, autoAlpha: n === i || n === from ? 1 : 0 }));
    if (calm()) return;
    const right = i > from, t = gsap.timeline()
      .fromTo(pics[i], { clipPath: right ? "polygon(120% 0,120% 0,100% 100%,100% 100%)" : "polygon(0 0,0 0,-20% 100%,-20% 100%)" }, { clipPath: right ? "polygon(0% 0,120% 0,100% 100%,-20% 100%)" : "polygon(0 0,120% 0,100% 100%,-20% 100%)", duration: 0.85, ease: "expo.inOut", clearProps: "clipPath" }, 0)
      .fromTo(pics[i].querySelector("img"), { scale: 1.18 }, { scale: 1, duration: 1.1, ease: "expo.out", clearProps: "scale" }, 0.1);
    return () => { t.progress(1); };
  }, [i]);
  const step = (d: number) => setI((n) => (n + d + c.photos.length) % c.photos.length);
  return (
    <div className="gallery" ref={root}>
      <div className="big" onTouchStart={(e) => (touch.current = e.touches[0].clientX)} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1); }}>
        {c.photos.map((p, n) => <Frame key={n} photo={p} ratio={16 / 9} size={[180, 100]} first={n === 0} className={n ? "hid" : ""} />)}
      </div>
      {c.photos.length > 1 && <div className="thumbs" role="group" aria-label="Photos">{c.photos.map((p, n) => <button key={n} aria-pressed={n === i} aria-label={`Photo ${n + 1}: ${p.alt}`} onClick={() => setI(n)}><Frame photo={{ ...p, alt: "" }} ratio={1.5} size={[24, 9]} /></button>)}</div>}
    </div>
  );
}
export function Deal({ slug }: { slug: string }) {
  const { get, open, saved, toggleSaved, compare, toggleCompare } = useGarage(), c = get(slug)!;
  const l = loan(c.price, Math.round(c.price * 0.2), 60);
  return (
    <aside className="deal">
      <p className="cost">{usd(c.price)}</p><p>or about <Link href="#pay">{usd(l.monthly)} a month</Link> with 20% down</p>
      {c.status === "sold" ? <p className="state">This car is sold. <Link href="/cars">See what else is here</Link></p> : <>
        {c.status === "held" && <p className="state">Someone is holding this car for up to 48 hours. You can still drive it.</p>}
        <Link className="btn" href={`/book?car=${slug}`}>Book a test drive</Link>
        <button className="btn ghost" disabled={c.status === "held"} onClick={() => open({ kind: "hold", car: slug })}>{c.status === "held" ? "On hold" : "Hold it for 48 hours"}</button></>}
      <div className="row"><button className="text" onClick={() => open({ kind: "ask", car: slug })}>Ask a question</button><button className="text" aria-pressed={saved.includes(slug)} onClick={() => toggleSaved(slug)}>{saved.includes(slug) ? "Saved" : "Save"}</button><button className="text" aria-pressed={compare.includes(slug)} onClick={() => toggleCompare(slug)}>{compare.includes(slug) ? "In compare" : "Compare"}</button></div>
    </aside>
  );
}
export function Numbers({ slug }: { slug: string }) {
  const { get } = useGarage(), c = get(slug)!, ref = useRef<HTMLDListElement>(null);
  useEffect(() => {
    const el = ref.current!; if (calm()) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      el.querySelectorAll<HTMLElement>("[data-to]").forEach((w) => { const to = Number(w.dataset.to), dp = Number(w.dataset.dp ?? 0), n = { v: 0 }; gsap.to(n, { v: to, duration: 1.5, ease: "power3.out", onUpdate: () => { w.textContent = dp ? n.v.toFixed(dp) : num(Math.round(n.v)); } }); });
    }, { threshold: 0.5 });
    io.observe(el); return () => io.disconnect();
  }, [c.miles]);
  return <><p className="phone-deal"><b className="cost">{usd(c.price)}</b>{c.status === "sold" ? "Sold" : <Link className="btn small" href={`/book?car=${slug}`}>Book a test drive</Link>}</p><dl className="numbers" ref={ref}><div><dt>horsepower</dt><dd data-to={c.power}>{c.power}</dd></div><div><dt>seconds to 60 mph</dt><dd data-to={c.sprint} data-dp="1">{c.sprint.toFixed(1)}</dd></div><div><dt>miles driven</dt><dd data-to={c.miles}>{num(c.miles)}</dd></div></dl></>;
}
export const Title = ({ slug }: { slug: string }) => { const c = useGarage().get(slug)!; return <h1><span>{c.year} {c.make}</span>{c.model}<span className="sr">, {nameOf(c)}</span></h1>; };

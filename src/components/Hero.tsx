"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BODIES, MAKES } from "@/lib/cars";
import { useGarage } from "./Garage";
import { ScrollTrigger, calm, gsap } from "./motion";
import { Strip } from "./strip";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The headlight film. It switches the lights on by itself, then scrolling drives the car towards you. */
export function Hero() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, quiet = calm();
    const strip = new Strip(canvas.current!, "lights", 73, (W, H, t) => {
      const r = 1664 / 2200, w = W < H ? Math.max(W, H * r * 0.9) : Math.max(W, H * r) * 1.02, h = w / r;
      const y = W < H ? 0 : Math.min(0, Math.max(H - h, H * 0.64 - h * mix(0.49, 0.56, t)));
      return { w, x: (W - w) / 2, y };
    }, 1664 / 2200);
    const pose = { intro: quiet ? 1 : 0, scroll: 0 };
    const draw = () => strip.draw(mix(0.3 * pose.intro, 1, pose.scroll));
    strip.resize();
    const ro = new ResizeObserver(() => strip.resize()); ro.observe(canvas.current!);
    const ctx = gsap.context(() => {
      if (quiet) return;
      gsap.to(pose, { scroll: 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5 } });
      gsap.to(".hero-copy", { yPercent: -60, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "38% top", scrub: true } });
      gsap.fromTo(".hero-second", { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: el, start: "42% top", end: "62% top", scrub: true } });
    }, el);
    strip.load(() => { el.classList.add("awake"); if (quiet) draw(); else gsap.to(pose, { intro: 1, duration: 2.6, delay: 0.25, ease: "power1.inOut", onUpdate: draw }); });
    return () => { strip.stop(); ro.disconnect(); gsap.killTweensOf(pose); ctx.revert(); };
  }, []);
  return (
    <section className="hero" ref={root}>
      <div className="hero-stick">
        <canvas ref={canvas} role="img" aria-label="A dark car in red smoke switches its headlights on" />
        <div className="hero-shade" />
        <div className="hero-copy"><h1>Cars worth staying up for</h1><p>Ten hand-picked cars, one showroom, and nobody chasing you round it.</p></div>
        <Finder />
        <div className="hero-second"><h2>Sit in it. Drive it. Then decide.</h2><p>Pick any car and any free hour. The keys will be on the desk.</p><Link className="btn" href="/book">Book a test drive</Link></div>
      </div>
    </section>
  );
}
function Finder() {
  const { cars } = useGarage(), router = useRouter();
  const [f, setF] = useState({ make: "", body: "", max: "" });
  const n = cars.filter((c) => c.status !== "sold" && (!f.make || c.make === f.make) && (!f.body || c.body === f.body) && (!f.max || c.price <= Number(f.max))).length;
  const go = (e: React.FormEvent) => { e.preventDefault(); const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v)); router.push(`/cars${q.size ? `?${q}` : ""}`); };
  return (
    <form className="finder" onSubmit={go}>
      <label>Make<select value={f.make} onChange={(e) => setF({ ...f, make: e.target.value })}><option value="">Any make</option>{MAKES.map((m) => <option key={m}>{m}</option>)}</select></label>
      <label>Shape<select value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })}><option value="">Any shape</option>{BODIES.map((m) => <option key={m}>{m}</option>)}</select></label>
      <label>Up to<select value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })}><option value="">Any price</option>{[50000, 100000, 160000, 250000].map((m) => <option key={m} value={m}>${m / 1000}k</option>)}</select></label>
      <button className="btn" disabled={!n}>{n ? `Show ${n} ${n === 1 ? "car" : "cars"}` : "No match"}</button>
    </form>
  );
}

/** The cover comes off the Corvette as you scroll; its numbers wind up like a rev counter. */
export function Reveal() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { get, open } = useGarage();
  const c = get("corvette-stingray-2017")!;
  useEffect(() => {
    const el = root.current!, quiet = calm(), R = 1.152;
    const strip = new Strip(canvas.current!, "reveal", 107, (W, H, t) => {
      const phone = W < H, w = phone ? W * 1.55 : Math.max(W * 1.04, H * R), h = w / R;
      const x = phone ? mix(-w * 0.1, -w * 0.2, t) : (W - w) / 2 + W * 0.01;
      return { w, x, y: phone ? H * 0.42 - h * 0.45 : Math.min(0, Math.max(H - h, H * 0.47 - h * 0.44)) };
    }, R);
    strip.resize();
    const ro = new ResizeObserver(() => strip.resize()); ro.observe(canvas.current!);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { strip.load(); strip.draw(quiet ? 1 : 0); io.disconnect(); } }, { rootMargin: "150% 0px" }); io.observe(el);
    const ctx = gsap.context(() => {
      if (quiet) return;
      const p = { t: 0 };
      gsap.to(p, { t: 1, ease: "none", onUpdate: () => strip.draw(p.t), scrollTrigger: { trigger: el, start: "top 35%", end: "bottom bottom", scrub: 0.5 } });
      gsap.to(".reveal-a", { autoAlpha: 0, y: -50, ease: "power1.in", scrollTrigger: { trigger: el, start: "12% top", end: "26% top", scrub: true } });
      gsap.fromTo(".reveal-b", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: el, start: "34% top", end: "48% top", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".wind", el).forEach((w) => {
        const to = Number(w.dataset.to), dp = Number(w.dataset.dp ?? 0), n = { v: 0 };
        gsap.to(n, { v: to, ease: "power2.out", onUpdate: () => { w.textContent = n.v.toFixed(dp); }, scrollTrigger: { trigger: el, start: "36% top", end: "60% top", scrub: 0.4 } });
      });
    }, el);
    return () => { strip.stop(); ro.disconnect(); io.disconnect(); ctx.revert(); };
  }, []);
  return (
    <section className="reveal" ref={root}>
      <div className="reveal-stick">
        <canvas ref={canvas} role="img" aria-label="A red cover slides off a red Corvette Stingray" />
        <div className="reveal-shade" />
        <div className="reveal-a"><h2>Something new came in this week</h2><p>Keep scrolling. We'll take the cover off.</p></div>
        <div className="reveal-b">
          <div><h2>{c.year} {c.model}</h2><p>{c.story}</p></div>
          <dl><div><dt>horsepower</dt><dd className="wind" data-to={c.power}>{c.power}</dd></div><div><dt>seconds to 60 mph</dt><dd className="wind" data-to={c.sprint} data-dp="1">{c.sprint}</dd></div><div><dt>litre V8</dt><dd className="wind" data-to="6.2" data-dp="1">6.2</dd></div></dl>
          <div className="acts"><Link className="btn" href={`/cars/${c.slug}`}>See this car</Link>{c.status === "available" && <button className="btn ghost" onClick={() => open({ kind: "hold", car: c.slug })}>Hold it for 48 hours</button>}</div>
        </div>
      </div>
    </section>
  );
}

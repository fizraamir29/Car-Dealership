"use client";
import Link from "next/link";
import { useRef } from "react";
import { tall, wide, type Photo } from "@/lib/photo";
import { Frame } from "./Frame";
import { gsap, useMotion } from "./motion";

const JOBS: { t: string; p: string; a: string; h: string; f: Photo }[] = [
  { t: "Every car is checked before you see it", p: "Brakes, tyres, paint depth, underside, history. You get the full report, including the parts we didn't like.", a: "See the cars", h: "/cars", f: wide(3849556, "Rear of a matte grey BMW M4 under bright workshop lights", 0.5, 0.55, 1) },
  { t: "Bring your old car, leave in another one", p: "Send us the details and we reply with a price. If you like it, it comes off the car you're buying.", a: "Get a price for your car", h: "/sell", f: tall(28467918, "Tail light of a blue Porsche in a dark garage", 0.55, 0.5, 1.5) },
  { t: "See the monthly cost before you ask", p: "Move the deposit and the years until the number works for you. No form, no phone call.", a: "Work out a payment", h: "/finance", f: wide(36033765, "Red leather cabin and steering wheel", 0.5, 0.5, 1.1) },
];
/** Three panels that stack: each one drives in over the last and pushes it back into the dark. */
export function Jobs() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, (el) => {
    const cards = gsap.utils.toArray<HTMLElement>(".job", el);
    cards.forEach((c, i) => {
      gsap.fromTo(c.querySelector("img"), { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top top", scrub: true } });
      if (cards[i + 1]) gsap.to(c.querySelector(".job-in"), { scale: 0.88, rotateX: 7, yPercent: -5, "--dark": 0.75, ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top top", scrub: true } });
    });
  });
  return <section className="jobs" ref={root} aria-label="What we do">{JOBS.map((j) => <div className="job" key={j.t}><div className="job-in"><div className="job-text"><h2>{j.t}</h2><p>{j.p}</p><Link className="btn" href={j.h}>{j.a}</Link></div><div className="job-pic"><Frame photo={j.f} ratio={1.1} size={[100, 55]} /></div></div></div>)}</section>;
}
/** Words light up one after another, like a street seen from a moving car. */
export function Lit({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useMotion(ref, (el) => { gsap.fromTo(el.querySelectorAll("span"), { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 45%", scrub: true } }); });
  return <section className="lit"><p ref={ref}>{text.split(" ").map((w, i) => <span key={i}>{w} </span>)}</p></section>;
}

"use client";
import { useEffect, useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}
export { gsap, ScrollTrigger };
export const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
export const calm = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs animations inside `ref` and removes every trace of them on unmount. Skipped for reduced motion. */
export function useMotion(ref: RefObject<HTMLElement | null>, run: (el: HTMLElement) => void | (() => void), deps: unknown[] = []) {
  useIso(() => {
    if (!ref.current || calm()) return;
    let undo: void | (() => void);
    const ctx = gsap.context(() => { undo = run(ref.current!); }, ref);
    return () => { undo?.(); ctx.revert(); };
  }, deps);
}
/** Calls `tick` every frame, but only while the element is on screen. */
export function whileVisible(el: Element, tick: (dt: number) => void) {
  let on = false;
  const step = (_: number, ms: number) => { if (on) tick(Math.min(ms, 40) / 1000); };
  const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
  io.observe(el);
  gsap.ticker.add(step);
  return () => { io.disconnect(); gsap.ticker.remove(step); };
}

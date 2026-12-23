"use client";
import { useEffect, useRef, useState } from "react";
import { useGarage } from "./Garage";
import { calm } from "./motion";
import type { StudioApi, View } from "./studio-scene";

const PAINTS = [["Ember red", "#b00018", false], ["Miami blue", "#1595a3", false], ["Chalk", "#d9dcdc", false], ["Racing green", "#0f3a2a", false], ["Solar yellow", "#e0a800", false], ["Midnight", "#0d1730", false], ["Matte graphite", "#33363b", true], ["Matte sand", "#a58a68", true]] as const;
const RIMS = [["Dark", "#2a2c31"], ["Silver", "#c9ccd0"], ["Bronze", "#7d5a34"]] as const;
const SIDES: [View, string][] = [["front", "Front"], ["side", "Side"], ["rear", "Rear"], ["wheel", "Wheel"], ["cabin", "Cabin"]];

export function Studio({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLElement>(null), api = useRef<StudioApi | null>(null);
  const { open } = useGarage();
  const [state, setState] = useState<"wait" | "ready" | "none">("wait");
  const [load, setLoad] = useState(0);
  const [paint, setPaint] = useState(0), [rim, setRim] = useState(0), [doors, setDoors] = useState(false), [lights, setLights] = useState(true), [side, setSide] = useState<View | "">("front");
  const H = heading;
  useEffect(() => {
    let gone = false;
    const begin = () => import("./studio-scene").then((m) => m.startStudio(canvas.current!, { calm: calm(), onProgress: (n) => !gone && setLoad(n) })).then((a) => { if (gone) return a.stop(); api.current = a; setState("ready"); }).catch((e) => { console.warn("3D is not available here:", e?.message); if (!gone) setState("none"); });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); begin(); } }, { rootMargin: "80% 0px" });
    io.observe(root.current!);
    return () => { gone = true; io.disconnect(); api.current?.stop(); api.current = null; };
  }, []);
  const off = state !== "ready";
  const spec = () => `I built this in the 3D studio: ${PAINTS[paint][0]} paint with ${RIMS[rim][0].toLowerCase()} wheels. Do you have, or can you find, something like it?`;
  return (
    <section className="studio" ref={root} aria-labelledby="studio-h">
      <div className="studio-stage">
        <H id="studio-h">Turn it round. Paint it. Open the doors.</H>
        <canvas ref={canvas} tabIndex={0} role="img" aria-label={`3D concept car in ${PAINTS[paint][0]}. Drag to turn it, or use the arrow keys.`} onPointerDown={() => setSide("")} onKeyDown={(e) => { if (e.key === "ArrowLeft") { api.current?.turn(0.4); setSide(""); } if (e.key === "ArrowRight") { api.current?.turn(-0.4); setSide(""); } }} />
        {state === "wait" && <p className="studio-load" role="status">Rolling the car in, {Math.round(load * 100)}%</p>}
        {state === "none" && <p className="studio-load" role="status">This browser can't show 3D. Every car on the list still has photos.</p>}
        {state === "ready" && <p className="studio-tip">Drag to turn the car</p>}
      </div>
      <div className="studio-desk">
        <fieldset disabled={off}><legend>Paint: {PAINTS[paint][0]}</legend><div className="paints">{PAINTS.map(([n, h, m], i) => <button key={n} style={{ "--c": h } as React.CSSProperties} className={m ? "matte" : ""} aria-pressed={i === paint} aria-label={n} onClick={() => { setPaint(i); api.current?.paint(h, m); }} />)}</div></fieldset>
        <fieldset disabled={off}><legend>Wheels</legend><div className="chips">{RIMS.map(([n, h], i) => <button className="chip" key={n} aria-pressed={i === rim} onClick={() => { setRim(i); api.current?.rims(h); }}>{n}</button>)}</div></fieldset>
        <fieldset disabled={off}><legend>Look at</legend><div className="chips">{SIDES.map(([v, t]) => <button className="chip" key={v} aria-pressed={side === v} onClick={() => { setSide(v); api.current?.view(v); }}>{t}</button>)}</div></fieldset>
        <fieldset disabled={off}><legend>Try it</legend><div className="chips"><button className="chip" aria-pressed={doors} onClick={() => { setDoors(!doors); api.current?.doors(!doors); }}>{doors ? "Close the doors" : "Open the doors"}</button><button className="chip" aria-pressed={lights} onClick={() => { setLights(!lights); api.current?.lights(!lights); }}>{lights ? "Lights off" : "Lights on"}</button></div></fieldset>
        <button className="btn" onClick={() => open({ kind: "ask", text: spec() })}>Ask us to find one like this</button>
        <p className="fine">A concept car, shown so you can play with colours. It is not in stock.</p>
      </div>
    </section>
  );
}

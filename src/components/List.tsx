"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef } from "react";
import { BODIES, MAKES, nameOf } from "@/lib/cars";
import { num, usd } from "@/lib/money";
import { CarCard } from "./CarCard";
import { Frame } from "./Frame";
import { useGarage } from "./Garage";
import { ScrollTrigger, calm, gsap, useIso } from "./motion";

const SORT = { new: "Just arrived", low: "Price, low to high", high: "Price, high to low", power: "Most power", miles: "Fewest miles" } as const;
type F = { make: string; body: string; max: string; sort: keyof typeof SORT; show: string };
const NONE: F = { make: "", body: "", max: "", sort: "new", show: "" };
const parse = (q: { get(k: string): string | null }): F => { const sort = q.get("sort") as F["sort"], max = q.get("max") ?? ""; return { make: MAKES.find((m) => m === q.get("make")) ?? "", body: BODIES.find((b) => b === q.get("body")) ?? "", max: /^\d{4,7}$/.test(max) ? max : "", sort: sort in SORT ? sort : "new", show: q.get("show") === "saved" ? "saved" : "" }; };
export function List() {
  const { cars, saved } = useGarage();
  const q = useSearchParams();
  // The address is the only place the filters live, so links, reload and the back button all agree.
  const f = useMemo(() => parse(q), [q]);
  const grid = useRef<HTMLDivElement>(null), before = useRef(new Map<string, DOMRect>());
  const list = useMemo(() => cars.filter((c) => (!f.make || c.make === f.make) && (!f.body || c.body === f.body) && (!f.max || c.price <= Number(f.max)) && (f.show !== "saved" || saved.includes(c.slug)))
    .sort((a, b) => Number(a.status === "sold") - Number(b.status === "sold") || (f.sort === "low" ? a.price - b.price : f.sort === "high" ? b.price - a.price : f.sort === "power" ? b.power - a.power : f.sort === "miles" ? a.miles - b.miles : b.arrived - a.arrived)), [cars, f, saved]);
  const change = (part: Partial<F>) => {
    before.current = new Map([...grid.current!.children].map((c) => [(c as HTMLElement).dataset.slug!, c.getBoundingClientRect()]));
    const n = { ...parse(new URLSearchParams(location.search)), ...part };
    const q = new URLSearchParams(Object.entries(n).filter(([k, v]) => v && !(k === "sort" && v === "new")));
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
  };
  useIso(() => {
    if (!before.current.size || calm()) return;
    [...grid.current!.children].forEach((x, i) => {
      const el = x as HTMLElement, was = before.current.get(el.dataset.slug!), is = el.getBoundingClientRect();
      if (was) gsap.fromTo(el, { x: was.left - is.left, y: was.top - is.top, rotation: 0, autoAlpha: 1 }, { x: 0, y: 0, duration: 0.75, ease: "expo.out", clearProps: "all", overwrite: true });
      else gsap.fromTo(el, { x: 160, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, delay: i * 0.03, ease: "expo.out", clearProps: "all", overwrite: true });
    });
    before.current = new Map(); ScrollTrigger.refresh();
  }, [list]);
  const sel = (k: "make" | "body" | "max" | "sort", label: string, any: string | null, opts: [string, string][]) => <label>{label}<select value={f[k]} onChange={(e) => change({ [k]: e.target.value })}>{any && <option value="">{any}</option>}{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  return (
    <>
      <div className="filters">
        {sel("make", "Make", "Any make", MAKES.map((m) => [m, m]))}{sel("body", "Shape", "Any shape", BODIES.map((m) => [m, m]))}{sel("max", "Up to", "Any price", [50000, 100000, 160000, 250000].map((m) => [String(m), usd(m)]))}{sel("sort", "Sort by", null, Object.entries(SORT))}
        <button className="chip" aria-pressed={f.show === "saved"} onClick={() => change({ show: f.show ? "" : "saved" })}>Saved only</button><p role="status">{list.length} {list.length === 1 ? "car" : "cars"}</p>
      </div>
      <div className="grid" ref={grid}>{list.map((c, i) => <div key={c.slug} data-slug={c.slug} className="grid-in" style={{ "--i": i } as React.CSSProperties}><CarCard slug={c.slug} first={i < 2} /></div>)}</div>
      {!list.length && <div className="empty"><p>{f.show ? "No saved cars match. Press the heart on a car to keep it here." : "No car matches all of that. Take one filter away and look again."}</p><button className="btn" onClick={() => change(NONE)}>Clear the filters</button></div>}
    </>
  );
}

export function Compare() {
  const { compare, cars, get, toggleCompare } = useGarage();
  const asked = [...new Set((useSearchParams().get("cars") ?? "").split(","))].filter((s) => get(s)).slice(0, 3);
  const picked = asked.length ? asked : null;
  const list = (picked ?? compare).map((s) => get(s)!);
  const drop = (s: string) => { if (compare.includes(s)) toggleCompare(s); const n = (picked ?? compare).filter((x) => x !== s); history.replaceState(null, "", n.length ? `?cars=${n.join(",")}` : location.pathname); };
  if (!list.length) return <div className="empty"><p>Tick “Compare” on two or three cars and they stand next to each other here.</p><Link className="btn" href="/cars">See the cars</Link></div>;
  const best = (get: (c: (typeof cars)[number]) => number, low = false) => { const v = list.map(get), b = low ? Math.min(...v) : Math.max(...v); return (c: (typeof cars)[number]) => list.length > 1 && get(c) === b && v.filter((x) => x === b).length === 1; };
  const rows: [string, (c: (typeof cars)[number]) => string, ((c: (typeof cars)[number]) => boolean)?, ((c: (typeof cars)[number]) => number)?][] = [
    ["Price", (c) => usd(c.price), best((c) => c.price, true)], ["Year", (c) => String(c.year), best((c) => c.year)], ["Miles", (c) => num(c.miles), best((c) => c.miles, true)],
    ["Power", (c) => `${c.power} hp`, best((c) => c.power), (c) => c.power / 640], ["0 to 60 mph", (c) => `${c.sprint} s`, best((c) => c.sprint, true), (c) => 2.6 / c.sprint],
    ["Engine", (c) => c.engine], ["Gearbox", (c) => c.gearbox], ["Driven wheels", (c) => c.drive], ["Seats", (c) => String(c.seats)],
  ];
  return (
    <div className="scroll"><table className="versus"><thead><tr><td />{list.map((c) => <th key={c.slug} scope="col"><Link href={`/cars/${c.slug}`}><Frame photo={c.photos[0]} ratio={1.5} size={[60, 25]} />{nameOf(c)}</Link><button className="text" onClick={() => drop(c.slug)}>Take out<span className="sr"> {nameOf(c)}</span></button></th>)}</tr></thead>
      <tbody>{rows.map(([t, v, win, bar]) => <tr key={t}><th scope="row">{t}</th>{list.map((c) => <td key={c.slug} className={win?.(c) ? "win" : ""}>{v(c)}{win?.(c) && <em>best</em>}{bar && <i className="bar" style={{ "--v": Math.min(1, bar(c)) } as React.CSSProperties} />}</td>)}</tr>)}</tbody></table></div>
  );
}

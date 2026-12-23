"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CARS, getCar, type Car, type LiveCar } from "@/lib/cars";

export type Panel = { kind: "menu" } | { kind: "hold"; car: string } | { kind: "ask"; car?: string; text?: string } | null;
type Row = Car & { status: LiveCar["status"] };
type Ctx = { cars: Row[]; get: (slug: string) => Row | undefined; refresh: () => void; loaded: boolean; saved: string[]; toggleSaved: (s: string) => void; compare: string[]; toggleCompare: (s: string) => void; clearCompare: () => void; panel: Panel; open: (p: Panel) => void; say: (t: string) => void };
const C = createContext<Ctx>(null!);
export const useGarage = () => useContext(C);
const read = (k: string): string[] => { try { const v = JSON.parse(localStorage.getItem(k) ?? "[]"); return Array.isArray(v) ? v.filter((s) => getCar(s)) : []; } catch { return []; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function GarageProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<LiveCar[] | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [panel, open] = useState<Panel>(null);
  const [toast, setToast] = useState<{ t: string; n: number } | null>(null);
  const refresh = useCallback(() => { fetch("/api/cars").then((r) => (r.ok ? r.json() : null)).then((d) => Array.isArray(d) && setLive(d)).catch(() => {}); }, []);
  useEffect(() => { setSaved(read("ember-saved")); setCompare(read("ember-compare").slice(0, 3)); refresh(); }, [refresh]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3400); return () => clearTimeout(id); }, [toast]);
  const say = useCallback((t: string) => setToast({ t, n: Date.now() }), []);
  const cars = useMemo<Row[]>(() => CARS.map((c) => { const l = live?.find((x) => x.slug === c.slug); return { ...c, price: l?.price ?? c.price, miles: l?.miles ?? c.miles, status: l?.status ?? "available" }; }), [live]);
  const toggleSaved = useCallback((s: string) => setSaved((v) => { const n = v.includes(s) ? v.filter((x) => x !== s) : [...v, s]; write("ember-saved", n); return n; }), []);
  const toggleCompare = (s: string) => {
    if (!compare.includes(s) && compare.length >= 3) return say("You can compare three cars. Take one out first.");
    const n = compare.includes(s) ? compare.filter((x) => x !== s) : [...compare, s];
    write("ember-compare", n); setCompare(n);
  };
  const clearCompare = () => { write("ember-compare", []); setCompare([]); };
  return <C.Provider value={{ cars, get: (s) => cars.find((c) => c.slug === s), refresh, loaded: live !== null, saved, toggleSaved, compare, toggleCompare, clearCompare, panel, open, say }}>{children}<div className="toast" role="status" aria-live="polite">{toast && <p key={toast.n}>{toast.t}</p>}</div></C.Provider>;
}

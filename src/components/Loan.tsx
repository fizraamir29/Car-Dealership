"use client";
import Link from "next/link";
import { useState } from "react";
import { nameOf } from "@/lib/cars";
import { RATE, TERMS, loan, usd } from "@/lib/money";
import { useGarage } from "./Garage";

/** Monthly payment dial. The needle and the number move together. */
export function Loan({ slug }: { slug?: string }) {
  const { cars, get } = useGarage();
  const [pick, setPick] = useState(slug ?? "corvette-stingray-2017");
  const c = get(pick)!;
  const [part, setPart] = useState(20), [term, setTerm] = useState(60);
  const deposit = Math.round((c.price * part) / 100 / 100) * 100;
  const l = loan(c.price, deposit, term), top = loan(c.price, 0, TERMS[0]).monthly;
  const turn = Math.min(1, l.monthly / top);
  return (
    <div className="loan">
      <div className="loan-in">
        {!slug && <label className="pick">Car<select value={pick} onChange={(e) => setPick(e.target.value)}>{cars.filter((x) => x.status !== "sold").map((x) => <option key={x.slug} value={x.slug}>{nameOf(x)}, {usd(x.price)}</option>)}</select></label>}
        <label>Deposit <output>{usd(deposit)}</output><input type="range" min={0} max={60} step={5} value={part} onChange={(e) => setPart(Number(e.target.value))} aria-valuetext={usd(deposit)} style={{ "--v": `${(part / 60) * 100}%` } as React.CSSProperties} /></label>
        <fieldset><legend>Pay over</legend><div className="chips">{TERMS.map((t) => <button type="button" className="chip" key={t} aria-pressed={t === term} onClick={() => setTerm(t)}>{t / 12} years</button>)}</div></fieldset>
      </div>
      <div className="dial" style={{ "--turn": turn } as React.CSSProperties}>
        <svg viewBox="0 0 220 220" aria-hidden><path className="dial-back" pathLength={100} d="M40.5 179.5a98 98 0 1 1 139 0" /><path className="dial-run" pathLength={100} d="M40.5 179.5a98 98 0 1 1 139 0" />{Array.from({ length: 11 }, (_, i) => <line key={i} x1="110" y1="26" x2="110" y2={i % 5 ? 33 : 39} transform={`rotate(${-135 + i * 27} 110 110)`} />)}<g className="needle"><path d="M110 34l3.5 60h-7z" /></g></svg>
        <p aria-live="polite"><b>{usd(l.monthly)}</b>a month</p>
      </div>
      <dl className="loan-sum"><div><dt>You borrow</dt><dd>{usd(l.borrowed)}</dd></div><div><dt>Interest over {term / 12} years</dt><dd>{usd(l.interest)}</dd></div><div><dt>You pay in total</dt><dd>{usd(l.total)}</dd></div></dl>
      <p className="fine">Example at {RATE}% a year. It is a guide, not an offer. Your rate depends on a credit check. {!slug && <Link href={`/cars/${pick}`}>See this car</Link>}</p>
    </div>
  );
}

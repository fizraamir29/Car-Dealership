"use client";
import Link from "next/link";
import { useState } from "react";
import { Form, PERSON } from "./Form";
export function Sell() {
  const [done, setDone] = useState(false);
  if (done) return <div className="done" role="status"><h2>Got it. We're looking at your car.</h2><p>We reply with a price within one working day. If you say yes, bring the car, the keys and the papers.</p><Link className="btn" href="/cars">See what you could swap it for</Link></div>;
  return <Form to="/api/leads" extra={{ kind: "sell" }} button="Send my car" busyText="Sending" onDone={() => { setDone(true); scrollTo({ top: 0 }); }}
    fields={[{ name: "car", label: "Make, model and year", hint: "Volkswagen Golf GTI, 2016" }, { name: "miles", label: "Miles", hint: "60,000" }, { name: "shape", label: "Condition, damage, extras (optional)", long: true, hint: "Small dent on the left door, new tyres" }, ...PERSON]}
    build={({ car, miles, shape, ...me }) => ({ ...me, details: car.trim() ? `${car.trim()}${miles.trim() ? `, ${miles.trim()} miles` : ""}${shape.trim() ? `. ${shape.trim()}` : ""}` : "" })} />;
}

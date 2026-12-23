import type { Metadata } from "next";
import { Frame } from "@/components/Frame";
import { Sell } from "@/components/Sell";
import { tall } from "@/lib/photo";
export const metadata: Metadata = { title: "Sell your car" };
export default function Page() {
  return <div className="page split"><div><h1>Sell us your car</h1><p className="lead">Tell us what you have. We reply with a price within one working day, and it stays good for a week.</p><Sell /></div><div className="split-pic"><Frame photo={tall(28467918, "Blue Porsche in a dark garage with its rear light on", 0.5, 0.5, 1.05)} ratio={0.8} size={[92, 40]} first /></div></div>;
}

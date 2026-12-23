import type { Metadata } from "next";
import Link from "next/link";
import { Frame } from "@/components/Frame";
import { tall, wide } from "@/lib/photo";
export const metadata: Metadata = { title: "Visit" };
export default function Page() {
  return <div className="page"><h1>Come and look around</h1><div className="visit"><Frame photo={wide(3849556, "Matte grey car under workshop strip lights", 0.5, 0.5, 1.05)} ratio={1.5} size={[92, 60]} first /><div><h2>18 Foundry Lane</h2><p>Monday to Saturday, 10 am to 6 pm. Closed on Sundays. Parking is in the yard behind the building, next to the red door.</p><p>There is coffee, there is no sales pitch, and you can sit in anything that is unlocked.</p><Link className="btn" href="/book">Book a test drive</Link></div></div>
  <dl className="answers"><div><dt>What do I need for a test drive?</dt><dd>A driving licence you have had for at least two years. We cover the insurance for the drive.</dd></div><div><dt>Can I hold a car?</dt><dd>Yes, for 48 hours, free. Press “Hold it for 48 hours” on the car.</dd></div><div><dt>What if something breaks later?</dt><dd>Every car leaves with a six month warranty on engine, gearbox and brakes.</dd></div><div><dt>Is this a real dealership?</dt><dd>No. Ember Row is a demo built for a portfolio. Bookings are saved so you can try the whole flow, but there is no showroom.</dd></div></dl><div className="visit-low"><Frame photo={tall(14445435, "Matte black SUV under strip lights", 0.45, 0.5, 1, 0.8)} ratio={2.2} size={[92, 92]} /></div></div>;
}

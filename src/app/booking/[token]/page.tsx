import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CancelButton } from "@/components/Book";
import { Frame } from "@/components/Frame";
import { getCar, nameOf } from "@/lib/cars";
import { bookingByToken } from "@/lib/desk";
import { sayDay, sayHour } from "@/lib/slots";
export const metadata: Metadata = { title: "Your test drive", referrer: "no-referrer" };
export const dynamic = "force-dynamic";
export default async function Page({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string }> }) {
  const token = (await params).token, b = await bookingByToken(token), c = b && getCar(b.car);
  if (!b || !c) notFound();
  const fresh = (await searchParams).new === "1" && b.status === "booked";
  const title = b.status === "cancelled" ? "This test drive is cancelled" : b.status === "done" ? "Hope you enjoyed the drive" : fresh ? `See you ${sayDay(b.day).split(",")[0]}, ${b.name.split(" ")[0]}` : "Your test drive";
  return (
    <div className={`page booked ${fresh ? "fresh" : ""}`}>
      <div className="booked-pic"><Frame photo={c.photos[0]} ratio={1.5} size={[92, 55]} first /></div>
      <div className="booked-text"><h1>{title}</h1>
        <dl><div><dt>Car</dt><dd><Link href={`/cars/${c.slug}`}>{nameOf(c)}</Link></dd></div><div><dt>Day</dt><dd>{sayDay(b.day)}</dd></div><div><dt>Time</dt><dd>{sayHour(b.hour)}, New York time</dd></div><div><dt>Where</dt><dd>18 Foundry Lane</dd></div><div><dt>Booking</dt><dd>{b.number}</dd></div></dl>
        {b.status === "booked" ? <><p>Bring your driving licence. Keep this page: it is the only place to change your booking.</p><div className="acts"><a className="btn" href={`/api/bookings/${token}/calendar`} download>Add to my calendar</a><CancelButton token={token} /></div></> : <Link className="btn" href={`/book?car=${c.slug}`}>Book another time</Link>}
      </div>
    </div>
  );
}

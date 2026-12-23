import type { Metadata } from "next";
import { isAdmin } from "@/lib/auth";
import { getCar, nameOf } from "@/lib/cars";
import { isTemporary } from "@/lib/db";
import { deskData } from "@/lib/desk";
import { sayDay, sayHour } from "@/lib/slots";
import { act, logout, saveCar } from "./actions";
import { Login } from "./Login";
export const metadata: Metadata = { title: "Desk" };
export const dynamic = "force-dynamic";
const car = (s: string) => { const c = getCar(s); return c ? nameOf(c) : s; };
const Do = ({ id, what, text }: { id: number; what: string; text: string }) => <form action={act}><input type="hidden" name="id" value={id} /><button className="btn small ghost" name="what" value={what}>{text}</button></form>;
export default async function Admin() {
  if (!(await isAdmin())) return <Login />;
  const { cars, bookings, holds, leads } = await deskData();
  const open = bookings.filter((b) => b.status === "booked");
  return (
    <div className="admin">
      <header><h1>Ember Row desk</h1><nav><a href="/">Open the site</a><form action={logout}><button className="text">Sign out</button></form></nav></header>
      {isTemporary() && <p role="status"><b>Demo data.</b> No database is connected, so bookings and changes here disappear when the server restarts. Add DATABASE_URL to keep them.</p>}
      <p className="lead">{open.length} test {open.length === 1 ? "drive" : "drives"} coming up, {holds.length} {holds.length === 1 ? "car" : "cars"} on hold, {leads.filter((l: any) => !l.done).length} {leads.filter((l: any) => !l.done).length === 1 ? "message" : "messages"} to answer.</p>
      <h2>Test drives</h2>
      {!bookings.length ? <p>No test drives yet. Book one on the site and it shows up here.</p> : <div className="scroll"><table><thead><tr><th>When</th><th>Car</th><th>Driver</th><th>Note</th><th>Status</th><th>Next</th></tr></thead><tbody>{bookings.map((b) => <tr key={b.id}><td><b>{sayDay(b.day, "short")}</b><br />{sayHour(b.hour)}</td><td>{car(b.car)}<br /><a href={`/booking/${b.token}`}>{b.number}</a></td><td>{b.name}<br />{b.phone}<br />{b.email}</td><td>{b.note || "None"}</td><td><span className={`status ${b.status}`}>{b.status}</span></td><td>{b.status === "booked" && <><Do id={b.id} what="done" text="Mark done" /><Do id={b.id} what="cancelled" text="Cancel" /></>}</td></tr>)}</tbody></table></div>}
      <h2>Cars on hold</h2>
      {!holds.length ? <p>Nobody is holding a car right now.</p> : <div className="scroll"><table><thead><tr><th>Car</th><th>Who</th><th>Until</th><th>Next</th></tr></thead><tbody>{holds.map((h: any) => <tr key={h.id}><td>{car(h.car)}</td><td>{h.name}<br />{h.phone}<br />{h.email}</td><td>{new Date(h.until).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" })}</td><td><Do id={h.id} what="release" text="Release" /></td></tr>)}</tbody></table></div>}
      <h2>Messages</h2>
      {!leads.length ? <p>No messages yet.</p> : <div className="scroll"><table><thead><tr><th>About</th><th>Message</th><th>Who</th><th>Next</th></tr></thead><tbody>{leads.map((l: any) => <tr key={l.id} className={l.done ? "off" : ""}><td>{{ sell: "Wants to sell", question: "Question", studio: "3D studio" }[l.kind as string]}</td><td>{l.details}</td><td>{l.name}<br />{l.phone}<br />{l.email}</td><td><Do id={l.id} what="lead" text={l.done ? "Open again" : "Mark answered"} /></td></tr>)}</tbody></table></div>}
      <h2>Stock</h2>
      <div className="stock">{cars.map((c) => <form action={saveCar} key={`${c.slug}-${c.price}-${c.miles}-${c.status}`}><b>{car(c.slug)}{c.status === "held" ? " (on hold)" : ""}</b><input type="hidden" name="slug" value={c.slug} /><label>Price $<input name="price" defaultValue={c.price} inputMode="numeric" /></label><label>Miles<input name="miles" defaultValue={c.miles} inputMode="numeric" /></label><label className="cmp"><input type="checkbox" name="sold" defaultChecked={c.status === "sold"} />Sold</label><button className="btn small">Save</button></form>)}</div>
    </div>
  );
}

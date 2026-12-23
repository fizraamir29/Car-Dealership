import { randomBytes, randomInt } from "node:crypto";
import { z } from "zod";
import { getDb, type Db } from "./db";
import { getCar, nameOf, type LiveCar } from "./cars";
import { HOURS, LANES, canBook, openDays } from "./slots";

const text = (what: string, max = 120) => z.string({ error: `Enter your ${what}` }).trim().min(1, `Enter your ${what}`).max(max, `That ${what} is too long`);
const person = {
  name: text("name"),
  email: z.string({ error: "Enter your email" }).trim().toLowerCase().max(160).pipe(z.email("Enter an email like name@example.com")),
  phone: z.string({ error: "Enter your phone number" }).trim().regex(/^[+\d\s()-]{7,25}$/, "Enter a phone number we can call, digits only"),
};
export const BookingInput = z.object({ requestId: z.uuid(), car: z.string().max(80), day: z.string().max(10), hour: z.string().max(5), note: z.string().trim().max(500, "Keep the note under 500 characters").default(""), ...person });
export const HoldInput = z.object({ car: z.string().max(80), ...person });
export const LeadInput = z.object({ requestId: z.uuid(), kind: z.enum(["sell", "question", "studio"]), details: z.string({ error: "Tell us a little more" }).trim().min(3, "Tell us a little more").max(2000, "Keep it under 2,000 characters"), ...person, phone: z.string().trim().max(25).regex(/^[+\d\s()-]*$/, "Use digits only for the phone number").default("") });

/** An error with a sentence that can be shown to the visitor. */
export class Refused extends Error {}
const token = () => randomBytes(18).toString("base64url");
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const number = () => "ER-" + Array.from({ length: 6 }, () => ABC[randomInt(ABC.length)]).join("");
const clash = (e: unknown, index: string) => (e as any)?.code === "23505" && `${(e as any)?.constraint ?? ""} ${(e as any)?.message ?? ""}`.includes(index);

export async function liveCars(): Promise<LiveCar[]> {
  const db = await getDb();
  return db.query<LiveCar>(`SELECT c.slug, c.price, c.miles, CASE WHEN c.status = 'sold' THEN 'sold' WHEN h.id IS NOT NULL THEN 'held' ELSE 'available' END AS status
    FROM cars c LEFT JOIN holds h ON h.car = c.slug AND NOT h.released AND h.until > now()`);
}
const live = async (slug: string) => (await liveCars()).find((c) => c.slug === slug);

/** Free hours for one car: taken by that car, or by every salesperson at once. */
export async function freeSlots(car: string, now = new Date()) {
  const db = await getDb();
  const days = openDays(now);
  if (!days.length) return [];
  const taken = await db.query<any>("SELECT car, day, hour FROM bookings WHERE status = 'booked' AND day >= $1", [days[0]]);
  return days.map((day) => ({ day, hours: HOURS.filter((h) => { const at = taken.filter((t) => t.day === day && t.hour === h); return canBook(day, h, now) && at.length < LANES && !at.some((t) => t.car === car); }) }));
}

export async function book(input: z.infer<typeof BookingInput>, now = new Date()): Promise<{ token: string; number: string }> {
  const db = await getDb();
  const same = async () => (await db.query<any>("SELECT token, number FROM bookings WHERE request_id = $1", [input.requestId]))[0];
  const before = await same();
  if (before) return before;
  const car = getCar(input.car) && (await live(input.car));
  if (!car) throw new Refused("We can't find that car. Pick one from the list.");
  if (car.status === "sold") throw new Refused("That car was just sold. Pick another one and keep your time.");
  if (!canBook(input.day, input.hour, now)) throw new Refused("That time can't be booked any more. Pick another one.");
  for (let lane = 1; lane <= LANES; lane++) {
    try {
      const [row] = await db.query<any>(
        "INSERT INTO bookings (number, token, request_id, car, day, hour, lane, name, email, phone, note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING token, number",
        [number(), token(), input.requestId, input.car, input.day, input.hour, lane, input.name, input.email, input.phone, input.note]);
      return row;
    } catch (e) {
      if (clash(e, "request_id")) return (await same())!;
      if (clash(e, "one_drive_per_car")) { const mine = await same(); if (mine) return mine; throw new Refused("Someone just took this car at that time. Pick another hour."); }
      if (!clash(e, "one_drive_per_lane")) throw e;
    }
  }
  throw new Refused("That hour just filled up. Pick another one.");
}

export type Booking = { id: number; number: string; token: string; car: string; day: string; hour: string; name: string; email: string; phone: string; note: string; status: "booked" | "done" | "cancelled"; created_at: string };
export async function bookingByToken(t: string): Promise<Booking | null> {
  const db = await getDb();
  return (await db.query<Booking>("SELECT * FROM bookings WHERE token = $1", [t]))[0] ?? null;
}
export async function cancelBooking(t: string) {
  const db = await getDb();
  return (await db.query("UPDATE bookings SET status = 'cancelled' WHERE token = $1 AND status = 'booked' RETURNING id", [t])).length > 0;
}

export const HOLD_HOURS = 48;
export async function hold(input: z.infer<typeof HoldInput>): Promise<{ token: string; until: string }> {
  const db = await getDb();
  const car = getCar(input.car) && (await live(input.car));
  if (!car || car.status === "sold") throw new Refused("That car is not for sale any more.");
  try {
    return await db.tx(async (d) => {
      await d.query("UPDATE holds SET released = true WHERE car = $1 AND NOT released AND until <= now()", [input.car]);
      const [row] = await d.query<any>("INSERT INTO holds (token, car, name, email, phone, until) VALUES ($1,$2,$3,$4,$5, now() + $6 * interval '1 hour') RETURNING token, until", [token(), input.car, input.name, input.email, input.phone, HOLD_HOURS]);
      return { token: row.token, until: new Date(row.until).toISOString() };
    });
  } catch (e) {
    if (clash(e, "one_hold_per_car")) throw new Refused(`Someone else is already holding the ${nameOf(getCar(input.car)!)}. You can still book a test drive.`);
    throw e;
  }
}
export async function lead(input: z.infer<typeof LeadInput>) {
  const db = await getDb();
  await db.query("INSERT INTO leads (request_id, kind, name, email, phone, details) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (request_id) DO NOTHING", [input.requestId, input.kind, input.name, input.email, input.phone, input.details]);
}

/* ---- admin ---- */
export async function deskData() {
  const db = await getDb();
  const [cars, bookings, holds, leads] = await Promise.all([
    liveCars(),
    db.query<Booking>("SELECT * FROM bookings ORDER BY (status = 'booked') DESC, day, hour, id LIMIT 200"),
    db.query<any>("SELECT * FROM holds WHERE NOT released AND until > now() ORDER BY until"),
    db.query<any>("SELECT * FROM leads ORDER BY done, id DESC LIMIT 200"),
  ]);
  return { cars, bookings, holds, leads };
}
export async function setBooking(id: number, status: "done" | "cancelled") {
  await (await getDb()).query("UPDATE bookings SET status = $2 WHERE id = $1 AND status = 'booked'", [id, status]);
}
export async function releaseHold(id: number) { await (await getDb()).query("UPDATE holds SET released = true WHERE id = $1", [id]); }
export async function finishLead(id: number) { await (await getDb()).query("UPDATE leads SET done = NOT done WHERE id = $1", [id]); }
export async function setCar(slug: string, price: number, miles: number, sold: boolean) {
  if (!getCar(slug) || !Number.isInteger(price) || price < 1 || price > 9_999_999 || !Number.isInteger(miles) || miles < 0 || miles > 999_999) return false;
  await (await getDb()).query("UPDATE cars SET price = $2, miles = $3, status = $4 WHERE slug = $1", [slug, price, miles, sold ? "sold" : "available"]);
  return true;
}

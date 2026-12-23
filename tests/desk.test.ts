import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { CARS, getCar } from "@/lib/cars";
import { place } from "@/lib/photo";
import { loan } from "@/lib/money";
import { canBook, openDays, sayHour, showroomNow, toUtc, weekday } from "@/lib/slots";
import { BookingInput, HoldInput, LeadInput, Refused, book, bookingByToken, cancelBooking, deskData, freeSlots, hold, lead, liveCars, releaseHold, setCar } from "@/lib/desk";
import { checkPassword, checkSession, makeSession } from "@/lib/auth";

// Wednesday 6 January 2027, 9:30 in New York
const NOW = new Date("2027-01-06T14:30:00Z");
const me = { name: "Ana Ruiz", email: "Ana@Example.com ", phone: "+1 555 010 1234" };
const drive = (car: string, day: string, hour: string, extra = {}) => BookingInput.parse({ requestId: randomUUID(), car, day, hour, ...me, ...extra });

describe("stock", () => {
  it("has unique cars with photos that fill their frame", () => {
    expect(new Set(CARS.map((c) => c.slug)).size).toBe(CARS.length);
    for (const c of CARS) for (const p of c.photos) for (const r of [0.8, 1, 1.5, 2]) { const b = place(p, r); expect(b.left).toBeLessThanOrEqual(0); expect(b.top).toBeLessThanOrEqual(0); expect(b.left + b.w).toBeGreaterThan(0.9999); expect(b.top + b.h).toBeGreaterThan(0.9999); }
  });
});
describe("finance", () => {
  it("matches the loan formula", () => {
    const l = loan(46900, 6900, 60, 7.9);
    expect(l.borrowed).toBe(40000); expect(l.monthly).toBe(810); expect(l.total).toBe(6900 + 810 * 60);
  });
  it("handles no interest, full deposit and silly deposits", () => { expect(loan(12000, 0, 24, 0).monthly).toBe(500); expect(loan(100, 100, 24)).toMatchObject({ monthly: 0, interest: 0 }); expect(loan(100, 999, 24).borrowed).toBe(0); expect(loan(100, -5, 24, 0).borrowed).toBe(100); });
});
describe("opening hours", () => {
  it("uses the showroom clock", () => expect(showroomNow(NOW)).toEqual({ day: "2027-01-06", minutes: 570 }));
  it("needs two hours notice, skips Sundays, past days and far days", () => {
    expect(canBook("2027-01-06", "11:00", NOW)).toBe(false); expect(canBook("2027-01-06", "12:00", NOW)).toBe(true);
    expect(canBook("2027-01-10", "12:00", NOW)).toBe(false); expect(canBook("2027-01-05", "12:00", NOW)).toBe(false);
    expect(canBook("2027-03-10", "12:00", NOW)).toBe(false); expect(canBook("2027-01-07", "09:00", NOW)).toBe(false); expect(canBook("2027-99-99", "12:00", NOW)).toBe(false);
    expect(openDays(NOW).every((d) => weekday(d) !== 0)).toBe(true);
  });
  it("keeps the right moment in winter and summer", () => { expect(toUtc("2027-01-07", "10:00").toISOString()).toBe("2027-01-07T15:00:00.000Z"); expect(toUtc("2027-07-07", "10:00").toISOString()).toBe("2027-07-07T14:00:00.000Z"); expect(sayHour("13:00")).toBe("1:00 pm"); });
});
describe("test drives", () => {
  it("books, shows and frees the hour again", async () => {
    const { token, number } = await book(drive("huracan-2018", "2027-01-07", "10:00"), NOW);
    expect(await bookingByToken(token)).toMatchObject({ number, email: "ana@example.com", status: "booked" });
    const hours = async () => (await freeSlots("huracan-2018", NOW)).find((d) => d.day === "2027-01-07")!.hours;
    expect(await hours()).not.toContain("10:00");
    expect(await cancelBooking(token)).toBe(true); expect(await cancelBooking(token)).toBe(false);
    expect(await hours()).toContain("10:00");
  });
  it("gives one car at one time to one person", async () => {
    const r = await Promise.allSettled(Array.from({ length: 6 }, () => book(drive("audi-r8-2020", "2027-01-08", "11:00"), NOW)));
    expect(r.filter((x) => x.status === "fulfilled").length).toBe(1);
    expect(r.filter((x) => x.status === "rejected").every((x: any) => x.reason instanceof Refused)).toBe(true);
  });
  it("never books more drives than salespeople", async () => {
    const r = await Promise.allSettled(CARS.slice(0, 6).map((c) => book(drive(c.slug, "2027-01-09", "14:00"), NOW)));
    expect(r.filter((x) => x.status === "fulfilled").length).toBe(2);
    expect((await freeSlots("ford-mustang-2021", NOW)).find((d) => d.day === "2027-01-09")!.hours).not.toContain("14:00");
  });
  it("makes one booking from a double click", async () => {
    const d = drive("bmw-m4-2018", "2027-01-11", "15:00");
    const [a, b] = await Promise.all([book(d, NOW), book(d, NOW)]);
    expect(a.token).toBe(b.token);
  });
  it("refuses unknown and sold cars", async () => {
    await expect(book(drive("nope", "2027-01-11", "10:00"), NOW)).rejects.toBeInstanceOf(Refused);
    await setCar("amg-g63-2021", 150000, 19000, true);
    await expect(book(drive("amg-g63-2021", "2027-01-11", "10:00"), NOW)).rejects.toThrow("sold");
    await expect(hold(HoldInput.parse({ car: "amg-g63-2021", ...me }))).rejects.toBeInstanceOf(Refused);
    await setCar("amg-g63-2021", 158000, 18600, false);
  });
});
describe("holds and leads", () => {
  it("holds a car for one person", async () => {
    const r = await Promise.allSettled(Array.from({ length: 4 }, () => hold(HoldInput.parse({ car: "ferrari-roma-2021", ...me }))));
    expect(r.filter((x) => x.status === "fulfilled").length).toBe(1);
    expect((await liveCars()).find((c) => c.slug === "ferrari-roma-2021")!.status).toBe("held");
    await releaseHold((await deskData()).holds[0].id);
    expect((await liveCars()).find((c) => c.slug === "ferrari-roma-2021")!.status).toBe("available");
  });
  it("saves a lead once", async () => {
    const l = LeadInput.parse({ requestId: randomUUID(), kind: "sell", details: "2016 Golf, 60,000 miles", ...me });
    await lead(l); await lead(l);
    expect((await deskData()).leads.length).toBe(1);
  });
  it("checks forms and admin numbers", async () => {
    expect(BookingInput.safeParse({}).success).toBe(false); expect(HoldInput.safeParse({ car: "x", ...me, phone: "abc" }).success).toBe(false);
    expect(await setCar("huracan-2018", -1, 0, false)).toBe(false); expect(await setCar("nope", 1, 0, false)).toBe(false); expect(getCar("nope")).toBeUndefined();
  });
});
describe("admin", () => { it("accepts only its own cookies and password", () => { const s = makeSession(); expect(checkSession(s)).toBe(true); expect(checkSession(s + "x")).toBe(false); expect(checkSession(s, Date.now() + 13 * 3600_000)).toBe(false); expect(checkPassword("test-password-1")).toBe(true); expect(checkPassword("no")).toBe(false); }); });

import { bookingByToken } from "@/lib/desk";
import { getCar, nameOf } from "@/lib/cars";
import { fail } from "@/lib/http";
import { toUtc } from "@/lib/slots";
const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const b = await bookingByToken((await params).token);
  if (!b || b.status !== "booked") return fail("This booking is not active.", 404);
  const start = toUtc(b.day, b.hour);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ember Row//Test drive//EN", "BEGIN:VEVENT", `UID:${b.number}@emberrow.example`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + 45 * 60000))}`, `SUMMARY:Test drive: ${nameOf(getCar(b.car)!)}`, "LOCATION:Ember Row\\, 18 Foundry Lane", `DESCRIPTION:Booking ${b.number}. Bring your driving licence.`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="test-drive-${b.number}.ics"` } });
}

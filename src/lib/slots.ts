/** Opening hours of the showroom, always in the showroom's own time zone. */
export const ZONE = "America/New_York";
export const HOURS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
export const DAYS_AHEAD = 21;
/** How many test drives can happen at the same time (one salesperson each). */
export const LANES = 2;
const NOTICE_MINUTES = 120;

export function showroomNow(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
const add = (day: string, n: number) => { const d = new Date(`${day}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();
/** Closed on Sundays. */
export const isOpen = (day: string) => weekday(day) !== 0;
export function openDays(now = new Date()) {
  const today = showroomNow(now).day;
  return Array.from({ length: DAYS_AHEAD }, (_, i) => add(today, i)).filter((d) => isOpen(d) && HOURS.some((h) => canBook(d, h, now)));
}
const mins = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
export function canBook(day: string, hour: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T12:00:00Z`)) || !HOURS.includes(hour) || !isOpen(day)) return false;
  const n = showroomNow(now);
  if (day < n.day || day > add(n.day, DAYS_AHEAD - 1)) return false;
  return day > n.day || mins(hour) >= n.minutes + NOTICE_MINUTES;
}
export const sayDay = (day: string, style: "long" | "short" = "long") => new Intl.DateTimeFormat("en-US", { weekday: style, day: "numeric", month: style, timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
export const sayHour = (h: string) => { const n = Number(h.slice(0, 2)); return `${n % 12 || 12}:${h.slice(3)} ${n < 12 ? "am" : "pm"}`; };

/** The real moment of a showroom time, also across daylight saving. */
export function toUtc(day: string, hour: string) {
  const guess = new Date(`${day}T${hour}:00Z`);
  const seen = showroomNow(guess);
  const diff = (Date.parse(`${seen.day}T00:00:00Z`) + seen.minutes * 60000) - +guess;
  return new Date(+guess - diff);
}

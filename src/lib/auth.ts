import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";

const NAME = "ember_admin";
const HOURS = 12;
const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or shorter than 32 characters. Run `npm run setup`.");
  return s;
};
const sign = (v: string) => createHmac("sha256", secret()).update(v + (process.env.ADMIN_PASSWORD ?? "")).digest("base64url");
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const makeSession = (now = Date.now()) => {
  const until = String(now + HOURS * 3600_000);
  return `${until}.${sign(until)}`;
};
export const checkSession = (v: string | undefined, now = Date.now()) => {
  if (!canSignIn()) return false;
  const [until, mac] = (v ?? "").split(".");
  return Boolean(until && mac && same(mac, sign(until)) && Number(until) > now);
};
export const checkPassword = (p: string) => Boolean(process.env.ADMIN_PASSWORD) && same(p, process.env.ADMIN_PASSWORD!);

export const canSignIn = () => Boolean(process.env.ADMIN_PASSWORD) && (process.env.SESSION_SECRET ?? "").length >= 32;

export async function signIn() {
  (await cookies()).set(NAME, makeSession(), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL), path: "/", maxAge: HOURS * 3600 });
}
export async function signOut() {
  (await cookies()).delete(NAME);
}
export async function isAdmin() {
  return checkSession((await cookies()).get(NAME)?.value);
}

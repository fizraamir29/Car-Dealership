"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canSignIn, checkPassword, isAdmin, signIn, signOut } from "@/lib/auth";
import { finishLead, releaseHold, setBooking, setCar } from "@/lib/desk";
import { tooMany } from "@/lib/http";
export async function login(_: string, data: FormData) {
  if (await tooMany("login", 8, 15)) return "Too many tries. Wait 15 minutes.";
  if (!canSignIn()) return "Sign-in isn't set up. Add ADMIN_PASSWORD and SESSION_SECRET (32 or more characters) to the environment variables, then deploy again.";
  if (!checkPassword(String(data.get("password") ?? ""))) return "That password is not right. It is ADMIN_PASSWORD in .env.local, or in the project settings on Vercel.";
  await signIn(); redirect("/admin");
}
export async function logout() { await signOut(); redirect("/admin"); }
export async function act(data: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(data.get("id")), what = String(data.get("what"));
  if (Number.isInteger(id)) { if (what === "done" || what === "cancelled") await setBooking(id, what); if (what === "release") await releaseHold(id); if (what === "lead") await finishLead(id); }
  revalidatePath("/admin");
}
export async function saveCar(data: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const n = (k: string) => Number(String(data.get(k)).replace(/[,$\s]/g, ""));
  await setCar(String(data.get("slug")), n("price"), n("miles"), data.get("sold") === "on");
  revalidatePath("/admin");
}

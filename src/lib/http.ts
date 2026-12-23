import { headers } from "next/headers";

const hits = new Map<string, number[]>();
/** Simple limit per server process. Put a shared limiter in front if the shop runs on many servers. */
export async function tooMany(what: string, max: number, minutes: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${what}:${ip}`;
  const since = Date.now() - minutes * 60_000;
  const list = (hits.get(key) ?? []).filter((t) => t > since);
  list.push(Date.now());
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}
export const fail = (error: string, status = 400, extra: object = {}) => Response.json({ error, ...extra }, { status });

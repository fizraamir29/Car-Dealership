import type { Db } from "./db";
import { CARS } from "./cars";
/** Adds cars that are missing. Prices and status set in /admin are never overwritten. */
export async function seed(db: Db) {
  for (const c of CARS) await db.query("INSERT INTO cars (slug, price, miles) VALUES ($1,$2,$3) ON CONFLICT (slug) DO NOTHING", [c.slug, c.price, c.miles]);
}

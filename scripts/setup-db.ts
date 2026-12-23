import { getDb } from "../src/lib/db";
import { seed } from "../src/lib/seed";

async function main() {
  const db = await getDb(); // creates the tables when they are missing
  await seed(db);
  console.log("Tables are ready. Existing data was not changed.");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });

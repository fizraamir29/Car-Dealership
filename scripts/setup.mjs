// Creates .env.local on the first run. It never overwrites an existing file.
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env.local")) {
  const password = randomBytes(6).toString("hex");
  writeFileSync(".env.local", `# Password for /admin\nADMIN_PASSWORD=${password}\n# Signs the admin cookie\nSESSION_SECRET=${randomBytes(32).toString("hex")}\n# Leave empty on your computer. On Vercel, paste a PostgreSQL address here.\nDATABASE_URL=\n`);
  console.log(`\n  .env.local created. Admin password: ${password}\n  (You can change it in .env.local)\n`);
}

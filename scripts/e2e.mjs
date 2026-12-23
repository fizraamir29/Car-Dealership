// Browser checks. Start the site first (npm run build && npm start), then: npm run test:e2e
// Needs Chrome. CHROME=/path/to/chrome and BASE=http://localhost:3000 can be changed. PHOTOS=folder uses local jpgs instead of Pexels.
import { chromium } from "playwright-core";
import { existsSync, readFileSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3000";
const PASSWORD = process.env.ADMIN_PASSWORD ?? (existsSync(".env.local") ? readFileSync(".env.local", "utf8").match(/^ADMIN_PASSWORD=(.*)$/m)?.[1] : "");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] } : { channel: "chrome" });
let bad = 0;
const errors = [];
const check = (n, ok, more = "") => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${n}${ok ? "" : "  " + more}`); };
async function page(o = {}) {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...o });
  if (process.env.PHOTOS) await c.route("https://images.pexels.com/**", (r) => { const f = `${process.env.PHOTOS}/${r.request().url().match(/photos\/(\d+)/)[1]}.jpg`; return r.fulfill({ contentType: "image/jpeg", body: readFileSync(existsSync(f) ? f : `${process.env.PHOTOS}/26936254.jpg`) }); });
  const p = await c.newPage();
  p.on("console", (m) => m.type() === "error" && errors.push(`${p.url()} ${m.text()}`));
  p.on("pageerror", (e) => errors.push(`${p.url()} ${e.message}`));
  return p;
}
const shot = async (p, n) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const PAGES = ["/", "/cars", "/cars/huracan-2018", "/cars/corvette-stingray-2017", "/studio", "/book", "/sell", "/finance", "/visit", "/compare?cars=huracan-2018,audi-r8-2020", "/admin"];
for (const [name, o] of [["desktop", {}], ["phone", PHONE], ["small phone", { ...PHONE, viewport: { width: 320, height: 640 } }], ["tablet", { viewport: { width: 820, height: 1180 } }], ["less motion", { reducedMotion: "reduce" }]]) {
  const p = await page(o);
  for (const path of PAGES) {
    const r = await p.goto(BASE + path); await p.waitForTimeout(250);
    for (let y = 0, h = await p.evaluate(() => document.body.scrollHeight); y < h; y += 1500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(25); }
    const over = await p.evaluate(() => { scrollTo(200, scrollY); const x = scrollX; scrollTo(0, scrollY); return x; });
    check(`${name} ${path}`, r.status() === 200 && over === 0, `status ${r.status()}, sideways ${over}px`);
  }
  await p.context().close();
}
const p = await page();
const top = (q) => p.evaluate((q) => document.querySelector(q).getBoundingClientRect().top + scrollY, q);
const bright = (q) => p.evaluate((q) => { const c = document.querySelector(q), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 400) n += d[i] + d[i + 1] + d[i + 2]; return Math.round(n / (d.length / 400)); }, q);
await p.goto(BASE); await p.waitForTimeout(3800); await shot(p, "home");
const first = await bright(".hero canvas"); await p.evaluate(() => scrollTo(0, innerHeight * 2)); await p.waitForTimeout(1500); const later = await bright(".hero canvas");
check("headlight film plays and follows the scroll", first > 20 && later > 5 && first !== later, `${first} ${later}`); await shot(p, "hero-2");
const r0 = await top(".reveal"); await p.evaluate((y) => scrollTo(0, y), r0 + 60); await p.waitForTimeout(2500); await shot(p, "reveal-1"); await p.evaluate((y) => scrollTo(0, y), r0 + 1050); await p.waitForTimeout(1500); await shot(p, "reveal-2"); await p.evaluate((y) => scrollTo(0, y), r0 + 2800); await p.waitForTimeout(1500); await shot(p, "reveal-3");
check("cover comes off and the numbers wind up", (await bright(".reveal canvas")) > 20 && (await p.textContent(".reveal .wind")) === "455", await p.textContent(".reveal .wind"));
await p.evaluate((y) => scrollTo(0, y), (await top(".floor")) + 20); await p.waitForTimeout(2200); await p.click('[aria-label="Next car"]'); await p.waitForTimeout(1200); check("showroom floor moves to the next car", (await p.textContent(".bay-text h3")).includes("G 63"));
await p.evaluate((y) => scrollTo(0, y), await top(".studio")); await p.waitForSelector(".studio-tip", { timeout: 90000 }); await p.waitForTimeout(2500); await shot(p, "studio-1");
await p.click('[aria-label="Miami blue"]'); await p.click('.chip:text-is("Open the doors")'); await p.waitForTimeout(4000); await shot(p, "studio-2"); check("3D car loads, takes paint and opens its doors", (await p.textContent(".studio legend")).includes("Miami blue") && (await p.isVisible("text=Close the doors")));
await p.click("text=Ask us to find one like this"); await p.waitForTimeout(600); check("3D choice goes into the message", (await p.inputValue("#f-details")).includes("Miami blue")); await p.keyboard.press("Escape"); await p.waitForTimeout(400);
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
await p.selectOption(".finder select >> nth=0", "BMW"); check("finder counts cars", (await p.textContent(".finder .btn")) === "Show 2 cars"); await p.click(".finder .btn"); await p.waitForURL("**/cars?make=BMW"); await p.waitForTimeout(900);
check("finder opens the filtered list", (await p.locator(".grid .car").count()) === 2);
await p.selectOption(".filters select >> nth=0", ""); await p.selectOption(".filters select >> nth=3", "power"); await p.waitForTimeout(1200); check("sort by power", (await p.textContent(".grid h3 >> nth=0")).includes("Roma")); await shot(p, "cars");
for (const i of [0, 1]) await p.locator(".grid .cmp").nth(i).click(); await p.locator(".grid .heart").nth(2).click(); await p.click(".tray .btn"); await p.waitForURL("**/compare**"); await p.waitForTimeout(1500); check("two cars side by side", (await p.locator(".versus thead th").count()) === 2); await shot(p, "compare");
check("page change leaves nothing on top", await p.evaluate(() => getComputedStyle(document.querySelector(".beam")).visibility === "hidden"));
await p.goto(BASE + "/cars?show=saved"); await p.waitForTimeout(600); check("saved car is kept", (await p.locator(".grid .car").count()) === 1);
await p.goto(BASE + "/cars/porsche-911-2018"); await p.waitForTimeout(1500); await shot(p, "car"); await p.click(".thumbs button >> nth=1"); await p.waitForTimeout(1100); check("second photo shows", await p.evaluate(() => getComputedStyle(document.querySelectorAll(".big > .frame")[1]).visibility === "visible"));
await p.click('.loan .chip:text-is("2 years")'); check("payment updates", (await p.textContent(".dial b")) === "$3,353", await p.textContent(".dial b")); await p.waitForTimeout(900); await shot(p, "finance");
await p.click('.deal .btn:has-text("Hold it")'); await p.waitForTimeout(500); await p.click(".panel .btn"); await p.waitForSelector("#e-name"); check("hold form marks empty fields", (await p.locator(".panel .field .err").count()) === 3);
await p.fill("#f-name", "Ana Ruiz"); await p.fill("#f-email", "ana@example.com"); await p.fill("#f-phone", "555 010 1234"); await p.click(".panel .btn"); await p.waitForSelector("text=It's yours for two days"); await p.keyboard.press("Escape"); await p.waitForTimeout(500); check("car shows as held", await p.isVisible(".deal .state"));
await p.click('.deal .btn:text-is("Book a test drive")'); await p.waitForURL("**/book?car=**"); await p.waitForSelector(".hours .chip"); await p.waitForTimeout(700);
await p.locator(".days button:not(:disabled)").nth(2).click(); const time = await p.textContent(".hours .chip >> nth=1"); await p.locator(".hours .chip").nth(1).click(); await p.waitForTimeout(900); await shot(p, "book");
await p.fill("#f-name", "Ana Ruiz"); await p.fill("#f-email", "ana@example.com"); await p.fill("#f-phone", "555 010 1234"); await p.dblclick(".book-who .btn"); await p.waitForURL("**/booking/**", { timeout: 15000 }); await p.waitForTimeout(2200); await shot(p, "booked");
check("test drive is booked", (await p.textContent("h1")).includes("See you") && (await p.textContent(".booked dl")).includes(time)); const mine = p.url(), number = (await p.textContent(".booked dl")).match(/ER-\w{6}/)[0];
const ics = await p.request.get(BASE + (await p.getAttribute(".booked .btn", "href"))); check("calendar file works", ics.status() === 200 && (await ics.text()).includes("BEGIN:VEVENT"));
await p.goto(BASE + "/book?car=porsche-911-2018"); await p.waitForSelector(".hours .chip"); await p.locator(".days button:not(:disabled)").nth(2).click(); await p.waitForTimeout(300); check("that hour is gone for this car", !(await p.locator(".hours .chip").allTextContents()).includes(time));
await p.goto(BASE + "/sell"); await p.click(".form .btn"); await p.waitForSelector(".note:has-text('which car')"); check("sell form asks for the car", true); await p.fill("#f-car", "VW Golf GTI, 2016"); await p.fill("#f-miles", "60,000"); await p.fill("#f-name", "Ben"); await p.fill("#f-email", "ben@example.com"); await p.click(".form .btn"); await p.waitForSelector(".done"); check("trade-in is sent", true);
await p.goto(BASE + "/admin"); await p.fill("#password", "wrong"); await p.click(".btn"); await p.waitForSelector("text=not right"); check("desk refuses a wrong password", true); await p.fill("#password", PASSWORD); await p.click(".btn"); await p.waitForSelector("table"); await shot(p, "admin");
check("desk shows booking once, the hold and the trade-in", (await p.locator("tr", { hasText: number }).count()) === 1 && (await p.locator("tr", { hasText: "Release" }).count()) === 1 && (await p.locator("tr", { hasText: "VW Golf GTI, 2016, 60,000 miles" }).count()) >= 1);
await p.locator("tr", { hasText: "Release" }).locator("button").click(); await p.waitForSelector("text=Nobody is holding"); check("hold can be released", true);
const f = p.locator(".stock form", { hasText: "Ford" }); await f.locator('[name="price"]').fill("28,900"); await f.locator('[name="sold"]').check(); await f.locator(".btn").click(); await p.waitForTimeout(1200);
const q = await page(); await q.goto(BASE + "/cars/ford-mustang-2021"); await q.waitForSelector(".state"); check("price and sold sign change on the site", (await q.textContent(".deal .cost")) === "$28,900" && (await q.textContent(".state")).includes("sold"));
const g = p.locator(".stock form", { hasText: "Ford" }); await g.locator('[name="price"]').fill("29400"); await g.locator('[name="sold"]').uncheck(); await g.locator(".btn").click(); await p.waitForTimeout(900);
await p.goto(mine); await p.click("text=Cancel this test drive"); await p.click("text=Yes, cancel it"); await p.waitForSelector("text=This test drive is cancelled"); check("visitor can cancel", true);
const m = await page(PHONE); await m.goto(BASE); await m.waitForTimeout(3500); await shot(m, "p-home"); const mr = await m.evaluate(() => document.querySelector(".reveal").getBoundingClientRect().top + scrollY); await m.evaluate((y) => scrollTo(0, y), mr + 2000); await m.waitForTimeout(2500); await shot(m, "p-reveal"); await m.evaluate(() => document.querySelector(".floor").scrollIntoView()); await m.waitForTimeout(2000); await shot(m, "p-floor"); await m.evaluate(() => document.querySelector(".studio").scrollIntoView()); await m.waitForSelector(".studio-tip", { timeout: 90000 }); await m.waitForTimeout(3500); await shot(m, "p-studio");
await m.evaluate(() => document.querySelector(".jobs").scrollIntoView()); await m.waitForTimeout(1200); await shot(m, "p-jobs"); await m.goto(BASE + "/cars/amg-g63-2021"); await m.waitForTimeout(1500); await shot(m, "p-car"); await m.goto(BASE + "/book"); await m.waitForTimeout(900); await shot(m, "p-book");
await m.evaluate(() => scrollTo(0, 0)); await m.tap(".burger"); await m.waitForTimeout(900); await shot(m, "p-menu"); await m.tap('.menu a[href="/finance"]'); await m.waitForURL("**/finance"); await m.waitForTimeout(1500); check("phone menu opens a page", (await m.locator("dialog").count()) === 0); await shot(m, "p-finance");
const l = await page(); const r = await l.goto(BASE + "/cars/nope"); await l.waitForTimeout(900); check("unknown page says so", r.status() === 404 && (await l.textContent("h1")).includes("road")); await shot(l, "lost");
const real = errors.filter((e) => !/status of (400|404|409)/.test(e) || /frames|model/.test(e));
check("no errors in the browser console", !real.length, [...new Set(real)].slice(0, 6).join("\n"));
await browser.close(); console.log(bad ? `\n${bad} failed` : "\nAll good"); process.exit(bad ? 1 : 0);

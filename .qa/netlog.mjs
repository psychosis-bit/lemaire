import { chromium } from "@playwright/test";
const BASE = "http://localhost:5173";
const routes = ["/", "/collections", "/product/double-breasted-gabardine-coat", "/about", "/journal", "/contact", "/faq", "/shipping-returns", "/search", "/account", "/cart", "/checkout", "/legal/privacy", "/legal/terms"];
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const all = new Map();
page.on("response", (res) => {
  if (res.status() >= 400) {
    const u = res.url();
    all.set(u, (all.get(u) ?? 0) + 1);
  }
});
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
for (const r of routes) {
  await page.goto(BASE + r, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
}
console.log("FAILED RESPONSES:");
for (const [u, c] of all) console.log(c, u);
await browser.close();

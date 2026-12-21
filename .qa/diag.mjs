import { chromium } from "@playwright/test";
import path from "node:path";

const BASE = "http://localhost:5173";
const OUT = path.resolve(".qa/shots");
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const bad = [];
page.on("response", (res) => {
  if (res.status() >= 400) bad.push(`${res.status()} ${res.url()}`);
});
page.on("requestfailed", (req) => bad.push(`FAILED ${req.url()} ${req.failure()?.errorText}`));
page.on("pageerror", (e) => bad.push(`PAGEERROR ${e.message}`));

await page.goto(BASE + "/product/double-breasted-gabardine-coat", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1600);
console.log("404s on product:", bad);

const info = await page.evaluate(() => {
  return Array.from(document.querySelectorAll("[data-reveal]")).slice(0, 14).map((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      tag: el.tagName,
      cls: el.className.slice(0, 40),
      top: Math.round(r.top),
      h: Math.round(r.height),
      opacity: cs.opacity,
      transform: cs.transform,
      visibility: cs.visibility,
    };
  });
});
console.log("reveals:", JSON.stringify(info, null, 1));
await page.screenshot({ path: path.join(OUT, "diag-product-viewport.png") });

// scroll down to reveal
await page.evaluate(() => window.scrollTo(0, 700));
await page.waitForTimeout(1400);
await page.screenshot({ path: path.join(OUT, "diag-product-scrolled.png") });
const info2 = await page.evaluate(() =>
  Array.from(document.querySelectorAll("[data-reveal]")).slice(0, 14).map((el) => ({
    top: Math.round(el.getBoundingClientRect().top),
    opacity: getComputedStyle(el).opacity,
  })),
);
console.log("after scroll:", JSON.stringify(info2));

// collections 404s + reveals
bad.length = 0;
await page.goto(BASE + "/collections", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1600);
console.log("404s on collections:", bad);

// home 404s
bad.length = 0;
await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1600);
console.log("404s on home:", bad);

// check route scroll restoration: go to /about scrolled bottom then nav to /journal
await page.goto(BASE + "/about", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(800);
await page.evaluate(() => window.scrollTo(0, 1800));
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(OUT, "diag-about-scrolled.png") });
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, "diag-about-bottom.png") });
const links = await page.locator('footer a[href="/journal"]').count();
console.log("footer journal links:", links);

await browser.close();

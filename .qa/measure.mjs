import { chromium } from "@playwright/test";
const BASE = "http://localhost:5173";
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const rect = async (sel) => page.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height), w: Math.round(r.width), scrollH: el.scrollHeight };
}, sel);

await page.goto(BASE + "/collections", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1800);
console.log("collections", {
  header: await rect("body header"),
  h1: await rect("h1"),
  intro: await rect("header p.mt-6"),
  meta: await rect("header div.mt-8"),
  watermark: await rect("header div.-bottom-\\[2vw\\]"),
  diptych: await rect("header div.lg\\:col-span-5"),
  img1: await rect("header div.lg\\:col-span-5 > div:first-child"),
  img2: await rect("header div.lg\\:col-span-5 > div:last-child"),
});
await page.screenshot({ path: ".qa/shots/check-collections.png" });

await page.goto(BASE + "/faq", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1800);
console.log("faq", {
  header: await rect("body header"),
  h1: await rect("h1"),
  intro: await rect("header p.max-w-md"),
  watermark: await rect("header div.-bottom-\\[2vw\\]"),
});
await page.screenshot({ path: ".qa/shots/check-faq.png" });

await page.goto(BASE + "/shipping-returns", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1800);
console.log("shipping", {
  header: await rect("body header"),
  meta: await rect("header div.mt-10"),
  watermark: await rect("header div.-bottom-\\[2vw\\]"),
});
await page.screenshot({ path: ".qa/shots/check-shipping.png" });

await page.goto(BASE + "/contact", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);
await page.evaluate(() => window.scrollTo(0, 620));
await page.waitForTimeout(1300);
console.log("contact", {
  visual: await rect("div[ref]"),
});
await page.screenshot({ path: ".qa/shots/check-contact.png" });
await browser.close();

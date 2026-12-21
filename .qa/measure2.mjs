import { chromium } from "@playwright/test";
const BASE = "http://localhost:5173";
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const info = async (label, baseSel, sels) => {
  const res = await page.evaluate(({ baseSel, sels }) => {
    const base = document.querySelector(baseSel);
    if (!base) return { error: "no base " + baseSel };
    const out = { base: (() => { const r = base.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) }; })() };
    for (const [k, s] of Object.entries(sels)) {
      const el = base.querySelector(s);
      if (!el) { out[k] = null; continue; }
      const r = el.getBoundingClientRect();
      out[k] = { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height), w: Math.round(r.width) };
    }
    return out;
  }, { baseSel, sels });
  console.log(label, JSON.stringify(res, null, 1));
};
await page.goto(BASE + "/collections", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1700);
await info("collections", "main > div > header", {
  h1: "h1", intro: "p.mt-6", meta: "div.mt-8", wm: "div.absolute.-bottom-\\[2vw\\]", diptych: "div.lg\\:col-span-5"
});
await page.goto(BASE + "/faq", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1700);
await info("faq", "main header", { h1: "h1", intro: "p.max-w-md", wm: "div.absolute.-bottom-\\[2vw\\]" });
await page.goto(BASE + "/shipping-returns", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1700);
await info("shipping", "main header", { h1: "h1", intro: "p.max-w-sm", meta: "div.mt-10", wm: "div.absolute.-bottom-\\[2vw\\]" });
await page.goto(BASE + "/journal", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1700);
await info("journal", "main header", { h1: "h1", intro: "header p", wm: "div.absolute.-bottom-\\[2.5vw\\]" });
await browser.close();

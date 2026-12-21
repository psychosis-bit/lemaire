import { chromium } from "@playwright/test";
const BASE = "http://localhost:5173";
const browser = await chromium.launch({ channel: "chrome" });

async function shot(viewport, path, name, opts = {}) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(opts.wait ?? 2200);
  if (opts.scroll) {
    await page.evaluate((y) => window.scrollTo(0, y), opts.scroll);
    await page.waitForTimeout(1500);
  }
  await page.screenshot({ path: `.qa/shots/v-${name}.png` });
  await ctx.close();
}

await shot({ width: 1440, height: 900 }, "/", "entrance-d");
await shot({ width: 390, height: 844 }, "/", "entrance-m");
await shot({ width: 768, height: 1024 }, "/", "entrance-t");
await shot({ width: 1440, height: 900 }, "/collections", "collections-d");
await shot({ width: 390, height: 844 }, "/collections", "collections-m");
await shot({ width: 1440, height: 900 }, "/faq", "faq-d");
await shot({ width: 390, height: 844 }, "/faq", "faq-m");
await shot({ width: 1440, height: 900 }, "/shipping-returns", "shipping-d");
await shot({ width: 390, height: 844 }, "/shipping-returns", "shipping-m");
await shot({ width: 1440, height: 900 }, "/contact", "contact-d", { scroll: 620 });

// Reveal audit on desktop + mobile
const routes = ["/product/double-breasted-gabardine-coat", "/about", "/journal", "/contact", "/faq", "/shipping-returns", "/account", "/cart", "/search", "/checkout"];
for (const vp of [{ width: 1440, height: 900, tag: "d" }, { width: 390, height: 844, tag: "m" }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  for (const r of routes) {
    await page.goto(BASE + r, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(900);
    const total = await page.locator("[data-reveal]").count();
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= h; y += Math.round(vp.height * 0.6)) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(260);
    }
    await page.waitForTimeout(1300);
    const report = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll("[data-reveal]"));
      const hidden = [];
      for (const el of els) {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (cs.display === "none" || r.width === 0 || r.height === 0) continue;
        if (Number(cs.opacity) < 0.95) hidden.push({ tag: el.tagName, cls: el.className.slice(0, 45), text: (el.textContent ?? "").trim().slice(0, 30), opacity: cs.opacity });
      }
      return { count: els.length, hidden };
    });
    console.log(`REVEAL[${vp.tag}] ${r}`, JSON.stringify({ total, ...report }));
  }
  await ctx.close();
}
await browser.close();

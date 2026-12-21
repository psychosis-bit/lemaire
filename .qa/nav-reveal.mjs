import { chromium } from "@playwright/test";
const BASE = "http://localhost:5173";
const browser = await chromium.launch({ channel: "chrome" });

// 1) Contact at 1024 / 768 scrolled to figure
for (const [w,h,tag] of [[1024,768,"1024"],[768,1024,"768"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/contact", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  const fig = page.locator("figure").first();
  if (await fig.count()) {
    await fig.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1400);
  }
  await page.screenshot({ path: `.qa/shots/contact-${tag}-fig.png` });
  await ctx.close();
}

// 2) Route navigation from scrolled pages, reveal audit
async function audit(page, label) {
  await page.waitForTimeout(700);
  const scrollY = await page.evaluate(() => window.scrollY);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = await page.evaluate(() => window.innerHeight);
  for (let y = 0; y <= h; y += Math.round(vh * 0.6)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(180);
  }
  await page.waitForTimeout(1300);
  const report = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll("[data-reveal]"));
    const hidden = [];
    for (const el of els) {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (cs.display === "none" || r.width === 0 || r.height === 0) continue;
      if (Number(cs.opacity) < 0.95) hidden.push({ text: (el.textContent ?? "").trim().slice(0, 28), opacity: cs.opacity });
    }
    return { total: els.length, hidden };
  });
  console.log(`NAV ${label}`, JSON.stringify({ path: new URL(page.url()).pathname, scrollYAtArrival: scrollY, ...report }));
}

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(BASE + "/about", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(800);
await page.evaluate(() => window.scrollTo(0, 2200));
await page.waitForTimeout(500);
await page.evaluate(() => window.scrollTo(0, 2600));
await page.waitForTimeout(400);
await page.locator("footer a[href='/journal']").first().click();
await page.waitForLoadState("domcontentloaded");
await audit(page, "about(scrolled)->journal");

await page.evaluate(() => window.scrollTo(0, 1800));
await page.waitForTimeout(300);
await page.locator("header a[href='/contact']").first().click();
await page.waitForLoadState("domcontentloaded");
await audit(page, "journal(scrolled)->contact");

await page.evaluate(() => window.scrollTo(0, 1200));
await page.waitForTimeout(300);
await page.locator("footer a[href='/faq']").first().click();
await page.waitForLoadState("domcontentloaded");
await audit(page, "contact(scrolled)->faq");

await page.evaluate(() => window.scrollTo(0, 1200));
await page.waitForTimeout(300);
await page.locator("footer a[href='/shipping-returns']").first().click();
await page.waitForLoadState("domcontentloaded");
await audit(page, "faq(scrolled)->shipping");

// collections -> product via card click
await page.goto(BASE + "/collections", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1000);
await page.evaluate(() => window.scrollTo(0, 1300));
await page.waitForTimeout(600);
const firstCardLink = page.locator("article a").first();
await firstCardLink.click();
await page.waitForLoadState("domcontentloaded");
await audit(page, "collections(scrolled)->product");

// home scrolled -> account via nav/menu? use footer link
await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(600);
await page.getByRole("button", { name: /Enter Exhibition/i }).click();
await page.waitForTimeout(1200);
await page.evaluate(() => window.scrollTo(0, 2600));
await page.waitForTimeout(600);
await page.locator("footer a[href='/account']").first().click();
await page.waitForLoadState("domcontentloaded");
await audit(page, "home(scrolled)->account");

await ctx.close();
await browser.close();

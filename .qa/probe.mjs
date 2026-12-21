import { chromium } from "@playwright/test";

const BASE = "http://localhost:5173";
const browser = await chromium.launch({ channel: "chrome" });

// 1) Mobile entrance layout
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1800);
  const entrance = await page.evaluate(() => {
    const section = document.querySelector('[aria-label="Entrance"]');
    if (!section) return null;
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), opacity: getComputedStyle(el).opacity };
    };
    const btn = Array.from(section.querySelectorAll("button")).find((b) => /Enter Exhibition/i.test(b.textContent ?? ""));
    const br = btn?.getBoundingClientRect();
    return {
      sectionScrollH: section.scrollHeight,
      sectionClientH: section.clientHeight,
      sectionScrollTop: section.scrollTop,
      word: pick(".entrance-word"),
      h2: pick("h2"),
      button: br ? { top: Math.round(br.top), bottom: Math.round(br.bottom) } : null,
      h1: pick("h1"),
    };
  });
  console.log("MOBILE ENTRANCE:", JSON.stringify(entrance, null, 1));
  await page.screenshot({ path: ".qa/shots/probe-mobile-entrance.png" });
  await ctx.close();
}

// 2) Skip link state after clicking Index on collections
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/collections", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  await page.getByRole("radio", { name: "Index" }).click();
  await page.waitForTimeout(500);
  const state = await page.evaluate(() => {
    const link = document.querySelector(".skip-link");
    const r = link?.getBoundingClientRect();
    const cs = link ? getComputedStyle(link) : null;
    return {
      active: document.activeElement?.tagName + " " + (document.activeElement?.textContent ?? "").slice(0, 30),
      rect: r ? { top: Math.round(r.top), left: Math.round(r.left), h: Math.round(r.height) } : null,
      transform: cs?.transform,
      scrollY: window.scrollY,
      focusVisible: link?.matches(":focus-visible"),
      focus: link?.matches(":focus"),
    };
  });
  console.log("SKIP LINK:", JSON.stringify(state, null, 1));
  await ctx.close();
}

// 3) Contact visual overlap rects
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/contact", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: ".qa/shots/probe-contact-scrolled.png" });
  await ctx.close();
}

await browser.close();

import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
const cases = [
  [{ width: 1440, height: 900 }, "f-d1440"],
  [{ width: 390, height: 844 }, "f-m390"],
  [{ width: 768, height: 1024 }, "f-t768"],
  [{ width: 1280, height: 800 }, "f-d1280"],
  [{ width: 1280, height: 720 }, "f-d1280x720"],
  [{ width: 1366, height: 768 }, "f-d1366"],
  [{ width: 1536, height: 864 }, "f-d1536"],
  [{ width: 1920, height: 1080 }, "f-d1920"],
  [{ width: 2560, height: 1440 }, "f-d2560"],
  [{ width: 1024, height: 768 }, "f-d1024"],
  [{ width: 1280, height: 1024 }, "f-d1280x1024"],
  [{ width: 1024, height: 1366 }, "f-d1024x1366"],
];
await Promise.all(cases.map(async ([viewport, name]) => {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  await page.goto("http://localhost:5173/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `.qa/shots/${name}.png` });
  const info = await page.evaluate(() => {
    const img = document.querySelector(".entrance-media img");
    const r = img.getBoundingClientRect();
    return { img: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth };
  });
  console.log(name, JSON.stringify(info));
  await ctx.close();
}));
await browser.close();

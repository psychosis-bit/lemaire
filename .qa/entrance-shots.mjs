import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
const cases = [
  [{ width: 1440, height: 900 }, "e-d"],
  [{ width: 390, height: 844 }, "e-m"],
  [{ width: 768, height: 1024 }, "e-t"],
  [{ width: 1280, height: 800 }, "e-d1280"],
  [{ width: 1366, height: 768 }, "e-d1366"],
  [{ width: 1920, height: 1080 }, "e-d1920"],
];
for (const [viewport, name] of cases) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  await page.goto("http://localhost:5173/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `.qa/shots/${name}.png` });
  await ctx.close();
}
await browser.close();

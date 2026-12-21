import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
for (const [w,h,name] of [[1024,768,"e-1024"],[1536,864,"e-1536"],[1280,720,"e-1280x720"],[2560,1440,"e-2560"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:5173/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2400);
  await page.screenshot({ path: `.qa/shots/${name}.png` });
  const info = await page.evaluate(() => {
    const img = document.querySelector(".entrance-media img");
    const hdr = document.querySelector("header");
    const r = img.getBoundingClientRect();
    const hr = hdr.getBoundingClientRect();
    const cs = getComputedStyle(img);
    return { img: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, hdr: { h: Math.round(hr.height) }, natural: [img.naturalWidth, img.naturalHeight], fit: cs.objectFit, pos: cs.objectPosition };
  });
  console.log(name, JSON.stringify(info));
  await ctx.close();
}
await browser.close();

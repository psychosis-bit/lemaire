import { test, expect } from "@playwright/test";

const viewports = [
  { name: "mobile", width: 375, height: 667 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
];

const routes = ["/", "/collections", "/about", "/contact", "/cart"];

for (const viewport of viewports) {
  test.describe(viewport.name, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const route of routes) {
      test(`renders ${route} without horizontal overflow`, async ({ page }) => {
        await page.goto(route);
        await expect(page.locator("main")).toBeVisible();
        // Small delay for images and GSAP layout to settle.
        await page.waitForTimeout(500);

        // documentElement.scrollWidth is the correct metric: html has
        // overflow-x: hidden, so it reflects the actual rendered width.
        // body.scrollWidth includes overflowing content that is clipped,
        // so it's not a reliable visual-overflow signal.
        const overflowAmount = await page.evaluate(() => Math.max(
          document.documentElement.scrollWidth - window.innerWidth,
          0,
        ));
        expect(overflowAmount).toBeLessThanOrEqual(2);
      });
    }
  });
}

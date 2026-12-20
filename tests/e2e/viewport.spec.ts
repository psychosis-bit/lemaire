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

        const overflows = await page.evaluate(() => {
          return (
            document.documentElement.scrollWidth > window.innerWidth ||
            document.body.scrollWidth > window.innerWidth
          );
        });
        expect(overflows).toBe(false);
      });
    }
  });
}

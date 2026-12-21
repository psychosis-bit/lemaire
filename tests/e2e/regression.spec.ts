import { test, expect } from "@playwright/test";

test("collections falls back silently when the commerce API is unavailable", async ({
  page,
}) => {
  await page.goto("/collections");
  await expect(
    page.getByRole("heading", { name: /^Collections$/i }),
  ).toBeVisible({ timeout: 15000 });
  await expect(page.locator("article").first()).toBeVisible();
  await expect(page.getByText(/Unexpected token/i)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Try again/i })).toHaveCount(0);
});

test("entrance spans the viewport and Enter Exhibition mounts the exhibition", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const entrance = page.locator('[aria-label="Entrance"]');
  await expect(entrance).toBeVisible({ timeout: 15000 });
  const entranceBox = await entrance.boundingBox();
  expect(entranceBox?.width).toBe(1440);
  expect(entranceBox?.height).toBe(900);
  await expect(entrance.locator("img")).toBeVisible();

  await page.getByRole("button", { name: /Enter Exhibition/i }).click();
  const exhibition = page.locator("#exhibition");
  await expect(exhibition).toBeVisible();
  const exhibitionBox = await exhibition.boundingBox();
  expect(Math.round(exhibitionBox?.width ?? 0)).toBe(1440);
  await expect(exhibition.locator("img").first()).toBeVisible();
  await expect(page.locator(".pin-spacer").first()).toBeAttached();
});

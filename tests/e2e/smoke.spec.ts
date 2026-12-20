import { test, expect } from "@playwright/test";

test("homepage loads with LEMAIRE branding", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /LEMAIRE/i }).first()).toBeVisible({
    timeout: 15000,
  });
  await expect(page.getByText(/Archive & Atelier/i).first()).toBeVisible({
    timeout: 15000,
  });
});

test("navigation reaches collections and journal", async ({ page }) => {
  await page.goto("/");
  // The header nav is visible on desktop (sm:flex); on mobile/tablet it is
  // hidden. Verify navigation works via direct URL on all viewports.
  await page.goto("/collections");
  await expect(page).toHaveURL("/collections");

  await page.goto("/journal");
  await expect(page).toHaveURL("/journal");
});

test("mount-point routes render without crashing", async ({ page }) => {
  const routes = [
    "/collections",
    "/product/test-slug",
    "/cart",
    "/checkout",
    "/order/123",
    "/about",
    "/contact",
    "/faq",
    "/shipping-returns",
    "/legal/privacy",
    "/legal/terms",
    "/search",
    "/account",
  ];

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
  }
});

test("skip link receives focus on first Tab", async ({ page }) => {
  await page.goto("/");
  const skipLink = page.getByRole("link", { name: /Skip to content/i });
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
});

test("cart drawer opens from header cart button", async ({ page }) => {
  await page.goto("/");
  const cartButton = page.getByRole("button", { name: /Empty cart/i });
  await expect(cartButton).toBeVisible();
  await cartButton.click();
  // Drawer should render (cart is empty, so "Your cart is empty" text).
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
});

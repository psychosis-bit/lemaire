import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:5173";
const OUT = path.resolve(".qa/shots");
fs.mkdirSync(OUT, { recursive: true });

async function gotoReady(page, route) {
  await page.goto(BASE + route, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
}

const browser = await chromium.launch({ channel: "chrome" });

async function runDesktop() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`CONSOLE: ${msg.text()}`);
  });

  // Home entrance
  await gotoReady(page, "/");
  await page.screenshot({ path: path.join(OUT, "d-home-entrance.png") });
  await page.getByRole("button", { name: /Enter Exhibition/i }).click();
  await page.waitForTimeout(1400);
  await page.screenshot({ path: path.join(OUT, "d-home-hero.png") });
  // Scroll through sections for screenshots
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const stops = [0.22, 0.42, 0.62, 0.82, 1];
  for (let i = 0; i < stops.length; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.floor((height - 900) * stops[i]));
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, `d-home-scroll-${i}.png`) });
  }
  await page.evaluate(() => window.scrollTo(0, 0));

  const routes = [
    ["collections", "/collections"],
    ["product", "/product/double-breasted-gabardine-coat"],
    ["cart-empty", "/cart"],
    ["about", "/about"],
    ["journal", "/journal"],
    ["contact", "/contact"],
    ["faq", "/faq"],
    ["shipping", "/shipping-returns"],
    ["privacy", "/legal/privacy"],
    ["terms", "/legal/terms"],
    ["search", "/search"],
    ["account", "/account"],
  ];

  for (const [name, route] of routes) {
    await gotoReady(page, route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    console.log(`desktop ${route}: overflow=${overflow}`);
    await page.screenshot({ path: path.join(OUT, `d-${name}.png`), fullPage: true });
  }

  // Cart flow: add product -> drawer -> checkout -> order
  await gotoReady(page, "/product/double-breasted-gabardine-coat");
  await page.getByRole("button", { name: /Add to cart/i }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, "d-product-drawer.png") });
  const drawerCheckout = page.getByRole("button", { name: /Proceed to checkout/i });
  await drawerCheckout.click();
  await page.waitForTimeout(700);
  console.log("after drawer checkout url:", page.url());
  await page.screenshot({ path: path.join(OUT, "d-checkout-filled-before.png"), fullPage: true });

  await page.fill("#email", "client@example.com");
  await page.fill("#shipping-name", "Camille Laurent");
  await page.fill("#shipping-line1", "12 Rue des Archives");
  await page.fill("#shipping-city", "Paris");
  await page.fill("#shipping-postal-code", "75004");
  await page.fill("#shipping-country", "France");
  await page.screenshot({ path: path.join(OUT, "d-checkout.png"), fullPage: true });
  await page.getByRole("button", { name: /Place order/i }).click();
  await page.waitForURL(/\/order\//, { timeout: 15000 });
  await page.waitForTimeout(900);
  console.log("order url:", page.url());
  await page.screenshot({ path: path.join(OUT, "d-order.png"), fullPage: true });

  // Cart page with item
  await gotoReady(page, "/product/double-breasted-gabardine-coat");
  await page.getByRole("button", { name: /Add to cart/i }).click();
  await page.waitForTimeout(500);
  await page.keyboard.press("Escape");
  await gotoReady(page, "/cart");
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, "d-cart-item.png"), fullPage: true });

  // Catalog interactions: search, filter, index, quick view
  await gotoReady(page, "/collections");
  await page.screenshot({ path: path.join(OUT, "d-collections-full.png"), fullPage: true });
  await page.getByLabel("Search products").fill("coat");
  await page.waitForTimeout(500);
  console.log("search count text:", await page.locator("text=/piece/i").first().textContent());
  await page.getByLabel("Search products").fill("");
  await page.getByRole("radio", { name: "Knitwear" }).click();
  await page.waitForTimeout(500);
  await page.getByRole("radio", { name: "Knitwear" }).click();
  await page.getByRole("radio", { name: "All" }).first().click();
  await page.getByRole("radio", { name: "Index" }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, "d-collections-index.png"), fullPage: true });
  await page.getByRole("radio", { name: "Grid" }).click();
  await page.getByRole("button", { name: /Quick view/i }).first().click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "d-quickview.png") });
  await page.keyboard.press("Escape");

  // Product lightbox
  await gotoReady(page, "/product/cashmere-crew-neck-sweater");
  await page.screenshot({ path: path.join(OUT, "d-product-sweater.png"), fullPage: true });
  await page.getByRole("button", { name: /Inspect/i }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "d-lightbox.png") });
  await page.keyboard.press("Escape");

  console.log("DESKTOP ERRORS:", errors.length ? errors : "none");
  await context.close();
}

async function runViewport(label, viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
  const routes = ["/", "/collections", "/product/double-breasted-gabardine-coat", "/cart", "/about", "/contact", "/journal", "/search", "/checkout"];
  for (const route of routes) {
    await gotoReady(page, route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    console.log(`${label} ${route}: overflow=${overflow}`);
    const key = route === "/" ? "home" : route.replaceAll("/", "-").replace(/^-/, "");
    await page.screenshot({ path: path.join(OUT, `${label}-${key}.png`), fullPage: route !== "/" });
  }
  console.log(`${label} ERRORS:`, errors.length ? errors : "none");
  await context.close();
}

async function runReduced() {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await gotoReady(page, "/");
  await page.screenshot({ path: path.join(OUT, "reduced-entrance.png") });
  await page.getByRole("button", { name: /Enter Exhibition/i }).click();
  await page.waitForTimeout(500);
  const hidden = await page.evaluate(() => {
    const el = document.querySelector("[data-hero-line]");
    return el ? getComputedStyle(el).opacity : "missing";
  });
  console.log("reduced hero line opacity:", hidden);
  await page.screenshot({ path: path.join(OUT, "reduced-home.png"), fullPage: true });
  await gotoReady(page, "/collections");
  await page.screenshot({ path: path.join(OUT, "reduced-collections.png"), fullPage: true });
  console.log("reduced pin spacers:", await page.locator(".pin-spacer").count());
  await context.close();
}

await runDesktop();
await runViewport("mobile", { width: 390, height: 844 });
await runViewport("tablet", { width: 768, height: 1024 });
await runReduced();
await browser.close();

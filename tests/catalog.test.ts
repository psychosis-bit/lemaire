// Unit tests for the LEMAIRE catalog logic (pure, DOM-free).
// Run with: node --loader tests/loader.mjs tests/catalog.test.ts
import { test } from "node:test";
import * as assert from "node:assert";
import { products, productBySlug } from "../src/data/fixtures";
import {
  filterProducts,
  sortProducts,
  catalogPage,
  distinctCategories,
  distinctCollections,
  defaultVariant,
  variantPrice,
  variantAvailability,
  parseVariantName,
  checkVariantAddability,
  findVariant,
} from "../src/features/catalog/lib/catalog";

const coat = products[0]; // lm-001 Double-breasted gabardine coat

test("distinctCategories returns every category once", () => {
  assert.deepStrictEqual(distinctCategories(products), [
    "Outerwear",
    "Knitwear",
    "Trousers",
    "Shirts",
  ]);
});

test("distinctCollections returns every collection once", () => {
  assert.deepStrictEqual(distinctCollections(products), ["Archive", "Essentials"]);
});

test("filterProducts by category", () => {
  const outerwear = filterProducts(products, { category: "Outerwear" });
  assert.strictEqual(outerwear.length, 1);
  assert.strictEqual(outerwear[0].id, "lm-001");
});

test("filterProducts by collection", () => {
  const archive = filterProducts(products, { collection: "Archive" });
  assert.deepStrictEqual(archive.map((item) => item.id), ["lm-001", "lm-003"]);
});

test("filterProducts by query matches title and description", () => {
  const result = filterProducts(products, { query: "cashmere" });
  assert.deepStrictEqual(result.map((item) => item.id), ["lm-002"]);
  const none = filterProducts(products, { query: "zzz-no-match" });
  assert.deepStrictEqual(none, []);
});

test("filterProducts by featured flag", () => {
  const featured = filterProducts(products, { featured: true });
  assert.deepStrictEqual(featured.map((item) => item.id), ["lm-001"]);
});

test("filterProducts by inStock flag", () => {
  const inStock = filterProducts(products, { inStock: true });
  assert.strictEqual(inStock.length, products.length);
});

test("filterProducts combines multiple facets", () => {
  const result = filterProducts(products, {
    category: "Trousers",
    inStock: true,
  });
  assert.deepStrictEqual(result.map((item) => item.id), ["lm-003"]);
});

test("sortProducts price-asc", () => {
  const sorted = sortProducts(products, "price-asc");
  assert.deepStrictEqual(
    sorted.map((item) => item.id),
    ["lm-004", "lm-002", "lm-003", "lm-001"],
  );
});

test("sortProducts price-desc", () => {
  const sorted = sortProducts(products, "price-desc");
  assert.deepStrictEqual(
    sorted.map((item) => item.id),
    ["lm-001", "lm-003", "lm-002", "lm-004"],
  );
});

test("sortProducts name-az and name-za", () => {
  const az = sortProducts(products, "name-az").map((item) => item.id);
  assert.deepStrictEqual(az, ["lm-002", "lm-004", "lm-001", "lm-003"]);
  const za = sortProducts(products, "name-za").map((item) => item.id);
  assert.deepStrictEqual(za, ["lm-003", "lm-001", "lm-004", "lm-002"]);
});

test("sortProducts featured puts featured items first", () => {
  const sorted = sortProducts(products, "featured");
  assert.strictEqual(sorted[0].id, "lm-001");
  assert.ok(sorted[0].featured);
});

test("sortProducts defaults to featured for unknown sort values", () => {
  const sorted = sortProducts(products, "nonsense" as string);
  assert.strictEqual(sorted[0].id, "lm-001");
});

test("catalogPage applies limit and offset and reports total", () => {
  const page = catalogPage(products, {}, "price-asc");
  assert.strictEqual(page.total, products.length);
  assert.strictEqual(page.items.length, products.length);

  const limited = catalogPage(products, { limit: 2 }, "price-asc");
  assert.strictEqual(limited.total, products.length);
  assert.strictEqual(limited.items.length, 2);
  assert.strictEqual(limited.items[0].id, "lm-004");

  const offset = catalogPage(products, { offset: 2 }, "price-asc");
  assert.strictEqual(offset.items.length, 2);
  assert.deepStrictEqual(offset.items.map((item) => item.id), [
    "lm-003",
    "lm-001",
  ]);
});

test("defaultVariant picks active in-stock stock first", () => {
  assert.strictEqual(defaultVariant(coat)!.id, "lm-001-v1");
});

test("defaultVariant falls back to the first variant", () => {
  const product = productBySlug("straight-leg-wool-trousers")!;
  assert.strictEqual(defaultVariant(product)!.id, "lm-003-v1");
});

test("variantPrice includes the adjustment", () => {
  const product = productBySlug("straight-leg-wool-trousers")!;
  const variant = findVariant(product, "lm-003-v2")!; // 38 / Noir, +9
  assert.strictEqual(variantPrice(product, variant), 599);
  const base = findVariant(product, "lm-003-v1")!;
  assert.strictEqual(variantPrice(product, base), 590);
});

test("variantAvailability bands", () => {
  const soldOut = { ...findVariant(coat, "lm-001-v3")!, stock: 0, active: true };
  assert.strictEqual(variantAvailability(soldOut), "sold-out");

  const low = { ...findVariant(coat, "lm-001-v3")!, stock: 2, active: true };
  assert.strictEqual(variantAvailability(low), "low-stock");

  const inactive = { ...findVariant(coat, "lm-001-v3")!, active: false };
  assert.strictEqual(variantAvailability(inactive), "inactive");
});

test("parseVariantName splits size and color", () => {
  assert.deepStrictEqual(parseVariantName("38 / Noir"), {
    size: "38",
    color: "Noir",
  });
  assert.deepStrictEqual(parseVariantName("Noir"), {
    size: "Noir",
    color: "",
  });
});

test("checkVariantAddability validates stock", () => {
  const variant = findVariant(coat, "lm-001-v2")!; // stock 8
  const ok = checkVariantAddability(variant, 3);
  assert.deepStrictEqual(ok, { ok: true, available: 8 });

  const shortage = checkVariantAddability(variant, 10);
  assert.strictEqual(shortage.ok, false);
  assert.strictEqual(shortage.available, 8);
  assert.strictEqual(shortage.shortage?.requested, 10);
});

test("checkVariantAddability rejects sold-out variants", () => {
  const soldOut = { ...findVariant(coat, "lm-001-v2")!, stock: 0 };
  const result = checkVariantAddability(soldOut, 1);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.available, 0);
});

test("findVariant returns undefined for unknown ids", () => {
  assert.strictEqual(findVariant(coat, "nope"), undefined);
});

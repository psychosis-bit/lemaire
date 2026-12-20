import { test } from "node:test";
import * as assert from "node:assert";
import {
  checkVariantStock,
  checkStock,
  reserveStock,
} from "../src/data/stock";
import { products } from "../src/data/fixtures";

const variantsById: Record<string, (typeof products)[number]["variants"][number]> = {};
for (const product of products) {
  for (const variant of product.variants) {
    variantsById[variant.id] = variant;
  }
}

const lowStockVariant = variantsById["lm-001-v3"]; // 40 / Noir, stock 2

test("checkVariantStock is ok within stock", () => {
  const result = checkVariantStock(lowStockVariant, 2);
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.available, 2);
});

test("checkVariantStock reports a shortage above stock", () => {
  const result = checkVariantStock(lowStockVariant, 3);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.available, 2);
  assert.strictEqual(result.shortage?.requested, 3);
  assert.strictEqual(result.shortage?.variantId, "lm-001-v3");
});

test("checkVariantStock rejects negative quantities", () => {
  const result = checkVariantStock(lowStockVariant, -1);
  assert.strictEqual(result.ok, false);
});

test("checkStock fails fast on the first shortage", () => {
  const result = checkStock(variantsById, [
    { variantId: "lm-001-v1", sku: "LM-COT-36-NOIR", quantity: 1 },
    { variantId: "lm-001-v3", sku: "LM-COT-40-NOIR", quantity: 9 },
  ]);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.shortage?.sku, "LM-COT-40-NOIR");
});

test("checkStock is ok when all lines fit", () => {
  const result = checkStock(variantsById, [
    { variantId: "lm-001-v1", sku: "LM-COT-36-NOIR", quantity: 4 },
    { variantId: "lm-002-v2", sku: "LM-KNT-38-NOIR", quantity: 5 },
  ]);
  assert.strictEqual(result.ok, true);
});

test("checkStock reports unknown variants as unavailable", () => {
  const result = checkStock(variantsById, [
    { variantId: "does-not-exist", sku: "X", quantity: 1 },
  ]);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.available, 0);
});

test("reserveStock mirrors the availability check", () => {
  const ok = reserveStock(variantsById, [
    { variantId: "lm-001-v1", sku: "LM-COT-36-NOIR", quantity: 1 },
  ]);
  assert.strictEqual(ok.ok, true);

  const bad = reserveStock(variantsById, [
    { variantId: "lm-001-v3", sku: "LM-COT-40-NOIR", quantity: 99 },
  ]);
  assert.strictEqual(bad.ok, false);
  assert.deepStrictEqual(bad.reserved, []);
});



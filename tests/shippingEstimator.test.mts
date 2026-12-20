import { test } from "node:test";
import * as assert from "node:assert";
import {
  estimateShipping,
  computeCartEstimate,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_PRICE,
} from "../src/features/commerce/shippingEstimator";
import { type CartItem } from "../src/contracts/types";

test("standard tier applies below the free-shipping threshold", () => {
  const { shipping, tier } = estimateShipping(FREE_SHIPPING_THRESHOLD - 1);
  assert.strictEqual(shipping, FLAT_SHIPPING_PRICE);
  assert.strictEqual(tier.key, "standard");
  assert.strictEqual(tier.free, false);
});

test("free tier applies at the threshold", () => {
  const { shipping, tier } = estimateShipping(FREE_SHIPPING_THRESHOLD);
  assert.strictEqual(shipping, 0);
  assert.strictEqual(tier.key, "free");
  assert.strictEqual(tier.free, true);
});

test("free tier applies above the threshold", () => {
  const { shipping } = estimateShipping(999);
  assert.strictEqual(shipping, 0);
});

test("computeCartEstimate sums lines and breakdown equals total", () => {
  const items: CartItem[] = [
    { productId: "p-1", quantity: 1, name: "Coat", price: 100, currency: "EUR" },
    { productId: "p-2", quantity: 1, name: "Shirt", price: 40, currency: "EUR" },
  ];
  const estimate = computeCartEstimate(items, "EUR");
  assert.strictEqual(estimate.subtotal, 140);
  assert.strictEqual(estimate.shipping, FLAT_SHIPPING_PRICE);
  assert.strictEqual(estimate.tax, 0);
  assert.strictEqual(estimate.total, 152);
  assert.strictEqual(estimate.breakdown[3].amount, estimate.total);
});

test("computeCartEstimate applies free shipping above the threshold", () => {
  const items: CartItem[] = [
    { productId: "p-1", quantity: 2, name: "Coat", price: 100, currency: "EUR" },
  ];
  const estimate = computeCartEstimate(items, "EUR");
  assert.strictEqual(estimate.subtotal, 200);
  assert.strictEqual(estimate.shipping, 0);
  assert.strictEqual(estimate.total, 200);
});

test("empty cart totals zero", () => {
  const estimate = computeCartEstimate([], "EUR");
  assert.strictEqual(estimate.subtotal, 0);
  assert.strictEqual(estimate.shipping, FLAT_SHIPPING_PRICE);
  assert.strictEqual(estimate.total, FLAT_SHIPPING_PRICE);
});



// Custom loader (tests/loader.mjs) transpiles these .ts files for plain Node.
import { test } from "node:test";
import * as assert from "node:assert";
import { lookbookLooks } from "../src/features/home/lib/looks";
import {
  clampOffset,
  pointerOffset,
  tiltAngle,
} from "../src/features/home/lib/pointerMath";
import { ProductMediaSchema } from "../src/contracts/types";
import { products } from "../src/data/fixtures";

test("lookbookLooks derives every look from Builder 4 fixtures only", () => {
  const looks = lookbookLooks();

  assert.strictEqual(looks.length, products.length);

  for (const look of looks) {
    const product = products.find((item) => item.id === look.product.id);
    assert.ok(product, `fixture product ${look.product.id} should exist`);
    const productRef = product!;
    assert.strictEqual(look.product.title, productRef.title);
    assert.strictEqual(look.product.price, productRef.price);

    const expectedMedia =
      productRef.media.find((item) => item.role === "primary") ??
      productRef.media[0];
    assert.strictEqual(look.media.url, expectedMedia.url);
    assert.strictEqual(look.media.role, expectedMedia.role);

    // Media must validate against the contract schema.
    assert.ok(ProductMediaSchema.safeParse(look.media).success);

    // No garment SKUs, specs, or ownership are invented on the look/media.
    assert.strictEqual(
      (look as unknown as Record<string, unknown>)["sku"],
      undefined,
    );
    assert.strictEqual(
      (look as unknown as Record<string, unknown>)["specs"],
      undefined,
    );
    assert.strictEqual(
      (look.media as unknown as Record<string, unknown>)["sku"],
      undefined,
    );
    assert.strictEqual(
      (look.media as unknown as Record<string, unknown>)["specs"],
      undefined,
    );
  }
});

test("clampOffset keeps magnetic cues within 8px", () => {
  assert.strictEqual(clampOffset(12, 8), 8);
  assert.strictEqual(clampOffset(-12, 8), -8);
  assert.strictEqual(clampOffset(8, 8), 8);
  assert.strictEqual(clampOffset(-8, 8), -8);
  assert.strictEqual(clampOffset(3, 8), 3);
  assert.strictEqual(clampOffset(0, 8), 0);
});

test("pointerOffset normalizes positions to -1..1", () => {
  const rect = { left: 0, top: 0, width: 100, height: 100 } as DOMRect;

  assert.deepStrictEqual(pointerOffset(rect, 50, 50), { x: 0, y: 0 });
  assert.deepStrictEqual(pointerOffset(rect, 0, 0), { x: -0.5, y: -0.5 });
  assert.deepStrictEqual(pointerOffset(rect, 100, 100), { x: 0.5, y: 0.5 });
  assert.deepStrictEqual(pointerOffset(rect, 200, 50), { x: 1, y: 0 });
});

test("tiltAngle clamps to the configured max degrees", () => {
  assert.strictEqual(tiltAngle(1, 5), 5);
  assert.strictEqual(tiltAngle(-1, 5), -5);
  assert.strictEqual(tiltAngle(0.5, 10), 5);
  assert.strictEqual(tiltAngle(-0.5, 10), -5);
  assert.strictEqual(tiltAngle(0, 4), 0);
});

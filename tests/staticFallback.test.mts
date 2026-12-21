import { test } from "node:test";
import * as assert from "node:assert";
import { ApiUnavailableError, createApiClient } from "../src/contracts/api";
import { ResilientApiClient } from "../src/lib/commerceClient";
import { LocalApiClient } from "../src/lib/localApi";

function htmlResponse(status = 200): Response {
  return new Response(
    '<!doctype html><html><body><div id="root"></div></body></html>',
    {
      status,
      headers: { "content-type": "text/html; charset=utf-8" },
    },
  );
}

test("HTTP client flags SPA HTML fallback as API unavailable", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => htmlResponse();
  try {
    const client = createApiClient();
    await assert.rejects(
      client.getProducts(),
      (error: unknown) => {
        assert.ok(error instanceof ApiUnavailableError);
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("resilient client falls back silently to fixtures when /api returns index.html", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return htmlResponse();
  };
  try {
    const client = new ResilientApiClient(
      createApiClient(),
      new LocalApiClient(),
    );
    const page = await client.getProducts();
    assert.strictEqual(page.total, 4);
    assert.strictEqual(page.items.length, 4);

    const filtered = await client.getProducts({ category: "Knitwear" });
    assert.strictEqual(filtered.total, 1);
    assert.strictEqual(filtered.items[0].slug, "cashmere-crew-neck-sweater");

    const product = await client.getProduct("double-breasted-gabardine-coat");
    assert.strictEqual(product.id, "lm-001");
    const variants = await client.getVariants("lm-001");
    assert.strictEqual(variants.length, 4);
    assert.ok(calls >= 4);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("resilient client completes sandbox checkout locally on static hosts", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => htmlResponse();
  try {
    const client = new ResilientApiClient(
      createApiClient(),
      new LocalApiClient(),
    );
    const payload = {
      cartId: "cart-test",
      email: "buyer@example.com",
      paymentMode: "sandbox" as const,
      shipping: {
        name: "A. Tester",
        line1: "1 Atelier Rue",
        city: "Paris",
        postalCode: "75001",
        country: "FR",
      },
      billing: { sameAsShipping: true },
      items: [{ productId: "lm-001", variantId: "lm-001-v1", quantity: 1 }],
      total: 890,
      currency: "EUR" as const,
      idempotencyKey: "idem-static-1",
    };
    const result = await client.checkout(payload);
    assert.strictEqual(result.order.status, "paid");
    assert.strictEqual(result.order.items.length, 1);
    assert.strictEqual(result.order.items[0].name, "36 / Noir");

    const fetched = await client.getOrder(result.order.id);
    assert.strictEqual(fetched.id, result.order.id);

    const replay = await client.checkout(payload);
    assert.strictEqual(replay.order.id, result.order.id);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

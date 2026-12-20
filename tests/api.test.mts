import { test } from "node:test";
import * as assert from "node:assert";
import type { IncomingMessage } from "node:http";
import type { ServerResponse } from "node:http";
import { rm } from "node:fs/promises";
import { app } from "../server/index";
import { defaultDataDir } from "../server/persistence";
import { products } from "../src/data/fixtures";

function request(
  method: string,
  url: string,
  body?: unknown,
  headers: Record<string, string> = {},
): IncomingMessage {
  return {
    method,
    url,
    headers: { ...headers },
    body:
      body === undefined
        ? undefined
        : typeof body === "string"
          ? body
          : JSON.stringify(body),
  } as unknown as IncomingMessage;
}

async function call(
  method: string,
  url: string,
  body?: unknown,
  headers?: Record<string, string>,
): Promise<{ status: () => number; json: () => unknown }> {
  const chunks: any[] = [];
  const res = {
    statusCode: 200,
    setHeader() {},
    write(chunk: string | unknown) {
      chunks.push(Buffer.from(chunk));
    },
    end(chunk?: string | unknown) {
      if (chunk) chunks.push(Buffer.from(chunk));
    },
    writableEnded: false,
  } as unknown as ServerResponse;
  const req = request(method, url, body, headers);
  await app(req, res);
  return {
    status: () => res.statusCode,
    json: () => JSON.parse(Buffer.concat(chunks).toString("utf8")),
  };
}

async function statusAndJson(
  method: string,
  url: string,
  body?: unknown,
): Promise<{ status: number; body: unknown }> {
  const { status, json } = await call(method, url, body);
  return { status: status(), body: json() };
}

test("catalog lists products", async () => {
  const { status, body } = await statusAndJson("GET", "/api/products");
  assert.strictEqual(status, 200);
  assert.strictEqual((body as { total: number }).total, products.length);
  assert.strictEqual(
    (body as { items: unknown[] }).items.length,
    products.length,
  );
});

test("catalog filters by category", async () => {
  const { status, body } = await statusAndJson(
    "GET",
    "/api/products?category=Knitwear",
  );
  assert.strictEqual(status, 200);
  assert.strictEqual((body as { total: number }).total, 1);
  assert.strictEqual(
    ((body as { items: unknown[] }).items[0] as { slug: string }).slug,
    "cashmere-crew-neck-sweater",
  );
});

test("catalog returns a product by slug", async () => {
  const { status, body } = await statusAndJson(
    "GET",
    "/api/products/double-breasted-gabardine-coat",
  );
  assert.strictEqual(status, 200);
  assert.strictEqual((body as { id: string }).id, "lm-001");
});

test("catalog returns variants for a product", async () => {
  const { status, body } = await statusAndJson("GET", "/api/products/lm-001/variants");
  assert.strictEqual(status, 200);
  assert.strictEqual((body as unknown[]).length, 4);
});

test("catalog returns 404 for unknown product", async () => {
  const { status, body } = await statusAndJson("GET", "/api/products/no-such-slug");
  assert.strictEqual(status, 404);
  assert.strictEqual(
    (body as { error: { code: string } }).error.code,
    "not_found",
  );
});

test("cart GET returns an empty cart", async () => {
  const { status, body } = await statusAndJson("GET", "/api/cart");
  assert.strictEqual(status, 200);
  assert.strictEqual((body as { itemCount: number }).itemCount, 0);
  assert.strictEqual((body as { subtotal: number }).subtotal, 0);
  assert.deepStrictEqual((body as { items: unknown[] }).items, []);
});

test("cart POST adds a line and bumps quantity on re-add", async () => {
  const { status: s1, body: b1 } = await statusAndJson("POST", "/api/cart", {
    productId: "lm-001",
    variantId: "lm-001-v1",
    quantity: 2,
    name: "Coat",
    price: 890,
  });
  assert.strictEqual(s1, 200);
  assert.strictEqual((b1 as { itemCount: number }).itemCount, 2);
  assert.strictEqual((b1 as { subtotal: number }).subtotal, 1780);

  const { status: s2, body: b2 } = await statusAndJson("POST", "/api/cart", {
    productId: "lm-001",
    variantId: "lm-001-v1",
    quantity: 1,
    name: "Coat",
    price: 890,
  });
  assert.strictEqual(s2, 200);
  assert.strictEqual((b2 as { itemCount: number }).itemCount, 3);
});

test("cart PATCH updates quantity and DELETE removes a line", async () => {
  const productId = products[0].id;
  const variant = products[0].variants[0];
  await statusAndJson("POST", "/api/cart", {
    productId,
    variantId: variant.id,
    quantity: 3,
    name: "Item",
    price: 100,
  });

  const { status: sPatch, body: bPatch } = await statusAndJson(
    "PATCH",
    `/api/cart/items/${productId}`,
    { variantId: variant.id, quantity: 5 },
  );
  assert.strictEqual(sPatch, 200);
  assert.strictEqual((bPatch as { itemCount: number }).itemCount, 5);

  const { status: sDel, body: bDel } = await statusAndJson(
    "DELETE",
    `/api/cart/items/${productId}?variantId=${variant.id}`,
  );
  assert.strictEqual(sDel, 200);
  assert.strictEqual((bDel as { itemCount: number }).itemCount, 0);
});

test("cart estimate computes totals", async () => {
  const { status, body } = await statusAndJson("POST", "/api/cart/estimate");
  assert.strictEqual(status, 200);
  assert.strictEqual((body as { subtotal: number }).subtotal, 0);
  const total = (body as { total: number }).total;
  const shipping = (body as { shipping: number }).shipping;
  assert.strictEqual(total, shipping);
});

test("checkout validates payload and returns 400 with field errors", async () => {
  const { status, body } = await statusAndJson("POST", "/api/checkout", {
    cartId: "cart-1",
    email: "not-an-email",
    paymentMode: "sandbox",
    shipping: { ...basePayloadShipping(), line1: undefined },
    billing: { sameAsShipping: true },
    items: [],
    total: 0,
    currency: "EUR",
  });
  assert.strictEqual(status, 400);
  const error = (body as { error: { code: string; fields: Record<string, string[]> } }).error;
  assert.strictEqual(error.code, "validation");
  assert.ok(error.fields["email"]);
  assert.ok(error.fields["shipping.line1"]);
});

function basePayloadShipping() {
  return {
    name: "A. Tester",
    line1: "1 Atelier Rue",
    city: "Paris",
    postalCode: "75001",
    country: "FR",
  };
}

test("checkout creates a sandbox order and settles it", async () => {
  const { status, body } = await statusAndJson("POST", "/api/checkout", {
    cartId: "cart-1",
    email: "buyer@example.com",
    paymentMode: "sandbox",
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
    currency: "EUR",
  });
  assert.strictEqual(status, 200);
  const order = (body as { order: { id: string; orderNumber: string; status: string; total: number } }).order;
  assert.ok(order.id);
  assert.ok(/^LM-\d{8}-[A-Z0-9]{6}$/.test(order.orderNumber));
  assert.strictEqual(order.status, "paid");
  assert.strictEqual(order.total, 890);
  const result = body as { clientSecret?: string };
  assert.ok(typeof result.clientSecret === "string");
});

test("checkout enforces stock", async () => {
  // lm-001-v3 "40 / Noir" has stock 2.
  const { status, body } = await statusAndJson("POST", "/api/checkout", {
    cartId: "cart-1",
    email: "buyer@example.com",
    paymentMode: "sandbox",
    shipping: {
      name: "A. Tester",
      line1: "1 Atelier Rue",
      city: "Paris",
      postalCode: "75001",
      country: "FR",
    },
    billing: { sameAsShipping: true },
    items: [{ productId: "lm-001", variantId: "lm-001-v3", quantity: 9 }],
    total: 890,
    currency: "EUR",
  });
  assert.strictEqual(status, 409);
  assert.strictEqual(
    (body as { error: { code: string } }).error.code,
    "stock",
  );
});

test("checkout requires live credentials for live mode", async () => {
  const { status, body } = await statusAndJson("POST", "/api/checkout", {
    cartId: "cart-1",
    email: "buyer@example.com",
    paymentMode: "live",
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
    currency: "EUR",
  });
  assert.strictEqual(status, 402);
  assert.strictEqual(
    (body as { error: { code: string } }).error.code,
    "payment",
  );
});

test("checkout is idempotent: same key returns the same order", async () => {
  const payload = {
    cartId: "cart-1",
    email: "buyer@example.com",
    paymentMode: "sandbox",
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
    currency: "EUR",
    idempotencyKey: "idem-key-1",
  };
  const { body: b1 } = await statusAndJson("POST", "/api/checkout", payload);
  const { body: b2 } = await statusAndJson("POST", "/api/checkout", payload);
  assert.deepStrictEqual(b1, b2);

  const { createOrderRepository } = await import("../server/persistence");
  const orders = await createOrderRepository().list();
  const orderNumber = (b1 as { order: { orderNumber: string } }).order.orderNumber;
  const duplicates = orders.filter((o) => o.orderNumber === orderNumber);
  // The same idempotency key must produce exactly one persisted order.
  assert.strictEqual(duplicates.length, 1);
});

test("orders GET returns a created order", async () => {
  const { body } = await statusAndJson("POST", "/api/checkout", {
    cartId: "cart-1",
    email: "buyer@example.com",
    paymentMode: "sandbox",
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
    currency: "EUR",
  });
  const orderId = (body as { order: { id: string } }).order.id;

  const { status, body: orderBody } = await statusAndJson(
    "GET",
    `/api/orders/${orderId}`,
  );
  assert.strictEqual(status, 200);
  const order = orderBody as { id: string; orderNumber: string };
  assert.strictEqual(order.id, orderId);
  assert.ok(order.orderNumber);
});

test("orders GET returns 404 for unknown order", async () => {
  const { status, body } = await statusAndJson("GET", "/api/orders/no-such-order");
  assert.strictEqual(status, 404);
  assert.strictEqual(
    (body as { error: { code: string } }).error.code,
    "not_found",
  );
});

test("cleanup removes test data", async () => {
  await rm(defaultDataDir, { recursive: true, force: true });
});

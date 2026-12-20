import { test } from "node:test";
import * as assert from "node:assert";
import type { ApiClient } from "../src/contracts/api";
import { ApiError } from "../src/contracts/api";
import { CheckoutService, type CheckoutError } from "../src/features/commerce/checkoutService";
import { PaymentProviderAdapter } from "../src/features/commerce/paymentAdapter";

interface Captured {
  checkoutPayloads: unknown[];
}

function assertValidation(outcome: { ok: false; error: CheckoutError }) {
  assert.strictEqual(outcome.error.code, "validation");
}

function createMockApi(
  options: {
    checkoutResult?: unknown;
    checkoutError?: Error;
    variantsById?: Record<string, unknown[]>;
  } = {},
): { api: ApiClient; captured: Captured } {
  const captured: Captured = { checkoutPayloads: [] };
  const defaultOrder = {
    id: "o-1",
    orderNumber: "LM-20260101-AAAAAA",
    status: "paid",
    total: 100,
    currency: "EUR",
    paymentMode: "sandbox" as const,
    createdAt: "2026-01-01T00:00:00Z",
    customerEmail: "buyer@example.com",
    items: [],
    shipping: {},
  };
  const api: ApiClient = {
    getProducts: async () => ({ items: [], total: 0 }),
    getProduct: async () => ({} as never),
    getVariants: async (productId: string) =>
      (options.variantsById?.[productId] ?? []) as never,
    getCart: async () => ({
      id: "c-1",
      items: [],
      itemCount: 0,
      subtotal: 0,
      currency: "EUR",
      loading: false,
      error: null,
    }),
    addToCart: async () => ({
      id: "c-1",
      items: [],
      itemCount: 0,
      subtotal: 0,
      currency: "EUR",
      loading: false,
      error: null,
    }),
    updateCartItem: async () => ({
      id: "c-1",
      items: [],
      itemCount: 0,
      subtotal: 0,
      currency: "EUR",
      loading: false,
      error: null,
    }),
    removeFromCart: async () => ({
      id: "c-1",
      items: [],
      itemCount: 0,
      subtotal: 0,
      currency: "EUR",
      loading: false,
      error: null,
    }),
    estimateCart: async () => ({
      subtotal: 0,
      shipping: 0,
      tax: 0,
      total: 0,
      currency: "EUR",
      breakdown: [],
    }),
    checkout: async (payload: unknown) => {
      captured.checkoutPayloads.push(payload);
      if (options.checkoutError) throw options.checkoutError;
      return { order: defaultOrder, clientSecret: "cs_sandbox_test" };
    },
    getOrder: async () => defaultOrder,
  } as unknown as ApiClient;
  return { api, captured };
}

const basePayload = {
  cartId: "cart-1",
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
  items: [{ productId: "p-1", variantId: "v-1", quantity: 2 }],
  total: 200,
  currency: "EUR" as const,
};

test("validates customer contact and shipping address with zod", async () => {
  const { api, captured } = createMockApi();
  const service = new CheckoutService({ api, payment: new PaymentProviderAdapter() });

  const outcome = await service.checkout({ ...basePayload, email: "not-an-email" });
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assertValidation(outcome);
    assert.ok(!!(outcome.error.fields && outcome.error.fields["email"]));
  }
  assert.strictEqual(captured.checkoutPayloads.length, 0);

  const outcome2 = await service.checkout({
    ...basePayload,
    currency: "XXX" as unknown as "EUR",
  });
  assert.strictEqual(outcome2.ok, false);
  if (!outcome2.ok) {
    assertValidation(outcome2);
    assert.ok(!!(outcome2.error.fields && outcome2.error.fields["currency"]));
  }
  assert.strictEqual(captured.checkoutPayloads.length, 0);
});

test("rejects non-positive quantities", async () => {
  const { api } = createMockApi();
  const service = new CheckoutService({ api, payment: new PaymentProviderAdapter() });

  const outcome = await service.checkout({
    ...basePayload,
    items: [{ productId: "p-1", quantity: 0 }],
  });
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.error.code, "validation");
  }
});

test("enforces stock checks before checkout", async () => {
  const variantsById = {
    "p-1": [
      { id: "v-1", sku: "SKU-1", name: "38 / Noir", stock: 1, priceAdjustment: 0, active: true, mediaIds: [] },
    ],
  };
  const { api, captured } = createMockApi({ variantsById });
  const service = new CheckoutService({ api, payment: new PaymentProviderAdapter() });

  const outcome = await service.checkout({
    ...basePayload,
    items: [{ productId: "p-1", variantId: "v-1", quantity: 5 }],
  });
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.error.code, "stock");
  }
  assert.strictEqual(captured.checkoutPayloads.length, 0);
});

test("happy path: sandbox checkout creates an order", async () => {
  const { api, captured } = createMockApi();
  const service = new CheckoutService({ api, payment: new PaymentProviderAdapter() });

  const outcome = await service.checkout(basePayload);
  assert.strictEqual(outcome.ok, true);
  if (outcome.ok) {
    assert.strictEqual(outcome.result.order.id, "o-1");
  }
  assert.strictEqual(captured.checkoutPayloads.length, 1);
  const sent = captured.checkoutPayloads[0];
  assert.ok((sent as { idempotencyKey?: string }).idempotencyKey);
  assert.strictEqual((sent as { email?: string }).email, "buyer@example.com");
});

test("passes a caller-supplied idempotency key through", async () => {
  const { api, captured } = createMockApi();
  const service = new CheckoutService({ api, payment: new PaymentProviderAdapter() });

  await service.checkout({ ...basePayload, idempotencyKey: "key-123" });
  assert.strictEqual(
    (captured.checkoutPayloads[0] as { idempotencyKey?: string }).idempotencyKey,
    "key-123",
  );
});

test("live mode without credentials fails at payment time, never settles", async () => {
  const { api } = createMockApi();
  const payment = new PaymentProviderAdapter({ mode: "live" }, { isClient: false });
  const service = new CheckoutService({ api, payment });

  const outcome = await service.checkout(basePayload);
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.error.code, "payment");
  }
});

test("server failures map to structured server errors", async () => {
  const { api, captured } = createMockApi({ checkoutError: new ApiError(409, "stock depleted") });
  const service = new CheckoutService({ api, payment: new PaymentProviderAdapter() });

  const outcome = await service.checkout(basePayload);
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.error.code, "stock");
    assert.strictEqual(outcome.error.status, 409);
  }
  assert.strictEqual(captured.checkoutPayloads.length, 1);
});



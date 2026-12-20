import { test } from "node:test";
import * as assert from "node:assert";
import {
  PaymentProviderAdapter,
  PaymentConfigurationError,
  paymentAdapter,
} from "../src/features/commerce/paymentAdapter";

function env(): Record<string, string> {
  return process.env as Record<string, string>;
}

// Keep these tests hermetic: no live credentials in the environment.
delete env()["LEMAIRE_PAYMENT_MODE"];
delete env()["LEMAIRE_PAYMENT_SECRET_KEY"];

test("defaults to explicit sandbox/test mode", () => {
  const adapter = new PaymentProviderAdapter();
  assert.strictEqual(adapter.mode, "sandbox");
  assert.strictEqual(adapter.isLiveReady(), false);
  assert.strictEqual(adapter.secretKey, undefined);
});

test("client adapter never sees a secret key", () => {
  const adapter = new PaymentProviderAdapter({}, { isClient: true });
  assert.strictEqual(adapter.secretKey, undefined);
  assert.strictEqual(adapter.mode, "sandbox");
});

test("sandbox intent and confirmation settle explicitly", async () => {
  const adapter = new PaymentProviderAdapter();
  const intent = await adapter.createIntent({
    amount: 12500,
    currency: "EUR",
    metadata: { cartId: "cart-1" },
  });
  assert.strictEqual(intent.mode, "sandbox");
  assert.ok(intent.id.startsWith("pi_sandbox_"));
  assert.ok(intent.clientSecret.startsWith("cs_sandbox_"));

  const result = await adapter.confirm({ intentId: intent.id });
  assert.strictEqual(result.mode, "sandbox");
  assert.strictEqual(result.settled, true);
  assert.strictEqual(result.providerReference, intent.id);
});

test("sandbox can be configured not to settle", async () => {
  const adapter = new PaymentProviderAdapter({
    sandbox: { settleImmediately: false },
  });
  const result = await adapter.confirm({ intentId: "pi_sandbox_x" });
  assert.strictEqual(result.settled, false);
});

test("live mode without credentials is not ready and never settles", async () => {
  const adapter = new PaymentProviderAdapter({ mode: "live" }, { isClient: false });
  assert.strictEqual(adapter.mode, "live");
  assert.strictEqual(adapter.isLiveReady(), false);
  assert.strictEqual(adapter.secretKey, undefined);

  await assert.rejects(
    adapter.createIntent({ amount: 100, currency: "EUR" }),
    (err: Error) => err instanceof PaymentConfigurationError,
  );
  await assert.rejects(
    adapter.confirm({ intentId: "pi_sandbox_x" }),
    (err: Error) => err instanceof PaymentConfigurationError,
  );
});

test("live mode with a server secret key is ready", () => {
  env()["LEMAIRE_PAYMENT_MODE"] = "live";
  env()["LEMAIRE_PAYMENT_SECRET_KEY"] = "sk_test_12345";
  try {
    const adapter = new PaymentProviderAdapter({}, { isClient: false });
    assert.strictEqual(adapter.mode, "live");
    assert.strictEqual(adapter.isLiveReady(), true);
    assert.strictEqual(adapter.secretKey, "sk_test_12345");
  } finally {
    delete env()["LEMAIRE_PAYMENT_MODE"];
    delete env()["LEMAIRE_PAYMENT_SECRET_KEY"];
  }
});

test("default export adapter is sandbox-ready", () => {
  assert.strictEqual(paymentAdapter.mode, "sandbox");
  assert.strictEqual(paymentAdapter.isLiveReady(), false);
});



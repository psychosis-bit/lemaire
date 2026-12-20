import { test } from "node:test";
import * as assert from "node:assert";
import { CartStore, DEFAULT_CART_ID } from "../src/features/commerce/cartStore";
import { uiEvents } from "../src/contracts/events";

class MemoryStorage {
  private data = new Map<string, string>();
  get length(): number {
    return this.data.size;
  }
  clear(): void {
    this.data.clear();
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }
}

test("CartStore.empty returns a valid empty cart", () => {
  const cart = CartStore.empty("cart-1", "EUR");
  assert.strictEqual(cart.id, "cart-1");
  assert.deepStrictEqual(cart.items, []);
  assert.strictEqual(cart.itemCount, 0);
  assert.strictEqual(cart.subtotal, 0);
  assert.strictEqual(cart.currency, "EUR");
  assert.strictEqual(cart.loading, false);
  assert.strictEqual(cart.error, null);
});

test("addItem creates a line; re-add bumps quantity and keeps the snapshot price", () => {
  const cart = new CartStore({ cartId: "t-1" });
  const first = cart.addItem("p-1", undefined, { name: "Coat", price: 890 }, 1);
  assert.strictEqual(first.itemCount, 1);
  assert.strictEqual(first.subtotal, 890);
  assert.strictEqual(first.items[0].quantity, 1);
  assert.strictEqual(first.items[0].price, 890);

  const second = cart.addItem("p-1", undefined, { name: "Coat", price: 999 }, 1);
  assert.strictEqual(second.items[0].quantity, 2);
  assert.strictEqual(second.items[0].price, 890); // snapshot price is preserved
  assert.strictEqual(second.subtotal, 1780);
});

test("same product with different variants are distinct lines", () => {
  const cart = new CartStore();
  cart.addItem("p-1", "v-a", { name: "Coat", price: 100 }, 1);
  cart.addItem("p-1", "v-b", { name: "Coat", price: 100 }, 1);
  const state = cart.getState();
  assert.strictEqual(state.items.length, 2);
  assert.strictEqual(state.itemCount, 2);
});

test("setQuantity updates quantity; zero removes the line", () => {
  const cart = new CartStore();
  cart.addItem("p-1", undefined, { name: "Coat", price: 100 }, 3);
  cart.setQuantity("p-1", undefined, 2);
  assert.strictEqual(cart.getState().items[0].quantity, 2);
  assert.strictEqual(cart.getState().subtotal, 200);

  cart.setQuantity("p-1", undefined, 0);
  assert.deepStrictEqual(cart.getState().items, []);
  assert.strictEqual(cart.getState().subtotal, 0);
});

test("setQuantity rejects negative and non-integer quantities", () => {
  const cart = new CartStore();
  cart.addItem("p-1", undefined, { name: "Coat", price: 100 }, 1);
  assert.throws(() => cart.setQuantity("p-1", undefined, -1));
  assert.throws(() => cart.setQuantity("p-1", undefined, 1.5));
  assert.throws(() => cart.setQuantity("unknown", undefined, 1));
});

test("removeItem removes only the matching variant", () => {
  const cart = new CartStore();
  cart.addItem("p-1", "v-a", { name: "Coat", price: 100 }, 1);
  cart.addItem("p-1", "v-b", { name: "Coat", price: 100 }, 2);
  cart.removeItem("p-1", "v-a");
  const state = cart.getState();
  assert.strictEqual(state.items.length, 1);
  assert.strictEqual(state.items[0].variantId, "v-b");
  assert.strictEqual(state.itemCount, 2);
});

test("removeItem for an absent line is a no-op", () => {
  const cart = new CartStore();
  cart.addItem("p-1", undefined, { name: "Coat", price: 100 }, 1);
  const before = cart.getState();
  cart.removeItem("p-2", undefined);
  assert.deepStrictEqual(cart.getState(), before);
});

test("clear empties the cart", () => {
  const cart = new CartStore();
  cart.addItem("p-1", undefined, { name: "Coat", price: 100 }, 2);
  cart.clear();
  assert.deepStrictEqual(cart.getState().items, []);
  assert.strictEqual(cart.getState().subtotal, 0);
  assert.strictEqual(cart.getState().itemCount, 0);
});

test("estimate computes subtotal, shipping, tax and total", () => {
  const cart = new CartStore();
  cart.addItem("p-1", undefined, { name: "Coat", price: 100 }, 1);
  cart.addItem("p-2", undefined, { name: "Shirt", price: 40 }, 1);
  const estimate = cart.getEstimate();
  assert.strictEqual(estimate.subtotal, 140);
  assert.strictEqual(estimate.shipping, 12);
  assert.strictEqual(estimate.tax, 0);
  assert.strictEqual(estimate.total, 152);
  assert.strictEqual(estimate.currency, "EUR");
  assert.strictEqual(estimate.breakdown[0].label, "Subtotal");
  assert.strictEqual(estimate.breakdown[3].label, "Total");
});

test("free shipping applies at the threshold", () => {
  const cart = new CartStore();
  cart.addItem("p-1", undefined, { name: "Coat", price: 150 }, 1);
  assert.strictEqual(cart.getEstimate().shipping, 0);
  assert.strictEqual(cart.getEstimate().total, 150);
});

test("cart persists across reload via storage", () => {
  const storage = new MemoryStorage();
  const first = new CartStore({ storage, cartId: "persist-1" });
  first.addItem("p-1", undefined, { name: "Coat", price: 100 }, 2);

  const second = new CartStore({ storage, cartId: "persist-1" });
  const state = second.getState();
  assert.strictEqual(state.itemCount, 2);
  assert.strictEqual(state.subtotal, 200);
  assert.strictEqual(state.items[0].name, "Coat");
});

test("corrupt storage falls back to an empty cart", () => {
  const storage = new MemoryStorage();
  storage.setItem("lemaire.cart", "not-json{{");
  const cart = new CartStore({ storage });
  assert.deepStrictEqual(cart.getState().items, []);
});

test("stock lookup clamps quantity on update", () => {
  const cart = new CartStore({ stockLookup: () => 2 });
  cart.addItem("p-1", "v-1", { name: "Coat", price: 100 }, 1);
  cart.setQuantity("p-1", "v-1", 100);
  assert.strictEqual(cart.getState().items[0].quantity, 2);
});

test("publishes typed cart events", () => {
  const cart = new CartStore();
  const seen: string[] = [];
  const unsubscribe = uiEvents.subscribe((event) => seen.push(event.type));
  cart.addItem("p-1", undefined, { name: "Coat", price: 100 }, 1);
  cart.setQuantity("p-1", undefined, 3);
  cart.removeItem("p-1", undefined);
  assert.deepStrictEqual(seen, ["add:cart", "update:cart", "remove:cart"]);
  unsubscribe();
});

test("DEFAULT_CART_ID is defined", () => {
  assert.strictEqual(typeof DEFAULT_CART_ID, "string");
  assert.ok(DEFAULT_CART_ID.length > 0);
});



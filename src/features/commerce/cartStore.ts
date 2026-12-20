/* ------------------------------------------------------------------ */
/* Persistent cart store                                              */
/* ------------------------------------------------------------------ */
/* Client source of truth for the shopping cart. Every mutation is      */
/* persisted to localStorage so the cart survives reloads. Variant      */
/* snapshots (name, price, image) are captured at add time and never    */
/* drift while a line lives in the cart.                                */
/* ------------------------------------------------------------------ */

import {
  CartStateSchema,
  type CartState,
  type CartItem,
  type Currency,
} from "../../contracts/types";
import { uiEvents, itemAddedToCart } from "../../contracts/events";
import { computeCartEstimate, type CartEstimate } from "./shippingEstimator";

export const DEFAULT_CART_ID = "lemaire-cart";
export const STORAGE_KEY = "lemaire.cart";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear?(): void;
}

export interface CartStoreOptions {
  cartId?: string;
  storage?: StorageLike;
  currency?: Currency;
  stockLookup?: (variantId: string) => number | null;
}

function now(): string {
  return new Date().toISOString();
}

export class CartStore {
  private state: CartState;
  private readonly listeners = new Set<(state: CartState) => void>();
  private readonly storage: StorageLike | undefined;
  private readonly stockLookup: (variantId: string) => number | null;

  constructor(options: CartStoreOptions = {}) {
    this.storage = options.storage;
    this.stockLookup = options.stockLookup ?? (() => null);
    const loaded = this.storage ? this.#read() : null;
    this.state =
      loaded ??
      CartStore.empty(options.cartId ?? DEFAULT_CART_ID, options.currency ?? "EUR");
  }

  #read(): CartState | null {
    try {
      const raw = this.storage!.getItem(STORAGE_KEY);
      if (!raw) return null;
      return CartStateSchema.parse(JSON.parse(raw));
    } catch {
      // Corrupt storage is treated as an empty cart.
      return null;
    }
  }

  #write(): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(
        STORAGE_KEY,
        JSON.stringify(CartStateSchema.parse(this.state)),
      );
    } catch {
      // Quota errors or private-mode storage must not break the UI.
    }
  }

  #notify(): void {
    const snapshot = this.#snapshot();
    for (const listener of [...this.listeners]) {
      listener(snapshot);
    }
  }

  #snapshot(): CartState {
    return JSON.parse(JSON.stringify(this.state));
  }

  static empty(cartId: string, currency: Currency = "EUR"): CartState {
    return CartStateSchema.parse({
      id: cartId,
      items: [],
      itemCount: 0,
      subtotal: 0,
      currency,
      loading: false,
      error: null,
    });
  }

  subscribe(listener: (state: CartState) => void): () => void {
    this.listeners.add(listener);
    listener(this.#snapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): CartState {
    return this.#snapshot();
  }

  getEstimate(): CartEstimate {
    return computeCartEstimate(this.state.items, this.state.currency);
  }

  #lineIndex(productId: string, variantId: string | undefined): number {
    return this.state.items.findIndex(
      (item) => item.productId === productId && item.variantId === variantId,
    );
  }

  #commit(nextItems: CartItem[]): CartState {
    const itemCount = nextItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = nextItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    this.state = {
      ...this.state,
      items: nextItems,
      itemCount,
      subtotal,
      updatedAt: now(),
      error: null,
    };
    this.#write();
    this.#notify();
    return this.#snapshot();
  }

  addItem(
    productId: string,
    variantId: string | undefined,
    snapshot: { name: string; price: number; imageUrl?: string },
    quantity: number = 1,
  ): CartState {
    if (!Number.isFinite(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
      throw new Error("Cart quantity must be a positive integer");
    }
    const index = this.#lineIndex(productId, variantId);
    const existing = this.state.items[index];
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    const nextItems =
      index === -1
        ? [
            ...this.state.items,
            {
              productId,
              variantId,
              quantity: nextQuantity,
              name: snapshot.name,
              price: snapshot.price,
              currency: this.state.currency,
              imageUrl: snapshot.imageUrl ?? undefined,
            },
          ]
        : this.state.items.map((item, i) =>
              i === index ? { ...item, quantity: nextQuantity } : item,
          );
    const result = this.#commit(nextItems);
    uiEvents.publish(
      itemAddedToCart(productId, variantId, nextQuantity, snapshot.price),
    );
    return result;
  }

  setQuantity(
    productId: string,
    variantId: string | undefined,
    quantity: number,
  ): CartState {
    const index = this.#lineIndex(productId, variantId);
    if (index === -1) {
      throw new Error("Item is not in the cart");
    }
    if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity)) {
      throw new Error("Cart quantity must be a non-negative integer");
    }
    const clamped = this.#clamp(variantId, quantity);
    const result =
      clamped <= 0
        ? this.#commit(this.state.items.filter((_, i) => i !== index))
        : this.#commit(
              this.state.items.map((item, i) =>
                i === index ? { ...item, quantity: clamped } : item,
              ),
          );
    uiEvents.publish({
      type: "update:cart",
      productId,
      variantId,
      quantity: clamped,
    });
    return result;
  }

  removeItem(productId: string, variantId?: string): CartState {
    const index = this.#lineIndex(productId, variantId);
    if (index === -1) return this.#snapshot();
    const result = this.#commit(
      this.state.items.filter((_, i) => i !== index),
    );
    uiEvents.publish({ type: "remove:cart", productId, variantId });
    return result;
  }

  clear(): CartState {
    return this.#commit([]);
  }

  replaceState(next: Partial<CartState>): CartState {
    const merged = CartStateSchema.parse({ ...this.state, ...next });
    this.state = merged;
    this.#write();
    this.#notify();
    return this.#snapshot();
  }

  #clamp(variantId: string | undefined, quantity: number): number {
    if (!variantId) return quantity;
    const available = this.stockLookup(variantId);
    if (available == null) return quantity;
    return Math.min(quantity, available);
  }
}

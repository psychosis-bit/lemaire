/* ------------------------------------------------------------------ */
/* Local commerce API fallback                                        */
/* ------------------------------------------------------------------ */
/* Implements the ApiClient contract against the local fixtures and    */
/* browser storage. Used when a static host has no Node backend (for   */
/* example when `/api/*` is rewritten to index.html), so the catalog,  */
/* cart, checkout and order confirmation keep working offline.         */
/* ------------------------------------------------------------------ */

import { ApiError, type ApiClient } from "../contracts/api";
import {
  CartStateSchema,
  OrderRecordSchema,
  type CartEstimate,
  type CartItem,
  type CartState,
  type CheckoutPayload,
  type CheckoutResult,
  type OrderRecord,
  type Product,
  type ProductFilters,
  type ProductPage,
  type ProductVariant,
} from "../contracts/types";
import { productById, productBySlug, products } from "../data/fixtures";
import { computeCartEstimate } from "../features/commerce/shippingEstimator";
import { uid } from "./uid";

const CART_STORAGE_KEY = "lemaire.local.cart";
const ORDERS_STORAGE_KEY = "lemaire.local.orders";
const IDEMPOTENCY_STORAGE_KEY = "lemaire.local.idempotency";
const DEFAULT_CART_ID = "lemaire-cart";

/* In-memory mirror keeps the fallback functional in non-browser contexts
 * (tests, SSR) while browser storage keeps carts and orders across reloads. */
const memoryStore = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    if (typeof localStorage !== "undefined") {
      const value = localStorage.getItem(key);
      if (value !== null) return value;
    }
  } catch {
    // Storage can be blocked (private mode); fall back to memory.
  }
  return memoryStore.get(key) ?? null;
}

function writeRaw(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, value);
    }
  } catch {
    // Quota or privacy-mode errors must never break the storefront.
  }
}

function readJson<T>(key: string): T | null {
  const raw = readRaw(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function filterProducts(filters: ProductFilters): ProductPage {
  let items = products;
  if (filters.category) {
    items = items.filter((product) => product.category === filters.category);
  }
  if (filters.collection) {
    items = items.filter((product) => product.collection === filters.collection);
  }
  if (filters.featured !== undefined) {
    items = items.filter((product) => product.featured === filters.featured);
  }
  if (filters.inStock !== undefined) {
    items = items.filter((product) => product.inStock === filters.inStock);
  }
  if (filters.query) {
    const query = filters.query.toLowerCase();
    items = items.filter(
      (product) =>
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query),
    );
  }

  const total = items.length;
  const offset = filters.offset ?? 0;
  const limit = filters.limit ?? total;
  return { items: items.slice(offset, offset + limit), total };
}

function emptyCart(): CartState {
  return CartStateSchema.parse({
    id: DEFAULT_CART_ID,
    items: [],
    itemCount: 0,
    subtotal: 0,
    currency: "EUR",
    loading: false,
    error: null,
  });
}

function readCart(): CartState {
  const stored = readJson<unknown>(CART_STORAGE_KEY);
  if (stored) {
    const parsed = CartStateSchema.safeParse(stored);
    if (parsed.success) return parsed.data;
  }
  return emptyCart();
}

function commitCart(cart: CartState): CartState {
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const next = CartStateSchema.parse({
    ...cart,
    itemCount,
    subtotal,
    loading: false,
    error: null,
    updatedAt: new Date().toISOString(),
  });
  writeRaw(CART_STORAGE_KEY, JSON.stringify(next));
  return next;
}

function lineIndex(
  cart: CartState,
  productId: string,
  variantId: string | undefined,
): number {
  return cart.items.findIndex(
    (item) => item.productId === productId && item.variantId === variantId,
  );
}

export class LocalApiClient implements ApiClient {
  async getProducts(filters: ProductFilters = {}): Promise<ProductPage> {
    return filterProducts(filters);
  }

  async getProduct(slug: string): Promise<Product> {
    const product = productBySlug(slug);
    if (!product) throw new ApiError(404, "Product not found");
    return product;
  }

  async getVariants(productId: string): Promise<ProductVariant[]> {
    const product = productById(productId);
    if (!product) throw new ApiError(404, "Product not found");
    return product.variants;
  }

  async getCart(): Promise<CartState> {
    return commitCart(readCart());
  }

  async addToCart(item: Omit<CartItem, "currency">): Promise<CartState> {
    const cart = readCart();
    const index = lineIndex(cart, item.productId, item.variantId);
    const nextItems =
      index === -1
        ? [...cart.items, { ...item, currency: cart.currency }]
        : cart.items.map((line, i) =>
            i === index
              ? { ...line, quantity: line.quantity + item.quantity }
              : line,
          );
    return commitCart({ ...cart, items: nextItems });
  }

  async updateCartItem(
    productId: string,
    patch: { variantId?: string; quantity?: number },
  ): Promise<CartState> {
    const cart = readCart();
    const index = lineIndex(cart, productId, patch.variantId);
    if (index === -1) {
      throw new ApiError(400, "Item is not in the cart");
    }
    const nextItems =
      patch.quantity === undefined || patch.quantity <= 0
        ? cart.items.filter((_, i) => i !== index)
        : cart.items.map((line, i) =>
            i === index ? { ...line, quantity: patch.quantity ?? line.quantity } : line,
          );
    return commitCart({ ...cart, items: nextItems });
  }

  async removeFromCart(
    productId: string,
    variantId?: string,
  ): Promise<CartState> {
    const cart = readCart();
    const index = lineIndex(cart, productId, variantId);
    if (index === -1) return commitCart(cart);
    return commitCart({
      ...cart,
      items: cart.items.filter((_, i) => i !== index),
    });
  }

  async estimateCart(): Promise<CartEstimate> {
    const cart = readCart();
    return computeCartEstimate(cart.items, cart.currency);
  }

  async checkout(payload: CheckoutPayload): Promise<CheckoutResult> {
    const idempotencyKey = payload.idempotencyKey ?? uid();
    const idempotency =
      readJson<Record<string, CheckoutResult>>(IDEMPOTENCY_STORAGE_KEY) ?? {};
    const existing = idempotency[idempotencyKey];
    if (existing) return existing;

    // Static hosting has no secret keys; never fake a live settlement.
    if (payload.paymentMode === "live") {
      throw new ApiError(402, "Live payments are not configured");
    }

    const items: CartItem[] = payload.items.map((line) => {
      const product = productById(line.productId);
      if (!product) {
        throw new ApiError(400, `Unknown product ${line.productId}`);
      }
      const variant =
        line.variantId != null
          ? product.variants.find((item) => item.id === line.variantId)
          : product.variants[0];
      if (!variant) {
        throw new ApiError(400, `Unknown variant ${line.variantId ?? ""}`);
      }
      if (line.quantity > variant.stock) {
        throw new ApiError(409, `Insufficient stock for ${variant.sku}`);
      }
      return {
        productId: line.productId,
        ...(line.variantId !== undefined ? { variantId: line.variantId } : {}),
        quantity: line.quantity,
        name: variant.name,
        price: product.price + variant.priceAdjustment,
        currency: payload.currency,
        ...(product.media[0]?.url ? { imageUrl: product.media[0].url } : {}),
      };
    });

    const createdAt = new Date().toISOString();
    const datePart = createdAt.slice(0, 10).replace(/-/g, "");
    const order: OrderRecord = OrderRecordSchema.parse({
      id: uid(),
      orderNumber: `LM-${datePart}-${uid().slice(0, 6).toUpperCase()}`,
      status: "paid",
      total: payload.total,
      currency: payload.currency,
      paymentMode: payload.paymentMode,
      createdAt,
      customerEmail: payload.email,
      items,
      shipping: payload.shipping,
    });
    const result: CheckoutResult = {
      order,
      clientSecret: `cs_sandbox_${uid()}`,
    };

    const orders =
      readJson<Record<string, OrderRecord>>(ORDERS_STORAGE_KEY) ?? {};
    orders[order.id] = order;
    writeRaw(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    idempotency[idempotencyKey] = result;
    writeRaw(IDEMPOTENCY_STORAGE_KEY, JSON.stringify(idempotency));
    return result;
  }

  async getOrder(id: string): Promise<OrderRecord> {
    const orders =
      readJson<Record<string, OrderRecord>>(ORDERS_STORAGE_KEY) ?? {};
    const order = orders[id];
    if (!order) throw new ApiError(404, "Order not found");
    return OrderRecordSchema.parse(order);
  }
}

export function createLocalApiClient(): ApiClient {
  return new LocalApiClient();
}

import type {
  CartEstimate,
  CartItem,
  CartState,
  CheckoutPayload,
  CheckoutResult,
  OrderRecord,
  Product,
  ProductPage,
  ProductFilters,
  ProductVariant,
} from "./types";

/* ------------------------------------------------------------------ */
/* Endpoints                                                          */
/* ------------------------------------------------------------------ */

const env = (import.meta as { env?: { VITE_API_BASE?: string } }).env;
export const API_BASE = env?.VITE_API_BASE ?? "/api";

export const Endpoints = {
  products: (params?: ProductFilters): string => {
    const search = new URLSearchParams();
    if (params?.category) search.set("category", params.category);
    if (params?.collection) search.set("collection", params.collection);
    if (params?.featured !== undefined) search.set("featured", String(params.featured));
    if (params?.inStock !== undefined) search.set("inStock", String(params.inStock));
    if (params?.query) search.set("query", params.query);
    if (params?.limit !== undefined) search.set("limit", String(params.limit));
    if (params?.offset !== undefined) search.set("offset", String(params.offset));
    const qs = search.toString();
    return `${API_BASE}/products${qs ? `?${qs}` : ""}`;
  },
  product: (slug: string): string => `${API_BASE}/products/${encodeURIComponent(slug)}`,
  variants: (productId: string): string => `${API_BASE}/products/${encodeURIComponent(productId)}/variants`,
  cart: (): string => `${API_BASE}/cart`,
  cartEstimate: (): string => `${API_BASE}/cart/estimate`,
  checkout: (): string => `${API_BASE}/checkout`,
  order: (id: string): string => `${API_BASE}/orders/${encodeURIComponent(id)}`,
} as const;

/* ------------------------------------------------------------------ */
/* Client contract                                                    */
/* ------------------------------------------------------------------ */

export interface ApiClient {
  getProducts(filters?: ProductFilters): Promise<ProductPage>;
  getProduct(slug: string): Promise<Product>;
  getVariants(productId: string): Promise<ProductVariant[]>;
  getCart(): Promise<CartState>;
  addToCart(item: Omit<CartItem, "currency">): Promise<CartState>;
  updateCartItem(productId: string, patch: { variantId?: string; quantity?: number }): Promise<CartState>;
  removeFromCart(productId: string, variantId?: string): Promise<CartState>;
  estimateCart(): Promise<CartEstimate>;
  checkout(payload: CheckoutPayload): Promise<CheckoutResult>;
  getOrder(id: string): Promise<OrderRecord>;
}

/* ------------------------------------------------------------------ */
/* HTTP implementation (fetch)                                        */
/* ------------------------------------------------------------------ */

class HttpApiClient implements ApiClient {
  async #request<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
    const response = await fetch(input, {
      headers: { Accept: "application/json", "Content-Type": "application/json", ...init?.headers },
      ...init,
    });
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new ApiError(response.status, body || response.statusText);
    }
    return (await response.json()) as T;
  }

  async getProducts(filters?: ProductFilters): Promise<ProductPage> {
    return this.#request<ProductPage>(Endpoints.products(filters));
  }

  async getProduct(slug: string): Promise<Product> {
    return this.#request<Product>(Endpoints.product(slug));
  }

  async getVariants(productId: string): Promise<ProductVariant[]> {
    return this.#request<ProductVariant[]>(Endpoints.variants(productId));
  }

  async getCart(): Promise<CartState> {
    return this.#request<CartState>(Endpoints.cart());
  }

  async addToCart(item: Omit<CartItem, "currency">): Promise<CartState> {
    return this.#request<CartState>(Endpoints.cart(), {
      method: "POST",
      body: JSON.stringify(item),
    });
  }

  async updateCartItem(
    productId: string,
    patch: { variantId?: string; quantity?: number }
  ): Promise<CartState> {
    return this.#request<CartState>(`${Endpoints.cart()}/items/${encodeURIComponent(productId)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  }

  async removeFromCart(productId: string, variantId?: string): Promise<CartState> {
    return this.#request<CartState>(
      `${Endpoints.cart()}/items/${encodeURIComponent(productId)}${variantId ? `?variantId=${encodeURIComponent(variantId)}` : ""}`,
      { method: "DELETE" }
    );
  }

  async estimateCart(): Promise<CartEstimate> {
    return this.#request<CartEstimate>(Endpoints.cartEstimate());
  }

  async checkout(payload: CheckoutPayload): Promise<CheckoutResult> {
    return this.#request<CheckoutResult>(Endpoints.checkout(), {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getOrder(id: string): Promise<OrderRecord> {
    return this.#request<OrderRecord>(Endpoints.order(id));
  }
}

/* ------------------------------------------------------------------ */
/* Errors                                                             */
/* ------------------------------------------------------------------ */

export class ApiError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(status: number, body: string) {
    super(`API request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/* ------------------------------------------------------------------ */
/* Factory                                                            */
/* ------------------------------------------------------------------ */

export function createApiClient(): ApiClient {
  return new HttpApiClient();
}

export const api = createApiClient();

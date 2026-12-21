/* ------------------------------------------------------------------ */
/* Resilient commerce client                                          */
/* ------------------------------------------------------------------ */
/* Uses the HTTP API when a JSON backend is reachable and silently     */
/* falls back to the local fixture/browser-storage implementation on   */
/* static hosts where `/api/*` resolves to the SPA shell (HTML) or is  */
/* unreachable.                                                         */
/* ------------------------------------------------------------------ */

import {
  createApiClient,
  isApiUnavailableError,
  type ApiClient,
} from "../contracts/api";
import type {
  CartEstimate,
  CartItem,
  CartState,
  CheckoutPayload,
  CheckoutResult,
  OrderRecord,
  Product,
  ProductFilters,
  ProductPage,
  ProductVariant,
} from "../contracts/types";
import { LocalApiClient } from "./localApi";

export class ResilientApiClient implements ApiClient {
  constructor(
    private readonly remote: ApiClient,
    private readonly local: ApiClient = new LocalApiClient(),
  ) {}

  async #withFallback<T>(
    remoteCall: () => Promise<T>,
    localCall: () => Promise<T>,
  ): Promise<T> {
    try {
      return await remoteCall();
    } catch (error) {
      if (isApiUnavailableError(error)) {
        return localCall();
      }
      throw error;
    }
  }

  getProducts(filters?: ProductFilters): Promise<ProductPage> {
    return this.#withFallback(
      () => this.remote.getProducts(filters),
      () => this.local.getProducts(filters),
    );
  }

  getProduct(slug: string): Promise<Product> {
    return this.#withFallback(
      () => this.remote.getProduct(slug),
      () => this.local.getProduct(slug),
    );
  }

  getVariants(productId: string): Promise<ProductVariant[]> {
    return this.#withFallback(
      () => this.remote.getVariants(productId),
      () => this.local.getVariants(productId),
    );
  }

  getCart(): Promise<CartState> {
    return this.#withFallback(
      () => this.remote.getCart(),
      () => this.local.getCart(),
    );
  }

  addToCart(item: Omit<CartItem, "currency">): Promise<CartState> {
    return this.#withFallback(
      () => this.remote.addToCart(item),
      () => this.local.addToCart(item),
    );
  }

  updateCartItem(
    productId: string,
    patch: { variantId?: string; quantity?: number },
  ): Promise<CartState> {
    return this.#withFallback(
      () => this.remote.updateCartItem(productId, patch),
      () => this.local.updateCartItem(productId, patch),
    );
  }

  removeFromCart(productId: string, variantId?: string): Promise<CartState> {
    return this.#withFallback(
      () => this.remote.removeFromCart(productId, variantId),
      () => this.local.removeFromCart(productId, variantId),
    );
  }

  estimateCart(): Promise<CartEstimate> {
    return this.#withFallback(
      () => this.remote.estimateCart(),
      () => this.local.estimateCart(),
    );
  }

  checkout(payload: CheckoutPayload): Promise<CheckoutResult> {
    return this.#withFallback(
      () => this.remote.checkout(payload),
      () => this.local.checkout(payload),
    );
  }

  getOrder(id: string): Promise<OrderRecord> {
    return this.#withFallback(
      () => this.remote.getOrder(id),
      () => this.local.getOrder(id),
    );
  }
}

export function createResilientApiClient(
  remote: ApiClient = createApiClient(),
  local: ApiClient = new LocalApiClient(),
): ApiClient {
  return new ResilientApiClient(remote, local);
}

/** Application-wide client: real API first, local fallback on static hosts. */
export const api: ApiClient = createResilientApiClient();

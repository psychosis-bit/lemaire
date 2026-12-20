/* ------------------------------------------------------------------ */
/* Typed UI events                                                    */
/* ------------------------------------------------------------------ */
/* A small, serializable event bus contract. Feature builders and the   */
/* commerce layer publish here; an analytics/telemetry adapter consumes */
/* them (implemented by Builder 4).                                    */
/* ------------------------------------------------------------------ */

export type UiEvent =
  | { type: "view:product"; productId: string; slug: string; category: string; title: string }
  | { type: "view:collection"; category: string; collection?: string }
  | { type: "view:page"; path: string }
  | { type: "add:cart"; productId: string; variantId?: string; quantity: number; unitPrice: number }
  | { type: "update:cart"; productId: string; variantId?: string; quantity: number }
  | { type: "remove:cart"; productId: string; variantId?: string }
  | { type: "begin:checkout"; cartId: string; itemCount: number; total: number; currency: string }
  | { type: "complete:checkout"; orderId: string; orderNumber: string; total: number; currency: string; paymentMode: "sandbox" | "live" }
  | { type: "navigate"; from: string; to: string }
  | { type: "error"; code: string; message: string; fatal?: boolean; context?: Record<string, unknown> }
  | { type: "interaction"; name: string; target: string; data?: Record<string, unknown> };

export type UiEventType = UiEvent["type"];

export interface UiEventBus {
  subscribe(handler: (event: UiEvent) => void): () => void;
  publish(event: UiEvent): void;
}

/* ------------------------------------------------------------------ */
/* In-memory bus implementation                                       */
/* ------------------------------------------------------------------ */

export function createUiEventBus(): UiEventBus {
  const handlers = new Set<(event: UiEvent) => void>();

  return {
    subscribe(handler) {
      handlers.add(handler);
      return () => handlers.delete(handler);
    },
    publish(event) {
      for (const handler of [...handlers]) {
        try {
          handler(event);
        } catch {
          // A subscriber must never break the UI thread.
        }
      }
    },
  };
}

export const uiEvents = createUiEventBus();

/* ------------------------------------------------------------------ */
/* Convenience creators                                               */
/* ------------------------------------------------------------------ */

export const productViewed = (product: { id: string; slug: string; category: string; title: string }): UiEvent => ({
  type: "view:product",
  productId: product.id,
  slug: product.slug,
  category: product.category,
  title: product.title,
});

export const collectionViewed = (category: string, collection?: string): UiEvent => ({
  type: "view:collection",
  category,
  ...(collection ? { collection } : {}),
});

export const pageViewed = (path: string): UiEvent => ({ type: "view:page", path });

export const itemAddedToCart = (productId: string, variantId: string | undefined, quantity: number, unitPrice: number): UiEvent => ({
  type: "add:cart",
  productId,
  ...(variantId ? { variantId } : {}),
  quantity,
  unitPrice,
});

export const checkoutBegun = (cartId: string, itemCount: number, total: number, currency: string): UiEvent => ({
  type: "begin:checkout",
  cartId,
  itemCount,
  total,
  currency,
});

export const checkoutCompleted = (order: { id: string; orderNumber: string; total: number; currency: string; paymentMode: "sandbox" | "live" }): UiEvent => ({
  type: "complete:checkout",
  orderId: order.id,
  orderNumber: order.orderNumber,
  total: order.total,
  currency: order.currency,
  paymentMode: order.paymentMode,
});

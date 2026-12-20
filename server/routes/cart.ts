/* ------------------------------------------------------------------ */
/* Cart routes                                                        */
/* ------------------------------------------------------------------ */

import { z } from "zod";
import { type IncomingMessage } from "node:http";
import { type Route, ValidationError, readBody } from "../router";
import { createCartRepository } from "../persistence";
import {
  CartStateSchema,
  CartItemSchema,
  type CartState,
  type Currency,
} from "../../src/contracts/types";
import { computeCartEstimate } from "../../src/features/commerce/shippingEstimator";

const DEFAULT_CART_ID = "default";
const DEFAULT_CURRENCY: Currency = "EUR";

const PatchItemSchema = z.object({
  variantId: z.string().optional(),
  quantity: z.number().int().nonnegative().optional(),
});

function cartIdOf(req: IncomingMessage): string {
  const url = new URL(req.url ?? "/", "http://localhost");
  return (
    (req.headers["x-cart-id"] as string | undefined) ??
    url.searchParams.get("cartId") ??
    DEFAULT_CART_ID
  );
}

async function loadOrEmpty(repository: ReturnType<typeof createCartRepository>, cartId: string): Promise<CartState> {
  const existing = await repository.get(cartId);
  if (existing) return existing;
  return CartStateSchema.parse({
    id: cartId,
    items: [],
    itemCount: 0,
    subtotal: 0,
    currency: DEFAULT_CURRENCY,
    loading: false,
    error: null,
  });
}

function lineIndex(cart: CartState, productId: string, variantId: string | undefined): number {
  return cart.items.findIndex(
    (item) => item.productId === productId && item.variantId === variantId,
  );
}

function commit(cart: CartState): CartState {
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return CartStateSchema.parse({
    ...cart,
    items: cart.items,
    itemCount,
    subtotal,
    updatedAt: new Date().toISOString(),
    error: null,
  });
}

export const cartRoutes: Route[] = [
  {
    method: "GET",
    path: "/api/cart",
    handler: async (req: IncomingMessage) => {
      const repository = createCartRepository();
      const cart = await loadOrEmpty(repository, cartIdOf(req));
      return commit(cart);
    },
  },
  {
    method: "POST",
    path: "/api/cart",
    handler: async (req: IncomingMessage) => {
      const repository = createCartRepository();
      const cartId = cartIdOf(req);
      const cart = await loadOrEmpty(repository, cartId);

      let body: unknown;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        throw new ValidationError("Invalid JSON body");
      }
      const parsed = CartItemSchema.omit({ currency: true }).safeParse(body);
      if (!parsed.success) {
        throw new ValidationError("Invalid cart item");
      }
      const item = parsed.data;

      const index = lineIndex(cart, item.productId, item.variantId);
      const nextItems =
        index === -1
          ? [
              ...cart.items,
              {
                productId: item.productId,
                variantId: item.variantId,
                quantity: item.quantity,
                name: item.name,
                price: item.price,
                currency: DEFAULT_CURRENCY,
                imageUrl: item.imageUrl ?? undefined,
              },
            ]
          : cart.items.map((line, i) =>
              i === index ? { ...line, quantity: line.quantity + item.quantity } : line,
            );

      const next = commit({ ...cart, items: nextItems });
      await repository.set(cartId, next);
      return next;
    },
  },
  {
    method: "PATCH",
    path: /^\/api\/cart\/items\/([^\/]+)$/,
    paramNames: ["productId"],
    handler: async (req: IncomingMessage, _res, params) => {
      const repository = createCartRepository();
      const cartId = cartIdOf(req);
      const cart = await loadOrEmpty(repository, cartId);

      let body: unknown;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        throw new ValidationError("Invalid JSON body");
      }
      const parsed = PatchItemSchema.safeParse(body);
      if (!parsed.success) {
        throw new ValidationError("Invalid patch");
      }
      const { variantId, quantity } = parsed.data;
      const index = lineIndex(cart, params["productId"], variantId);
      if (index === -1) {
        throw new ValidationError("Item is not in the cart");
      }

      const nextItems =
        quantity === undefined || quantity <= 0
          ? cart.items.filter((_, i) => i !== index)
          : cart.items.map((line, i) => (i === index ? { ...line, quantity } : line));

      const next = commit({ ...cart, items: nextItems });
      await repository.set(cartId, next);
      return next;
    },
  },
  {
    method: "DELETE",
    path: /^\/api\/cart\/items\/([^\/]+)$/,
    paramNames: ["productId"],
    handler: async (req: IncomingMessage, _res, params) => {
      const repository = createCartRepository();
      const cartId = cartIdOf(req);
      const cart = await loadOrEmpty(repository, cartId);

      const url = new URL(req.url ?? "/", "http://localhost");
      const variantId = url.searchParams.get("variantId") || undefined;
      const index = lineIndex(cart, params["productId"], variantId);
      if (index === -1) return commit(cart);

      const next = commit({ ...cart, items: cart.items.filter((_, i) => i !== index) });
      await repository.set(cartId, next);
      return next;
    },
  },
  {
    method: "POST",
    path: "/api/cart/estimate",
    handler: async (req: IncomingMessage) => {
      const repository = createCartRepository();
      const cart = await loadOrEmpty(repository, cartIdOf(req));
      return computeCartEstimate(cart.items, cart.currency);
    },
  },
];

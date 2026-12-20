/* ------------------------------------------------------------------ */
/* Checkout route                                                     */
/* ------------------------------------------------------------------ */
/* Validates the payload, enforces stock, requires live credentials     */
/* for live mode, and creates orders idempotently. Sandbox mode settles */
/* immediately; live payments are never faked.                          */
/* ------------------------------------------------------------------ */

import { z } from "zod";
import { type IncomingMessage } from "node:http";
import { type Route, HttpError, ValidationError, readBody } from "../router";
import {
  CheckoutPayloadSchema,
  OrderRecordSchema,
  type CartItem,
  type CheckoutPayload,
  type OrderRecord,
} from "../../src/contracts/types";

import { uid } from "../../src/lib/uid";
import { products } from "../../src/data/fixtures";
import { createOrderRepository, createIdempotencyStore } from "../persistence";

const IdempotencyKeySchema = z.string().min(1);

function enrichLineItems(
  payload: CheckoutPayload,
  items: CheckoutPayload["items"],
): CartItem[] {
  return items.map((line) => {
    const product = products.find((p) => p.id === line.productId);
    if (!product) {
      throw new ValidationError(`Unknown product ${line.productId}`, {
        items: [`Product ${line.productId} does not exist`],
      });
    }
    const variant =
      line.variantId != null
        ? product.variants.find((v) => v.id === line.variantId)
        : product.variants[0];
    if (!variant) {
      throw new ValidationError(`Unknown variant ${line.variantId}`, {
        items: [`Variant ${line.variantId} does not exist`],
      });
    }
    if (line.quantity > variant.stock) {
      throw new HttpError(
        `Insufficient stock for ${variant.sku}`,
        { status: 409, code: "stock" },
      );
    }
    return {
      productId: line.productId,
      variantId: line.variantId,
      quantity: line.quantity,
      name: variant.name,
      price: product.price + variant.priceAdjustment,
      currency: payload.currency,
      imageUrl: product.media[0]?.url,
    };
  });
}

function orderNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `LM-${date}-${uid().slice(0, 6).toUpperCase()}`;
}

export const checkoutRoutes: Route[] = [
  {
    method: "POST",
    path: "/api/checkout",
    handler: async (req: IncomingMessage) => {
      let body: unknown;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        throw new ValidationError("Invalid JSON body");
      }

      const idempotencyKey =
        ((req.headers["idempotency-key"] as string | undefined) ??
          (body as { idempotencyKey?: string }).idempotencyKey ??
          uid());

      if (!IdempotencyKeySchema.safeParse(idempotencyKey).success) {
        throw new ValidationError("Invalid idempotency key");
      }

      const idempotency = createIdempotencyStore();
      const existing = await idempotency.get(idempotencyKey);
      if (existing) {
        return existing.response;
      }

      const parsed = CheckoutPayloadSchema.safeParse(body);
      if (!parsed.success) {
        const fields: Record<string, string[]> = {};
        for (const issue of parsed.error.issues) {
          const field =
            issue.path.length > 0 ? issue.path.join(".") : "form";
          (fields[field] ??= []).push(issue.message);
        }
        throw new ValidationError("Invalid checkout payload", fields);
      }
      const payload = parsed.data;

      // Stock enforcement (single source of truth with the catalog).
      const lineItems = enrichLineItems(payload, payload.items);

      if (
        payload.paymentMode === "live" &&
        !process.env?.["LEMAIRE_PAYMENT_SECRET_KEY"]
      ) {
        throw new HttpError("Live payments are not configured", {
          status: 402,
          code: "payment",
        });
      }

      const createdAt = new Date().toISOString();
      const order: OrderRecord = OrderRecordSchema.parse({
        id: uid(),
        orderNumber: orderNumber(),
        status: payload.paymentMode === "live" ? "pending" : "paid",
        total: payload.total,
        currency: payload.currency,
        paymentMode: payload.paymentMode,
        createdAt,
        customerEmail: payload.email,
        items: lineItems,
        shipping: payload.shipping,
      });

      const clientSecret =
        payload.paymentMode === "sandbox" ? `cs_sandbox_${uid()}` : undefined;

      await createOrderRepository().create(order);
      await idempotency.create({
        key: idempotencyKey,
        orderId: order.id,
        createdAt,
        response: { order, clientSecret },
      });

      return { order, clientSecret };
    },
  },
];

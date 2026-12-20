/* ------------------------------------------------------------------ */
/* Checkout service                                                   */
/* ------------------------------------------------------------------ */
/* Validates the checkout payload, runs pre-flight stock checks,        */
/* prepares payment (sandbox settles; live never fakes without          */
/* credentials), places the order idempotently, and returns structured  */
/* error states.                                                        */
/* ------------------------------------------------------------------ */

import { type ZodError } from "zod";
import {
  CheckoutPayloadSchema,
  type CheckoutPayload,
  type CheckoutResult,
  type OrderRecord,
} from "../../contracts/types";
import { uiEvents, checkoutCompleted } from "../../contracts/events";
import { ApiClient, ApiError } from "../../contracts/api";
import { PaymentProviderAdapter, PaymentConfigurationError } from "./paymentAdapter";
import { uid } from "../../lib/uid";

export interface CheckoutError {
  code: "validation" | "stock" | "payment" | "server";
  message: string;
  fields?: Record<string, string[]>;
  status?: number;
}

export type CheckoutOutcome =
  | { ok: true; result: CheckoutResult }
  | { ok: false; error: CheckoutError };

export interface CheckoutServiceOptions {
  api: ApiClient;
  payment: PaymentProviderAdapter;
}

export class StockShortageError extends Error {
  readonly code = "stock";
  readonly status = 409;
  readonly variantId: string;
  readonly sku: string;
  readonly requested: number;
  readonly available: number;

  constructor(variantId: string, sku: string, requested: number, available: number) {
    super(
      `Insufficient stock for ${sku}: requested ${requested}, available ${available}`,
    );
    this.name = "StockShortageError";
    this.variantId = variantId;
    this.sku = sku;
    this.requested = requested;
    this.available = available;
  }
}

export class CheckoutService {
  constructor(private readonly options: CheckoutServiceOptions) {}

  async checkout(input: unknown): Promise<CheckoutOutcome> {
    const { api, payment } = this.options;

    // 1. Validate contact, shipping address and (computed) delivery tier.
    const parsed = CheckoutPayloadSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: this.#validationError(parsed.error) };
    }
    const payload = parsed.data;

    // 2. Pre-flight stock check (the server enforces again at order time).
    try {
      await this.#checkAvailability(payload.items);
    } catch (error) {
      if (error instanceof StockShortageError) {
        return {
          ok: false,
          error: {
            code: "stock",
            message: error.message,
            fields: {
              items: [
                `${error.sku}: requested ${error.requested}, available ${error.available}`,
              ],
            },
            status: error.status,
          },
        };
      }
      return { ok: false, error: this.#serverError(error) };
    }

    // 3. Idempotency key: caller-supplied or generated once per attempt.
    const idempotencyKey = payload.idempotencyKey ?? uid();

    // 4. Prepare payment. Sandbox settles explicitly; live never fakes.
    let clientSecret: string | undefined;
    try {
      const intent = await payment.createIntent({
        amount: payload.total,
        currency: payload.currency,
        metadata: { cartId: payload.cartId },
      });
      clientSecret = intent.clientSecret;
    } catch (error) {
      return { ok: false, error: this.#paymentError(error) };
    }

    // 5. Place the order (server enforces idempotency by key).
    let order: OrderRecord;
    let clientSecretFromApi: string | undefined;
    try {
      const result = await api.checkout({ ...payload, idempotencyKey });
      order = result.order;
      clientSecretFromApi = result.clientSecret;
    } catch (error) {
      return { ok: false, error: this.#serverError(error) };
    }

    uiEvents.publish(
      checkoutCompleted({
        id: order.id,
        orderNumber: order.orderNumber,
        total: order.total,
        currency: order.currency,
        paymentMode: order.paymentMode,
      }),
    );
    return {
      ok: true,
      result: { order, clientSecret: clientSecretFromApi ?? clientSecret },
    };
  }

  async getOrder(id: string): Promise<OrderRecord> {
    return this.options.api.getOrder(id);
  }

  /** Fetch variants and assert every line fits in recorded stock. */
  async #checkAvailability(items: CheckoutPayload["items"]): Promise<void> {
    for (const item of items) {
      const variants = await this.options.api.getVariants(item.productId);
      const variant =
        item.variantId != null
          ? variants.find((variant) => variant.id === item.variantId)
          : variants[0];
      if (!variant) continue; // Unknown variants are enforced by the server.
      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > variant.stock
      ) {
        throw new StockShortageError(
          variant.id,
          variant.sku,
          item.quantity,
          variant.stock,
        );
      }
    }
  }

  #validationError(error: ZodError): CheckoutError {
    const fields: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const field =
        issue.path.length > 0 ? issue.path.join(".") : "form";
      (fields[field] ??= []).push(issue.message);
    }
    return {
      code: "validation",
      message: "Checkout details are incomplete or invalid.",
      fields,
    };
  }

  #paymentError(error: unknown): CheckoutError {
    if (error instanceof PaymentConfigurationError) {
      return { code: "payment", message: error.message, status: error.status };
    }
    return {
      code: "payment",
      message:
        error instanceof Error ? error.message : "Payment could not be prepared.",
    };
  }

  #serverError(error: unknown): CheckoutError {
    if (error instanceof ApiError) {
      let code: CheckoutError["code"] = "server";
      if (error.status === 409) code = "stock";
      else if (error.status === 402) code = "payment";
      else if (error.status === 400) code = "validation";
      return { code, message: error.body || error.message, status: error.status };
    }
    return {
      code: "server",
      message: error instanceof Error ? error.message : "Checkout failed.",
    };
  }
}

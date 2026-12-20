/* ------------------------------------------------------------------ */
/* Stock helpers                                                      */
/* ------------------------------------------------------------------ */
/* Pure availability helpers shared by the client cart pre-flight       */
/* checks and the server order layer. No side effects.                  */
/* ------------------------------------------------------------------ */

import { type ProductVariant } from "../contracts/types";

export interface StockCheckInput {
  variantId: string;
  sku: string;
  quantity: number;
}

export interface StockCheckResult {
  ok: boolean;
  available: number;
  shortage?: {
    variantId: string;
    sku: string;
    requested: number;
    available: number;
  };
}

export function checkVariantStock(
  variant: ProductVariant,
  quantity: number,
): StockCheckResult {
  const available = variant.stock;
  const ok =
    Number.isInteger(quantity) && quantity >= 0 && quantity <= available;
  return ok
    ? { ok: true, available }
    : {
        ok: false,
        available,
        shortage: {
          variantId: variant.id,
          sku: variant.sku,
          requested: quantity,
          available,
        },
      };
}

export function checkStock(
  variantsById: Record<string, ProductVariant>,
  inputs: StockCheckInput[],
): StockCheckResult {
  for (const input of inputs) {
    const variant = variantsById[input.variantId];
    if (!variant) {
      return {
        ok: false,
        available: 0,
        shortage: {
          variantId: input.variantId,
          sku: input.sku,
          requested: input.quantity,
          available: 0,
        },
      };
    }
    const result = checkVariantStock(variant, input.quantity);
    if (!result.ok) return result;
  }
  return { ok: true, available: 0 };
}

export interface Reservation {
  ok: boolean;
  reserved: StockCheckInput[];
  shortage?: StockCheckResult["shortage"];
}

export function reserveStock(
  variantsById: Record<string, ProductVariant>,
  inputs: StockCheckInput[],
): Reservation {
  const check = checkStock(variantsById, inputs);
  if (!check.ok) {
    return { ok: false, reserved: [], shortage: check.shortage };
  }
  // Optimistic placeholder: real reservation tokens are owned by the
  // persistence layer. No stock is mutated here.
  return { ok: true, reserved: inputs };
}

export function releaseStock(): void {
  // No-op under the optimistic model; the persistence layer owns release.
  return undefined;
}

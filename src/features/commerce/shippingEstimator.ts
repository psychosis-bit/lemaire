/* ------------------------------------------------------------------ */
/* Shipping estimates                                                 */
/* ------------------------------------------------------------------ */
/* Flat-rate delivery with a free-shipping threshold. Tax is not        */
/* collected by default (it depends on the destination jurisdiction);   */
/* integrate a tax provider here when one is configured.                */
/* ------------------------------------------------------------------ */

import { type CartItem, type CartEstimate, type Currency } from "../../contracts/types";

export interface ShippingTier {
  key: "standard" | "free";
  label: string;
  price: number;
  minSubtotal: number;
  free: boolean;
}

export const FREE_SHIPPING_THRESHOLD = 150; // major currency units
export const FLAT_SHIPPING_PRICE = 12;      // major currency units

export const SHIPPING_TIERS: readonly ShippingTier[] = [
  { key: "standard", label: "Standard delivery", price: FLAT_SHIPPING_PRICE, minSubtotal: 0, free: false },
  { key: "free", label: "Free delivery", price: 0, minSubtotal: FREE_SHIPPING_THRESHOLD, free: true },
] as const;

export function selectShippingTier(subtotal: number): ShippingTier {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? SHIPPING_TIERS[1] : SHIPPING_TIERS[0];
}

export function estimateShipping(subtotal: number): { shipping: number; tier: ShippingTier } {
  const tier = selectShippingTier(subtotal);
  return { shipping: tier.price, tier };
}

function cents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export type { CartEstimate } from "../../contracts/types";

export function computeCartEstimate(items: CartItem[], currency: Currency): CartEstimate {
  const subtotal = cents(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const { shipping, tier } = estimateShipping(subtotal);
  const tax = 0;
  const total = cents(subtotal + shipping + tax);

  const breakdown = [
    { label: "Subtotal", amount: subtotal },
    { label: tier.label, amount: shipping },
    { label: "Tax", amount: tax },
    { label: "Total", amount: total },
  ];

  return {
    subtotal,
    shipping,
    tax,
    total,
    currency,
    breakdown,
  };
}

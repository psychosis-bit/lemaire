/* ------------------------------------------------------------------ */
/* Server payment adapter wiring                                      */
/* ------------------------------------------------------------------ */
/* Builds the client-shared PaymentProviderAdapter from server-only     */
/* environment variables. Secret keys never reach the client bundle.    */
/* ------------------------------------------------------------------ */

import { PaymentProviderAdapter } from "../../src/features/commerce/paymentAdapter";

export function createServerPaymentAdapter(): PaymentProviderAdapter {
  const mode =
    (process.env.LEMAIRE_PAYMENT_MODE as "sandbox" | "live" | undefined) ??
    "sandbox";
  return new PaymentProviderAdapter(
    {
      mode,
      live: {
        secretKey: process.env.LEMAIRE_PAYMENT_SECRET_KEY,
        publishableKey: process.env.LEMAIRE_PAYMENT_PUBLISHABLE_KEY,
        webhookSecret: process.env.LEMAIRE_PAYMENT_WEBHOOK_SECRET,
      },
    },
    { isClient: false },
  );
}

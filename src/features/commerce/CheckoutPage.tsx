/* ------------------------------------------------------------------ */
/* Checkout page                                                      */
/* ------------------------------------------------------------------ */

import { CheckoutView } from "./CheckoutView";

export function CheckoutPage(): React.ReactNode {
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">Checkout</h1>
      <CheckoutView />
    </section>
  );
}

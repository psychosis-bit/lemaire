/* ------------------------------------------------------------------ */
/* Checkout page                                                      */
/* ------------------------------------------------------------------ */
/* Route mount for the checkout view; CheckoutView owns the page       */
/* heading and layout.                                                */
/* ------------------------------------------------------------------ */

import { CheckoutView } from "./CheckoutView";

export function CheckoutPage(): React.ReactNode {
  return <CheckoutView />;
}

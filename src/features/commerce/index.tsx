/* ------------------------------------------------------------------ */
/* Commerce feature public surface                                    */
/* ------------------------------------------------------------------ */
/* Mount points for the router and shared commerce APIs for other       */
/* feature builders.                                                    */
/* ------------------------------------------------------------------ */

export { CartPage } from "./CartPage";
export { CheckoutPage } from "./CheckoutPage";
export { OrderPage } from "./OrderPage";
export { CartDrawer } from "./CartDrawer";
export { CheckoutView } from "./CheckoutView";
export { CartLines } from "./CartLines";

export { useCart, cartStore } from "./useCart";
export type { CartHook } from "./useCart";
export { useCheckout } from "./useCheckout";
export { CheckoutService } from "./checkoutService";
export type { CheckoutOutcome, CheckoutError } from "./checkoutService";
export {
  PaymentProviderAdapter,
  PaymentConfigurationError,
  paymentAdapter,
} from "./paymentAdapter";
export type {
  PaymentProviderConfig,
  PaymentIntent,
  PaymentResult,
} from "./paymentAdapter";
export { CartStore, DEFAULT_CART_ID, STORAGE_KEY } from "./cartStore";
export type { CartStoreOptions } from "./cartStore";
export {
  SHIPPING_TIERS,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_PRICE,
  selectShippingTier,
  estimateShipping,
  computeCartEstimate,
} from "./shippingEstimator";
export type { ShippingTier, CartEstimate } from "./shippingEstimator";

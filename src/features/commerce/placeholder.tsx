import React from "react";
import { useParams } from "react-router-dom";

/**
 * Mount points for the commerce feature. Builder 3 implements cart,
 * checkout, and order confirmation here.
 */

/**
 * Shopping cart.
 */
export function CartPage(): React.ReactNode {
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">
        Cart
      </h1>
      <p className="text-ink-muted leading-relaxed max-w-2xl">
        The cart feature is not implemented yet. Mount point at{" "}
        <code className="text-ink">src/features/commerce</code>.
      </p>
    </section>
  );
}

/**
 * Checkout.
 */
export function CheckoutPage(): React.ReactNode {
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">
        Checkout
      </h1>
      <p className="text-ink-muted leading-relaxed max-w-2xl">
        The checkout feature is not implemented yet. Mount point at{" "}
        <code className="text-ink">src/features/commerce</code>.
      </p>
    </section>
  );
}

/**
 * Order confirmation by id.
 */
export function OrderPage(): React.ReactNode {
  const { id } = useParams<{ id: string }>();
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">
        Order {id}
      </h1>
      <p className="text-ink-muted leading-relaxed max-w-2xl">
        The order feature is not implemented yet. Mount point at{" "}
        <code className="text-ink">src/features/commerce</code>.
      </p>
    </section>
  );
}

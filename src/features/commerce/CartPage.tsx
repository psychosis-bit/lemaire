/* ------------------------------------------------------------------ */
/* Cart page                                                          */
/* ------------------------------------------------------------------ */
/* The archive visit reviewed: selected pieces on the left, a quiet   */
/* order summary on the right. Empty carts receive an editorial       */
/* invitation back into the exhibition.                               */
/* ------------------------------------------------------------------ */

import React, { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, buttonVariants } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { FREE_SHIPPING_THRESHOLD } from "./shippingEstimator";
import { useCart } from "./useCart";
import { CartLines } from "./CartLines";

export function CartPage(): React.ReactNode {
  const { state, removeItem, setQuantity, clear, getEstimate, isEmpty } =
    useCart();
  const navigate = useNavigate();
  const estimate = getEstimate();
  const rootRef = useRef<HTMLDivElement>(null);
  useEditorialReveal(rootRef);

  const handleCheckout = () => {
    if (isEmpty) return;
    navigate("/checkout");
  };

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - estimate.subtotal);

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_86%_6%,rgba(198,106,73,0.15),transparent_46%),radial-gradient(ellipse_at_4%_70%,rgba(185,154,107,0.08),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-24 hidden select-none lg:block"
      >
        <span className="writing-vertical font-display text-[9rem] leading-none tracking-[-0.04em] text-outline-ivory">
          SELECTION
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-24 pt-24 sm:px-8 sm:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20">
        {/* Header */}
        <header className="mb-12 border-b border-hairline pb-9 lg:mb-16">
          <p data-reveal="up" className="eyebrow mb-6">
            <span className="h-1 w-1 rounded-full bg-accent" />
            Your selection
            <span className="ml-1 text-ink-faint">
              ({state.itemCount} {state.itemCount === 1 ? "piece" : "pieces"})
            </span>
          </p>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <h1
              data-reveal="up"
              data-reveal-delay="0.05"
              className="font-display text-[clamp(3.4rem,9vw,8rem)] font-medium leading-[0.82] tracking-[-0.05em] text-ivory"
            >
              Cart<span className="text-accent">.</span>
            </h1>
            <p
              data-reveal="up"
              data-reveal-delay="0.1"
              className="max-w-sm text-sm leading-relaxed text-ink-muted sm:text-right"
            >
              Review your pieces before they are wrapped. Delivery and taxes are
              confirmed at checkout.
            </p>
          </div>
        </header>

        {isEmpty ? (
          <section
            data-reveal="up"
            className="flex flex-col items-start border border-hairline bg-ground-chalk/40 px-6 py-14 sm:px-10 lg:py-20"
          >
            <p className="eyebrow mb-5">The rail is clear</p>
            <p className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-[0.95] tracking-[-0.03em] text-ivory">
              Your cart is empty.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
              The archive is open. Begin with the gabardine coat or wander
              through every current piece.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/collections"
                className={buttonVariants({ size: "lg", className: "group" })}
              >
                Explore the collection
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <Link to="/about" className="link-underline">
                Inside the atelier
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Lines */}
            <section
              data-reveal="up"
              aria-label="Cart items"
              className="min-w-0 lg:col-span-8"
            >
              <CartLines
                items={state.items}
                onRemove={(item) => removeItem(item.productId, item.variantId)}
                onQuantityChange={(item, quantity) =>
                  setQuantity(item.productId, item.variantId, quantity)
                }
              />
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <Link to="/collections" className="link-underline">
                  <span aria-hidden="true">←</span>
                  Continue through the archive
                </Link>
                <button
                  type="button"
                  onClick={() => clear()}
                  className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-faint transition-colors hover:text-accent"
                >
                  Clear cart
                </button>
              </div>
            </section>

            {/* Summary */}
            <aside
              data-reveal="up"
              data-reveal-delay="0.08"
              aria-label="Order summary"
              className="lg:sticky lg:top-24 lg:col-span-4"
            >
              <div className="glass-panel p-6 sm:p-7">
                <p className="eyebrow mb-6">Order summary</p>

                {/* Free shipping meter */}
                <div className="mb-7 border-b border-hairline pb-6">
                  <div className="flex items-center justify-between gap-4 text-[9px] font-semibold uppercase tracking-[0.22em]">
                    <span className="text-ink-muted">Standard delivery</span>
                    <span
                      className={remaining === 0 ? "text-brass" : "text-ink-faint"}
                    >
                      {remaining === 0
                        ? "Complimentary"
                        : `${formatPrice(remaining, { currency: state.currency })} to free`}
                    </span>
                  </div>
                  <div className="mt-3 h-px w-full bg-hairline">
                    <div
                      className="h-px bg-accent transition-[width] duration-700 ease-out"
                      style={{
                        width: `${Math.min(100, (estimate.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <dl className="flex flex-col gap-3.5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd className="text-ink">
                      {formatPrice(estimate.subtotal, {
                        currency: state.currency,
                      })}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-muted">Shipping</dt>
                    <dd className="text-ink">
                      {estimate.shipping === 0
                        ? "Complimentary"
                        : formatPrice(estimate.shipping, {
                            currency: state.currency,
                          })}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-muted">Tax</dt>
                    <dd className="text-ink">
                      {formatPrice(estimate.tax, { currency: state.currency })}
                    </dd>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-hairline pt-5">
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                      Estimated total
                    </dt>
                    <dd className="font-display text-4xl leading-none text-ivory">
                      {formatPrice(estimate.total, {
                        currency: state.currency,
                      })}
                    </dd>
                  </div>
                </dl>

                <Button
                  size="lg"
                  onClick={handleCheckout}
                  className="group mt-7 w-full"
                >
                  Proceed to checkout
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Button>

                <p className="mb-0 mt-4 text-center text-[9px] uppercase tracking-[0.22em] text-ink-faint">
                  Secure checkout — Sandbox payment available
                </p>
              </div>

              <ul className="mt-6 flex flex-col gap-2.5 px-1 text-[11px] leading-relaxed text-ink-muted">
                <li className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brass"
                  />
                  Complimentary delivery on orders of{" "}
                  {formatPrice(FREE_SHIPPING_THRESHOLD, {
                    currency: state.currency,
                  })}{" "}
                  or more.
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brass"
                  />
                  Each piece arrives wrapped in atelier paper from Paris.
                </li>
              </ul>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

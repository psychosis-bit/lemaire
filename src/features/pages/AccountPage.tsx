/* ------------------------------------------------------------------ */
/* Account — client self-service                                      */
/* ------------------------------------------------------------------ */
/* A compact client desk: review the current selection, jump back     */
/* into cart or checkout, look up an order from its reference, find   */
/* answers in client services.                                         */
/* ------------------------------------------------------------------ */

import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Button, buttonVariants } from "@/components/ui/Button";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { formatPrice } from "@/lib/format";
import { productById } from "@/data/fixtures";
import {
  parseVariantName,
  primaryMedia,
} from "@/features/catalog/lib/catalog";
import { useCart } from "@/features/commerce/useCart";

const SERVICE_LINKS = [
  {
    index: "01",
    title: "Shipping & Returns",
    body: "Delivery tiers, dispatch steps and the 14-day return process.",
    to: "/shipping-returns",
  },
  {
    index: "02",
    title: "FAQ",
    body: "Answers on sizing, colour names, payment modes and care.",
    to: "/faq",
  },
  {
    index: "03",
    title: "Contact",
    body: "Write to client services — replies within two working days.",
    to: "/contact",
  },
];

export function AccountPage(): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { state, getEstimate, isEmpty } = useCart();
  const estimate = getEstimate();
  const [orderRef, setOrderRef] = useState("");
  useEditorialReveal(rootRef);

  const trimmedRef = orderRef.trim();

  const handleLookup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedRef) return;
    navigate(`/order/${encodeURIComponent(trimmedRef)}`);
  };

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-[radial-gradient(ellipse_at_82%_10%,rgba(198,106,73,0.15),transparent_46%),radial-gradient(ellipse_at_4%_82%,rgba(185,154,107,0.08),transparent_40%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-24 hidden select-none lg:block"
      >
        <span className="writing-vertical font-display text-[8rem] leading-none tracking-[-0.04em] text-outline-ivory">
          CLIENT
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pb-20 pt-24 sm:px-8 sm:pt-28 lg:px-14 lg:pb-28 lg:pt-32 xl:px-20">
        {/* Header */}
        <header className="border-b border-hairline pb-9 lg:pb-12">
          <p data-reveal="up" className="eyebrow mb-6">
            <span className="h-1 w-1 rounded-full bg-accent" />
            Client account — Self-service
          </p>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1
              data-reveal="up"
              data-reveal-delay="0.05"
              className="font-display text-[clamp(3.4rem,9vw,8rem)] font-medium leading-[0.82] tracking-[-0.05em] text-ivory"
            >
              Account<span className="italic text-accent">.</span>
            </h1>
            <p
              data-reveal="up"
              data-reveal-delay="0.1"
              className="max-w-sm text-sm leading-relaxed text-ink-muted lg:text-right"
            >
              No password needed — your cart lives on this device, and any
              order can be retrieved from its confirmation reference.
            </p>
          </div>
        </header>

        <div className="grid items-start gap-10 pt-12 lg:grid-cols-12 lg:gap-12 lg:pt-14">
          {/* Selection */}
          <section
            data-reveal="up"
            aria-labelledby="account-selection-heading"
            className="lg:col-span-7"
          >
            <div className="glass-panel p-6 sm:p-8">
              <div className="mb-6 flex items-end justify-between gap-4 border-b border-hairline pb-5">
                <div>
                  <p className="eyebrow mb-3">Your selection</p>
                  <h2
                    id="account-selection-heading"
                    className="font-display text-3xl leading-none tracking-[-0.02em] text-ivory sm:text-4xl"
                  >
                    In your cart
                  </h2>
                </div>
                <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.24em] text-brass">
                  {state.itemCount} {state.itemCount === 1 ? "piece" : "pieces"}
                </span>
              </div>

              {isEmpty ? (
                <div className="flex flex-col items-start py-2">
                  <p className="mb-1.5 font-display text-2xl leading-tight text-ivory">
                    Your cart is empty.
                  </p>
                  <p className="mb-7 max-w-md text-sm leading-relaxed text-ink-muted">
                    Pieces you select from the exhibition are remembered here
                    on this device while you browse.
                  </p>
                  <Link
                    to="/collections"
                    className={buttonVariants({
                      size: "lg",
                      className: "group",
                    })}
                  >
                    Explore collections
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="flex flex-col">
                    {state.items.map((item) => {
                      const product = productById(item.productId);
                      const imageUrl =
                        item.imageUrl ??
                        (product ? primaryMedia(product)?.url : undefined);
                      const { size, color } = parseVariantName(item.name);
                      return (
                        <li
                          key={`${item.productId}-${item.variantId ?? ""}`}
                          className="flex items-center gap-4 border-b border-hairline py-4 first:pt-0"
                        >
                          <div className="h-[72px] w-[58px] shrink-0 overflow-hidden bg-ground-fossil">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt=""
                                aria-hidden="true"
                                className="h-full w-full object-cover object-center"
                                loading="lazy"
                                decoding="async"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0 flex-1">
                            {product ? (
                              <p className="truncate font-display text-lg leading-tight text-ivory">
                                <Link
                                  to={`/product/${product.slug}`}
                                  className="transition-colors hover:text-brass"
                                >
                                  {product.title}
                                </Link>
                              </p>
                            ) : (
                              <p className="truncate font-display text-lg leading-tight text-ivory">
                                {item.name}
                              </p>
                            )}
                            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
                              {color ? `${size} · ${color}` : size} · ×
                              {item.quantity}
                            </p>
                          </div>
                          <span className="shrink-0 font-display text-lg text-brass">
                            {formatPrice(item.price * item.quantity, {
                              currency: item.currency,
                            })}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <dl className="mt-5 flex items-baseline justify-between gap-4">
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                      Estimated total
                    </dt>
                    <dd className="font-display text-3xl leading-none text-ivory">
                      {formatPrice(estimate.total, {
                        currency: state.currency,
                      })}
                    </dd>
                  </dl>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Button
                      size="lg"
                      onClick={() => navigate("/checkout")}
                      className="group"
                    >
                      Proceed to checkout
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </Button>
                    <Link
                      to="/cart"
                      className={buttonVariants({
                        variant: "outline",
                        size: "lg",
                      })}
                    >
                      Review cart
                    </Link>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Order lookup */}
          <section
            data-reveal="up"
            data-reveal-delay="0.08"
            aria-labelledby="account-order-heading"
            className="lg:col-span-5"
          >
            <div className="border border-hairline bg-ground-chalk/40 p-6 sm:p-8">
              <p className="eyebrow mb-3">
                <span className="h-1 w-1 rounded-full bg-accent" />
                Order archive
              </p>
              <h2
                id="account-order-heading"
                className="font-display text-3xl leading-none tracking-[-0.02em] text-ivory sm:text-4xl"
              >
                Find an order
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                Enter the order reference from the end of your confirmation
                page address to reopen the receipt.
              </p>

              <form onSubmit={handleLookup} className="mt-6 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label className="field-label" htmlFor="order-lookup">
                    Order reference
                  </label>
                  <input
                    id="order-lookup"
                    name="orderReference"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="e.g. the code after /order/"
                    value={orderRef}
                    onChange={(event) => setOrderRef(event.currentTarget.value)}
                    className="field-input placeholder:text-ink-faint/70"
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={!trimmedRef}
                  className="group w-full sm:w-auto"
                >
                  Look up order
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Button>
              </form>

              <p className="mb-0 mt-5 text-[11px] leading-relaxed text-ink-faint">
                Orders are stored only in the configured commerce service, so
                very old references may no longer be available. Need help?{" "}
                <Link
                  to="/contact"
                  className="text-ink-muted underline underline-offset-4 hover:text-ivory"
                >
                  Write to client services
                </Link>
                .
              </p>
            </div>
          </section>
        </div>

        {/* Client services */}
        <section
          aria-labelledby="account-services-heading"
          className="mt-16 border-t border-hairline pt-12 lg:mt-20"
        >
          <div data-reveal="up" className="mb-8">
            <p className="eyebrow mb-4">
              <span className="h-1 w-1 rounded-full bg-accent" />
              Client services
            </p>
            <h2
              id="account-services-heading"
              className="font-display text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-[0.94] tracking-[-0.03em] text-ivory"
            >
              Everything else, close at hand
            </h2>
          </div>

          <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-3">
            {SERVICE_LINKS.map((service) => (
              <Link
                key={service.to}
                to={service.to}
                data-reveal="up"
                className={cn(
                  "group flex flex-col bg-noir p-6 transition-colors duration-500 hover:bg-ground-chalk lg:p-8",
                )}
              >
                <span className="font-display text-4xl italic leading-none text-brass">
                  {service.index}
                </span>
                <h3 className="mt-5 flex items-center justify-between gap-3 font-display text-2xl leading-none tracking-[-0.015em] text-ivory">
                  {service.title}
                  <span
                    aria-hidden="true"
                    className="text-base text-ink-muted transition-transform duration-500 group-hover:translate-x-1 group-hover:text-brass"
                  >
                    →
                  </span>
                </h3>
                <p className="mb-0 mt-3.5 text-sm leading-relaxed text-ink-muted">
                  {service.body}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

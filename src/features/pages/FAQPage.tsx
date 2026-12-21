/* ------------------------------------------------------------------ */
/* FAQ — client guide                                                 */
/* ------------------------------------------------------------------ */
/* Questions grouped by theme and filterable in place, each answer     */
/* shown in a native <details> disclosure. A warm paper closing band   */
/* points to the contact page for anything unanswered.                 */
/* ------------------------------------------------------------------ */

import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/Button";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import {
  FLAT_SHIPPING_PRICE,
  FREE_SHIPPING_THRESHOLD,
} from "@/features/commerce/shippingEstimator";
import { formatPrice } from "@/lib/format";

const GROUPS = [
  {
    id: "orders",
    label: "Orders & delivery",
    index: "01",
    items: [
      {
        q: "When will my order be dispatched?",
        a: "Each order is checked and wrapped in the atelier before it leaves Paris. You will see a confirmation with your order number immediately after checkout, and delivery is by standard tracked service.",
      },
      {
        q: "Do you offer complimentary delivery?",
        a: `Yes. Standard delivery is a flat ${formatPrice(FLAT_SHIPPING_PRICE, { currency: "EUR" })}, and it becomes complimentary on orders of ${formatPrice(FREE_SHIPPING_THRESHOLD, { currency: "EUR" })} or more. The exact delivery line is shown in your cart and again at checkout.`,
      },
      {
        q: "How can I follow or find my order again?",
        a: "After placing an order you are taken to its confirmation page. Keep that page’s address or order reference — you can look up an order again from the Account page at any time.",
      },
    ],
  },
  {
    id: "pieces",
    label: "Pieces & fit",
    index: "02",
    items: [
      {
        q: "How do I choose the right size?",
        a: "Each product page lists the available sizes for the selected colour with live stock. Sizes that cannot be ordered appear struck through and disabled. If you are between two sizes, write to client services with the piece name and we will advise.",
      },
      {
        q: "What do Noir, Blanc, Chalk and Fossil mean?",
        a: "They are the house palette names used across the archive — deep black, warm white, stone chalk and a muted fossil grey-brown. A colour swatch appears beside each colour option and again when you select a size.",
      },
      {
        q: "What if my size is sold out?",
        a: "Sold-out combinations cannot be added to the cart. Contact client services with the piece and size you are waiting for and the atelier will let you know if it returns to the archive.",
      },
    ],
  },
  {
    id: "payment",
    label: "Payment & checkout",
    index: "03",
    items: [
      {
        q: "Which payment modes can I use?",
        a: "Checkout supports Sandbox / test mode at all times, so you can review the complete order flow without a charge. Live payment appears when a provider has been configured for the atelier.",
      },
      {
        q: "Which currency are prices shown in?",
        a: "All pieces in the current archive are priced in euros (EUR). Your subtotal, delivery and final order total are shown in the same currency before you place the order.",
      },
      {
        q: "Is stock checked before my order is confirmed?",
        a: "Yes. Checkout verifies availability for every selected piece and quantity before placing the order. If a piece is no longer available you will see a clear message and nothing is charged.",
      },
    ],
  },
  {
    id: "returns",
    label: "Returns & care",
    index: "04",
    items: [
      {
        q: "What is the return window?",
        a: "Returns are accepted within 14 days of delivery for unworn pieces with all tags and original wrapping intact. Write to client services first so the atelier can expect your parcel.",
      },
      {
        q: "How will I be refunded?",
        a: "Once your return reaches the atelier and is checked, the refund is issued to the original payment method. Sandbox orders are closed in the same way as live orders.",
      },
      {
        q: "How should I care for my piece?",
        a: "Always follow the composition and care information supplied with the piece. As a rule, wool and gabardine prefer airing and professional cleaning, while fine cashmere should be folded rather than hung.",
      },
    ],
  },
] as const;

export function FAQPage(): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeGroup, setActiveGroup] = useState<string>("all");
  useEditorialReveal(rootRef);

  const visibleGroups =
    activeGroup === "all"
      ? GROUPS
      : GROUPS.filter((group) => group.id === activeGroup);

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-hairline pb-14 pt-24 sm:pt-28 lg:pb-20 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_12%,rgba(198,106,73,0.16),transparent_46%),radial-gradient(ellipse_at_6%_80%,rgba(185,154,107,0.08),transparent_40%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <p data-reveal="up" className="eyebrow mb-7">
            <span className="h-1 w-1 rounded-full bg-accent" />
            Client guide — Everything in order
          </p>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h1
              data-reveal="up"
              data-reveal-delay="0.05"
              className="font-display text-[clamp(4rem,12vw,10rem)] font-medium leading-[0.8] tracking-[-0.055em] text-ivory"
            >
              FAQ<span className="italic text-accent">.</span>
            </h1>
            <p
              data-reveal="up"
              data-reveal-delay="0.1"
              className="max-w-md text-[15px] leading-relaxed text-ink-muted lg:pb-2 lg:text-right"
            >
              Delivery, sizing, payment and returns — the details of ordering
              from the archive, set out plainly.
            </p>
          </div>

          {/* Sits in the hero's lower padding so it clears the intro copy. */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mt-4 h-0 select-none"
          >
            <span className="absolute right-0 top-0 whitespace-nowrap font-display text-[17vw] leading-[0.7] tracking-[-0.05em] text-outline-ivory">
              FAQ
            </span>
          </div>
        </div>
      </header>

      {/* Questions */}
      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 lg:px-14 lg:py-20 xl:px-20">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Group rail */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <div data-reveal="up" className="mb-6">
              <p className="eyebrow mb-4">Browse by theme</p>
              <h2 className="font-display text-3xl leading-[0.98] tracking-[-0.02em] text-ivory">
                Find your answer
              </h2>
            </div>
            <div
              role="group"
              aria-label="FAQ categories"
              className="flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:border-t lg:border-hairline"
            >
              <button
                type="button"
                aria-pressed={activeGroup === "all"}
                onClick={() => setActiveGroup("all")}
                className={cn(
                  "rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 lg:flex lg:w-full lg:items-center lg:justify-between lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b lg:border-hairline lg:px-0 lg:py-4 lg:text-left",
                  activeGroup === "all"
                    ? "border-ivory bg-ivory text-noir lg:bg-transparent lg:text-ivory"
                    : "border-hairline text-ink-muted hover:border-ink-faint hover:text-ivory",
                )}
              >
                All questions
                <span
                  aria-hidden="true"
                  className={cn(
                    "hidden lg:inline",
                    activeGroup === "all" ? "text-brass" : "text-ink-faint",
                  )}
                >
                  →
                </span>
              </button>
              {GROUPS.map((group) => {
                const active = activeGroup === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveGroup(group.id)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 lg:w-full lg:justify-between lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b lg:border-hairline lg:px-0 lg:py-4 lg:text-left",
                      active
                        ? "border-ivory bg-ivory text-noir lg:bg-transparent lg:text-ivory"
                        : "border-hairline text-ink-muted hover:border-ink-faint hover:text-ivory",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-display text-sm italic text-brass lg:hidden">
                        {group.index}
                      </span>
                      {group.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "hidden lg:inline",
                        active ? "text-brass" : "text-ink-faint",
                      )}
                    >
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              data-reveal="up"
              className="mt-8 hidden border border-hairline bg-ground-chalk/40 p-5 lg:block"
            >
              <p className="eyebrow mb-2.5">Still wondering?</p>
              <p className="mb-4 text-sm leading-relaxed text-ink-muted">
                A person answers every note, usually within two working days.
              </p>
              <Link to="/contact" className="link-underline">
                Write to client services
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </aside>

          {/* Answers */}
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-col gap-12">
              {visibleGroups.map((group) => (
                <section
                  key={group.id}
                  aria-labelledby={`faq-${group.id}`}
                  data-reveal="up"
                >
                  <div className="mb-5 flex items-baseline gap-4 border-b border-hairline pb-4">
                    <span className="font-display text-2xl italic leading-none text-brass">
                      {group.index}
                    </span>
                    <h2
                      id={`faq-${group.id}`}
                      className="font-display text-2xl leading-none tracking-[-0.02em] text-ivory sm:text-3xl"
                    >
                      {group.label}
                    </h2>
                  </div>

                  <div className="flex flex-col">
                    {group.items.map((item) => (
                      <details
                        key={item.q}
                        className="group border-b border-hairline"
                      >
                        <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left font-display text-xl leading-[1.2] tracking-[-0.01em] text-ivory transition-colors duration-300 hover:text-brass marker:content-none sm:text-[1.4rem] [&::-webkit-details-marker]:hidden">
                          <span>{item.q}</span>
                          <span
                            aria-hidden="true"
                            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline text-base font-light leading-none text-ink-muted transition-all duration-300 group-open:rotate-45 group-open:border-accent group-open:text-accent"
                          >
                            +
                          </span>
                        </summary>
                        <p className="mb-0 max-w-2xl pb-6 pr-10 text-[15px] leading-relaxed text-ink-muted">
                          {item.a}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 lg:hidden">
              <Link
                to="/contact"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Ask client services
              </Link>
              <Link to="/shipping-returns" className="link-underline">
                Shipping &amp; returns
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Paper band */}
      <section
        aria-labelledby="faq-help-heading"
        className="theme-bone relative overflow-hidden bg-ground-paper px-5 py-18 text-ink-deep sm:px-8 lg:px-14 lg:py-24 xl:px-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 halftone-dark"
        />
        <div className="relative z-10 mx-auto flex max-w-[1320px] flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div data-reveal="up" className="max-w-2xl">
            <p className="eyebrow mb-4">
              <span className="h-1 w-1 rounded-full bg-accent" />
              Human, not automated
            </p>
            <h2
              id="faq-help-heading"
              className="font-display text-[clamp(2.4rem,5vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.04em] text-ink-deep"
            >
              Still have a question?
              <span className="block italic text-accent">
                Write to the atelier.
              </span>
            </h2>
          </div>
          <div
            data-reveal="up"
            data-reveal-delay="0.06"
            className="flex shrink-0 flex-wrap items-center gap-5"
          >
            <Link
              to="/contact"
              className={buttonVariants({ size: "lg", className: "group" })}
            >
              Contact us
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-500 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
            <Link to="/shipping-returns" className="link-underline">
              Delivery &amp; returns
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

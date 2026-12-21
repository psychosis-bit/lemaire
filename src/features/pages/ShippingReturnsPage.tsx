/* ------------------------------------------------------------------ */
/* Shipping & Returns                                                 */
/* ------------------------------------------------------------------ */
/* Clear client information staged as an editorial spread: delivery   */
/* tiers read straight from the shipping estimator constants, followed */
/* by the atelier's dispatch and returns choreography.                 */
/* ------------------------------------------------------------------ */

import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { EDITORIAL } from "@/lib/editorialMedia";
import {
  FLAT_SHIPPING_PRICE,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_TIERS,
} from "@/features/commerce/shippingEstimator";

const DISPATCH_STEPS = [
  {
    index: "01",
    title: "Wrapped in the atelier",
    body: "Each piece is inspected, folded in unbleached atelier paper and sealed before it leaves the studio.",
  },
  {
    index: "02",
    title: "Dispatched from Paris",
    body: "Orders leave Paris on standard tracked delivery. The delivery line is shown before you place your order.",
  },
  {
    index: "03",
    title: "Received and tried on",
    body: "Take your time at home. If a piece is not right, returns are straightforward within 14 days.",
  },
];

const RETURN_STEPS = [
  {
    index: "01",
    title: "Write within 14 days",
    body: "Send a note to client services with your order reference and the piece you would like to return. We will reply with the return instructions.",
  },
  {
    index: "02",
    title: "Pack it as it arrived",
    body: "Place the unworn piece back in its original wrapping with all tags attached, and include the order reference inside the parcel.",
  },
  {
    index: "03",
    title: "Refund to the original method",
    body: "Once the piece is checked at the atelier, the refund is issued to the payment method used for the order.",
  },
];

export function ShippingReturnsPage(): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  useEditorialReveal(rootRef);

  const tierRows = SHIPPING_TIERS.map((tier) => ({
    label: tier.label,
    condition: tier.free
      ? `Orders of ${formatPrice(FREE_SHIPPING_THRESHOLD, { currency: "EUR" })} or more`
      : `Orders below ${formatPrice(FREE_SHIPPING_THRESHOLD, { currency: "EUR" })}`,
    price: tier.free
      ? "Complimentary"
      : formatPrice(tier.price, { currency: "EUR" }),
  }));

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-hairline pb-14 pt-24 sm:pt-28 lg:pb-20 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_84%_10%,rgba(198,106,73,0.16),transparent_46%),radial-gradient(ellipse_at_4%_88%,rgba(185,154,107,0.09),transparent_40%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <p data-reveal="up" className="eyebrow mb-7">
            <span className="h-1 w-1 rounded-full bg-accent" />
            Client services — From Paris to your door
          </p>
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <h1
              data-reveal="up"
              data-reveal-delay="0.05"
              className="font-display text-[clamp(2.9rem,7.6vw,7rem)] font-medium leading-[0.86] tracking-[-0.05em] text-ivory lg:col-span-8"
            >
              Shipping
              <span className="italic text-brass"> &amp; </span>
              Returns
            </h1>
            <p
              data-reveal="up"
              data-reveal-delay="0.1"
              className="max-w-sm text-[15px] leading-relaxed text-ink-muted lg:col-span-4 lg:pb-2"
            >
              Every order is prepared by hand in Paris. Here is exactly how
              delivery is priced and how returns are handled.
            </p>
          </div>

          <div
            data-reveal="up"
            data-reveal-delay="0.14"
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-hairline pt-6 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint"
          >
            <span>
              Standard delivery{" "}
              <span className="text-ivory">
                {formatPrice(FLAT_SHIPPING_PRICE, { currency: "EUR" })}
              </span>
            </span>
            <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-accent/70" />
            <span>
              Free from{" "}
              <span className="text-brass">
                {formatPrice(FREE_SHIPPING_THRESHOLD, { currency: "EUR" })}
              </span>
            </span>
            <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-accent/70" />
            <span>14-day returns</span>
          </div>

          {/* Sits in the hero's lower padding so it clears the meta strip. */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mt-4 h-0 select-none"
          >
            <span className="absolute left-0 top-0 whitespace-nowrap font-display text-[15vw] leading-[0.7] tracking-[-0.05em] text-outline-ivory">
              DELIVERY
            </span>
          </div>
        </div>
      </header>

      {/* Delivery tiers */}
      <section
        aria-labelledby="shipping-tiers-heading"
        className="relative overflow-hidden py-16 lg:py-24"
      >
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Tiers + steps */}
            <div className="min-w-0 lg:col-span-7">
              <div data-reveal="up" className="mb-9">
                <p className="eyebrow mb-4">
                  <span className="h-1 w-1 rounded-full bg-accent" />
                  01 — Delivery
                </p>
                <h2
                  id="shipping-tiers-heading"
                  className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ivory"
                >
                  Two simple tiers
                </h2>
              </div>

              {/* Tier table */}
              <div
                data-reveal="up"
                className="overflow-hidden border border-hairline"
              >
                <div className="hidden grid-cols-[1.1fr_1.4fr_0.8fr] gap-4 border-b border-hairline bg-ground-chalk/60 px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint sm:grid">
                  <span>Service</span>
                  <span>When it applies</span>
                  <span className="text-right">Price</span>
                </div>
                {tierRows.map((row, index) => (
                  <div
                    key={row.label}
                    className={`flex flex-col gap-2 px-5 py-5 sm:grid sm:grid-cols-[1.1fr_1.4fr_0.8fr] sm:items-center sm:gap-4 ${
                      index > 0 ? "border-t border-hairline" : ""
                    }`}
                  >
                    <span className="flex items-center gap-3 font-display text-xl leading-none text-ivory">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent"
                      />
                      {row.label}
                    </span>
                    <span className="text-sm text-ink-muted">
                      {row.condition}
                    </span>
                    <span className="font-display text-xl text-brass sm:text-right">
                      {row.price}
                    </span>
                  </div>
                ))}
              </div>

              <p
                data-reveal="up"
                className="mt-4 text-xs leading-relaxed text-ink-faint"
              >
                Prices are shown in euros. Delivery is recalculated in your cart
                and confirmed again at checkout before you place the order. Tax
                is not added at checkout.
              </p>

              {/* Dispatch steps */}
              <div className="mt-14">
                <div data-reveal="up" className="mb-7">
                  <p className="eyebrow mb-4">From the atelier to you</p>
                  <h3 className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[0.96] tracking-[-0.03em] text-ivory">
                    How dispatch works
                  </h3>
                </div>
                <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-3">
                  {DISPATCH_STEPS.map((step) => (
                    <article
                      key={step.index}
                      data-reveal="up"
                      className="flex flex-col bg-noir p-6"
                    >
                      <span className="font-display text-4xl italic leading-none text-brass">
                        {step.index}
                      </span>
                      <h4 className="mt-4 font-display text-xl leading-tight tracking-[-0.015em] text-ivory">
                        {step.title}
                      </h4>
                      <p className="mb-0 mt-2.5 text-sm leading-relaxed text-ink-muted">
                        {step.body}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Editorial image */}
            <div className="relative hidden lg:col-span-5 lg:block">
              <div className="sticky top-24">
                <div
                  data-reveal="mask"
                  className="relative aspect-[4/5] w-full overflow-hidden bg-ground-fossil"
                >
                  <img
                    src={EDITORIAL.asymmetricCoat.url}
                    alt={
                      EDITORIAL.asymmetricCoat.alt ??
                      "LEMAIRE asymmetric coat editorial"
                    }
                    width={EDITORIAL.asymmetricCoat.width ?? 1200}
                    height={EDITORIAL.asymmetricCoat.height ?? 1600}
                    className="h-full w-full object-cover object-[50%_24%]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/5 to-noir/20"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 h-10 w-10 border-l border-t border-ivory/50"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/60">
                        Atelier note — N° 09
                      </p>
                      <p className="mt-1.5 font-display text-2xl leading-tight text-ivory">
                        Wrapped by hand, sent with care
                      </p>
                    </div>
                    <span className="font-display text-2xl italic leading-none text-brass">
                      Paris
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Returns — warm paper chapter */}
      <section
        aria-labelledby="returns-heading"
        className="theme-bone relative overflow-hidden bg-ground-paper px-5 py-20 text-ink-deep sm:px-8 lg:px-14 lg:py-28 xl:px-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 halftone-dark"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[3vw] right-0 select-none"
        >
          <span className="font-display text-[17vw] leading-[0.7] tracking-[-0.05em] text-outline-ink">
            RETURNS
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px]">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p data-reveal="up" className="eyebrow mb-5">
                <span className="h-1 w-1 rounded-full bg-accent" />
                02 — Returns
              </p>
              <h2
                id="returns-heading"
                data-reveal="up"
                data-reveal-delay="0.05"
                className="font-display text-[clamp(2.6rem,5vw,4.6rem)] font-medium leading-[0.92] tracking-[-0.04em] text-ink-deep"
              >
                Returns, calmly handled
                <span className="text-accent">.</span>
              </h2>
              <p
                data-reveal="up"
                data-reveal-delay="0.08"
                className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink"
              >
                If a piece is not right, you have 14 days from delivery to send
                it back. Unworn, with its tags and original wrapping, it will
                be welcomed back to the archive.
              </p>
              <div data-reveal="up" data-reveal-delay="0.1" className="mt-8">
                <Link
                  to="/contact"
                  className={buttonVariants({
                    size: "lg",
                    className: "group",
                  })}
                >
                  Start a return
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ol className="flex flex-col">
                {RETURN_STEPS.map((step) => (
                  <li
                    key={step.index}
                    data-reveal="up"
                    className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 border-t border-hairline py-6 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_11rem_1fr] sm:gap-x-8"
                  >
                    <span className="font-display text-3xl italic leading-none text-accent">
                      {step.index}
                    </span>
                    <h3 className="font-display text-xl leading-tight tracking-[-0.015em] text-ink-deep sm:text-2xl">
                      {step.title}
                    </h3>
                    <p className="col-span-2 mb-0 mt-2 text-sm leading-relaxed text-ink sm:col-span-1 sm:mt-0">
                      {step.body}
                    </p>
                  </li>
                ))}
              </ol>

              <div
                data-reveal="up"
                className="mt-6 border border-ink-deep/20 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6"
              >
                <p className="mb-0 text-sm leading-relaxed text-ink">
                  Questions about a return, a size exchange or the status of a
                  refund? Client services replies within two working days.
                </p>
                <Link
                  to="/contact"
                  className="link-underline mt-4 shrink-0 text-ink-deep sm:mt-0"
                >
                  Contact us
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing strip */}
      <section className="relative overflow-hidden">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-18 xl:px-20">
          <div data-reveal="up">
            <p className="eyebrow mb-3">Keep exploring</p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[0.95] tracking-[-0.03em] text-ivory">
              The archive is ready when you are.
            </h2>
          </div>
          <div data-reveal="up" data-reveal-delay="0.05" className="flex flex-wrap items-center gap-5">
            <Link
              to="/collections"
              className={buttonVariants({ size: "lg", className: "group" })}
            >
              Explore collections
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-500 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
            <Link to="/faq" className="link-underline">
              Read the FAQ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

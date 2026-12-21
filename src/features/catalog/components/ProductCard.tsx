/* ------------------------------------------------------------------ */
/* ProductCard                                                        */
/* ------------------------------------------------------------------ */
/* Editorial catalog card: tall image frame with alternate medium on   */
/* hover, index numeral, stock state, title, price and a quick-view    */
/* action. Links through to the product page.                          */
/* ------------------------------------------------------------------ */

import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { type Product } from "@/contracts/types";
import {
  defaultVariant,
  variantAvailability,
  variantPrice,
} from "../lib/catalog";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  index?: number;
  className?: string;
}

export function ProductCard({
  product,
  onQuickView,
  index,
  className,
}: ProductCardProps): React.ReactNode {
  const variant = defaultVariant(product);
  const availability = variant ? variantAvailability(variant) : "sold-out";
  const media = product.media[0];
  const secondary = product.media[1];
  const price = variant ? variantPrice(product, variant) : product.price;
  const soldOut = availability === "sold-out" || availability === "inactive";
  const number = index != null ? String(index + 1).padStart(2, "0") : null;

  const statusLabel =
    availability === "sold-out" || availability === "inactive"
      ? "Sold out"
      : availability === "low-stock"
        ? "Limited stock"
        : "In stock";

  return (
    <article
      data-grid-item
      className={cn("group relative flex flex-col", className)}
    >
      <div className="relative">
        <Link
          to={`/product/${product.slug}`}
          aria-label={`View ${product.title}`}
          className="relative block overflow-hidden bg-ground-fossil focus-visible:outline-offset-4"
        >
          <div className="aspect-[4/5] w-full overflow-hidden">
            <div className="relative h-full w-full transition-transform duration-[1500ms] ease-[var(--ease-cinematic)] group-hover:scale-[1.04]">
              {media && (
                <img
                  src={media.url}
                  alt={media.alt ?? product.title}
                  width={media.width ?? undefined}
                  height={media.height ?? undefined}
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                />
              )}
              {secondary && (
                <img
                  src={secondary.url}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                  loading="lazy"
                  decoding="async"
                />
              )}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-noir/70 via-transparent to-noir/30"
          />

          {/* Top chrome */}
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
            {number && (
              <span className="glass-panel-soft px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/85">
                N° {number}
              </span>
            )}
            {soldOut ? (
              <span className="border border-accent bg-accent px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-noir">
                Sold out
              </span>
            ) : availability === "low-stock" ? (
              <span className="glass-panel-soft border-accent/50 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-brass">
                Limited stock
              </span>
            ) : null}
          </div>

          {/* Bottom chrome */}
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/70">
              {product.category} — {product.collection}
            </span>
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ivory/35 bg-noir/35 text-sm text-ivory backdrop-blur-md transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-noir"
            >
              ↗
            </span>
          </div>
        </Link>

        {onQuickView ? (
          <button
            type="button"
            disabled={soldOut}
            onClick={(event) => {
              event.preventDefault();
              onQuickView(product);
            }}
            className={cn(
              "glass-panel absolute bottom-14 left-4 z-10 rounded-full px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-ivory transition-all duration-300",
              "hover:border-accent hover:bg-accent hover:text-noir focus-visible:outline-offset-4",
              "disabled:pointer-events-none disabled:opacity-40",
            )}
          >
            Quick view
          </button>
        ) : null}
      </div>

      <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4 pt-5">
        <div className="min-w-0">
          <h3 className="font-display text-[1.4rem] leading-[1.08] tracking-[-0.015em] text-ivory">
            <Link
              to={`/product/${product.slug}`}
              title={product.title}
              className="transition-colors duration-300 hover:text-brass"
            >
              {product.title}
            </Link>
          </h3>
          {product.subtitle && (
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              {product.subtitle}
            </p>
          )}
        </div>
        <p className="shrink-0 font-display text-lg leading-none text-brass">
          {formatPrice(price, { currency: product.currency })}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 pt-3 text-[9px] font-semibold uppercase tracking-[0.24em]">
        <span className={soldOut ? "text-accent" : "text-ink-muted"}>
          {statusLabel}
        </span>
        <Link
          to={`/product/${product.slug}`}
          className="group/link inline-flex items-center gap-2 text-ivory/70 transition-colors hover:text-ivory"
        >
          Discover
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-500 group-hover/link:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

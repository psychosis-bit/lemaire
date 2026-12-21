/* ------------------------------------------------------------------ */
/* Cart line items                                                    */
/* ------------------------------------------------------------------ */
/* Each selected piece rendered as a quiet archive slip: thumbnail,   */
/* product / variant identity, quantity stepper, line total, remove.  */
/* Works inside the dark cart page and the cart drawer.               */
/* ------------------------------------------------------------------ */

import React from "react";
import { Link } from "react-router-dom";
import { type CartItem } from "@/contracts/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { productById, productBySlug } from "@/data/fixtures";
import {
  parseVariantName,
  primaryMedia,
  variantPrice,
} from "@/features/catalog/lib/catalog";

interface CartLinesProps {
  items: CartItem[];
  onRemove: (item: CartItem) => void;
  onQuantityChange: (item: CartItem, quantity: number) => void;
}

function resolveProduct(item: CartItem) {
  return productById(item.productId);
}

function variantLabel(item: CartItem): string {
  const product = resolveProduct(item);
  if (product) {
    const variant =
      product.variants.find((entry) => entry.id === item.variantId) ??
      product.variants.find((entry) => entry.name === item.name);
    if (variant) {
      const { size, color } = parseVariantName(variant.name);
      return color ? `${size} · ${color}` : size;
    }
  }
  const { size, color } = parseVariantName(item.name);
  return color ? `${size} · ${color}` : size;
}

export function CartLines({
  items,
  onRemove,
  onQuantityChange,
}: CartLinesProps): React.ReactNode {
  return (
    <div className="flex flex-col">
      {items.map((item) => {
        const product = resolveProduct(item);
        const slug =
          product?.slug ??
          productBySlug(item.productId)?.slug ??
          undefined;
        const imageUrl =
          item.imageUrl ??
          (product ? primaryMedia(product)?.url : undefined);
        const variant = product?.variants.find(
          (entry) => entry.id === item.variantId,
        );
        const unitPrice =
          product && variant ? variantPrice(product, variant) : item.price;
        const key = `${item.productId}-${item.variantId ?? ""}`;
        const title = product?.title ?? item.name;

        return (
          <article
            key={key}
            className="grid grid-cols-[68px_minmax(0,1fr)] gap-4 border-b border-hairline py-5 first:pt-0 sm:grid-cols-[84px_minmax(0,1fr)_auto] sm:gap-6"
          >
            {/* Thumbnail */}
            {imageUrl ? (
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-ground-fossil">
                <img
                  src={imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-noir/40 via-transparent to-transparent"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="flex aspect-[4/5] w-full items-center justify-center border border-hairline bg-ground-chalk font-display text-xl italic text-ink-faint"
              >
                L
              </div>
            )}

            {/* Identity */}
            <div className="flex min-w-0 flex-col">
              <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                {product
                  ? `${product.category} — ${product.collection}`
                  : "Archive piece"}
              </p>
              <h3 className="mt-1.5 font-display text-[1.35rem] leading-[1.08] tracking-[-0.01em] text-ivory">
                {slug ? (
                  <Link
                    to={`/product/${slug}`}
                    className="transition-colors duration-300 hover:text-brass"
                  >
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </h3>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                {variantLabel(item)}
                {item.variantId && !product ? (
                  <span className="ml-2 text-ink-faint">
                    Ref. {item.variantId}
                  </span>
                ) : null}
              </p>

              {/* Stepper (mobile placement inside identity column) */}
              <div className="mt-4 flex flex-wrap items-center gap-3 sm:hidden">
                <QuantityStepper
                  item={item}
                  onQuantityChange={onQuantityChange}
                />
                <span className="ml-auto font-display text-lg leading-none text-brass">
                  {formatPrice(item.price * item.quantity, {
                    currency: item.currency,
                  })}
                </span>
                <RemoveButton item={item} onRemove={onRemove} />
              </div>

              <p className="mt-3 hidden text-[10px] uppercase tracking-[0.18em] text-ink-faint sm:block">
                {formatPrice(unitPrice, { currency: item.currency })} each
              </p>
            </div>

            {/* Controls + line total (desktop) */}
            <div className="hidden flex-col items-end justify-between gap-4 sm:flex">
              <div className="flex items-center gap-3">
                <QuantityStepper
                  item={item}
                  onQuantityChange={onQuantityChange}
                />
                <RemoveButton item={item} onRemove={onRemove} />
              </div>
              <div className="text-right">
                <p className="font-display text-xl leading-none text-ivory">
                  {formatPrice(item.price * item.quantity, {
                    currency: item.currency,
                  })}
                </p>
                <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-ink-faint">
                  × {item.quantity}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

interface QuantityStepperProps {
  item: CartItem;
  onQuantityChange: (item: CartItem, quantity: number) => void;
}

function QuantityStepper({
  item,
  onQuantityChange,
}: QuantityStepperProps): React.ReactNode {
  return (
    <div className="inline-flex h-10 items-center border border-hairline">
      <button
        type="button"
        onClick={() =>
          onQuantityChange(item, Math.max(1, item.quantity - 1))
        }
        disabled={item.quantity <= 1}
        aria-label={`Decrease ${item.name}`}
        className="flex h-full w-9 items-center justify-center text-base text-ink transition-colors hover:bg-ground-chalk hover:text-ivory disabled:pointer-events-none disabled:opacity-30"
      >
        <span aria-hidden="true">−</span>
      </button>
      <span
        className="flex h-full w-9 items-center justify-center border-x border-hairline font-mono text-xs text-ink-deep"
        aria-label={`Quantity: ${item.quantity}`}
      >
        {item.quantity}
      </span>
      <button
        type="button"
        onClick={() => onQuantityChange(item, item.quantity + 1)}
        aria-label={`Increase ${item.name}`}
        className="flex h-full w-9 items-center justify-center text-base text-ink transition-colors hover:bg-ground-chalk hover:text-ivory"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}

function RemoveButton({
  item,
  onRemove,
}: {
  item: CartItem;
  onRemove: (item: CartItem) => void;
}): React.ReactNode {
  return (
    <button
      type="button"
      onClick={() => onRemove(item)}
      aria-label={`Remove ${item.name}`}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-muted transition-colors duration-300",
        "hover:border-accent hover:bg-accent hover:text-noir",
      )}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        ×
      </span>
    </button>
  );
}

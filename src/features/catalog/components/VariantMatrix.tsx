/* ------------------------------------------------------------------ */
/* VariantMatrix                                                      */
/* ------------------------------------------------------------------ */
/* Colour and size selection with stock awareness per variant. Variant */
/* names follow the "SIZE / COLOR" convention (e.g. "38 / Noir").      */
/* Selecting a colour picks the first purchasable size in that colour  */
/* so a sold-out lead variant never blocks the choice.                 */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import {
  type Product,
  type ProductVariant,
} from "@/contracts/types";
import {
  parseVariantName,
  variantAvailability,
  variantPrice,
  variantPriceAdjustmentLabel,
} from "../lib/catalog";

interface VariantMatrixProps {
  product: Product;
  selectedVariant: ProductVariant | null;
  onSelect: (variant: ProductVariant | null) => void;
  disabled?: boolean;
}

interface ColorGroup {
  color: string;
  variants: ProductVariant[];
}

/** Physical swatch colors, independent of inverted semantic tokens. */
const SWATCH_STYLES: Record<string, string> = {
  Noir: "bg-[#0b0b0a] border-ivory/45",
  Blanc: "bg-[#f4f0e8] border-white",
  Chalk: "bg-[#c9c0b0] border-white/40",
  Camel: "bg-[#b08a5d] border-white/30",
  Fossil: "bg-[#6f685d] border-white/30",
};

function groupVariantsByColor(variants: ProductVariant[]): ColorGroup[] {
  const groups = new Map<string, ProductVariant[]>();
  for (const variant of variants) {
    const { color } = parseVariantName(variant.name);
    const key = color || variant.name;
    const bucket = groups.get(key) ?? [];
    bucket.push(variant);
    groups.set(key, bucket);
  }
  return Array.from(groups.entries()).map(([color, variants]) => ({
    color,
    variants,
  }));
}

function isPurchasable(variant: ProductVariant): boolean {
  const availability = variantAvailability(variant);
  return availability !== "sold-out" && availability !== "inactive";
}

export function VariantMatrix({
  product,
  selectedVariant,
  onSelect,
  disabled = false,
}: VariantMatrixProps): React.ReactNode {
  const variants = product.variants;
  if (variants.length === 0) return null;
  const groups = groupVariantsByColor(variants);

  const selectVariant = (variant: ProductVariant | null) => {
    if (disabled) return;
    if (!variant) return;
    if (!isPurchasable(variant)) return;
    onSelect(variant);
  };

  const selectColor = (group: ColorGroup) => {
    if (disabled) return;
    const next =
      group.variants.find((variant) => isPurchasable(variant)) ??
      group.variants[0];
    if (next) onSelect(next);
  };

  const selectedColor = selectedVariant
    ? parseVariantName(selectedVariant.name).color
    : "";

  return (
    <section className="flex flex-col gap-6" aria-label="Options">
      {/* Colour */}
      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h3 className="eyebrow">Colour</h3>
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
            {selectedColor || "Select"}
          </span>
        </div>
        <div role="radiogroup" aria-label="Color" className="flex flex-wrap gap-2.5">
          {groups.map((group) => {
            const active = Boolean(
              selectedVariant &&
                group.variants.some(
                  (variant) => variant.id === selectedVariant.id,
                ),
            );
            const swatch =
              SWATCH_STYLES[group.color] ??
              "bg-[linear-gradient(135deg,#e9e3d7,#5d5951)] border-ivory/30";
            return (
              <button
                key={group.color}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={group.color || group.variants[0].name}
                onClick={() => selectColor(group)}
                disabled={disabled}
                className={cn(
                  "group inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium tracking-[0.02em] transition-all duration-300",
                  active
                    ? "border-ivory bg-ivory text-noir"
                    : "border-hairline bg-transparent text-ink-muted hover:border-ink-faint hover:text-ink-deep",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-3.5 w-3.5 flex-shrink-0 rounded-full border",
                    swatch,
                  )}
                />
                {group.color}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h3 className="eyebrow">Size</h3>
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
            {selectedVariant
              ? parseVariantName(selectedVariant.name).size
              : "Select"}
          </span>
        </div>
        <div
          role="radiogroup"
          aria-label="Size"
          className="flex flex-wrap gap-2"
        >
          {groups.flatMap((group) =>
            group.variants.map((variant) => {
              const { size, color } = parseVariantName(variant.name);
              const active = selectedVariant?.id === variant.id;
              const availability = variantAvailability(variant);
              const unavailable =
                availability === "sold-out" || availability === "inactive";
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-disabled={unavailable || disabled ? true : undefined}
                  title={unavailable ? `${variant.name} — unavailable` : variant.name}
                  disabled={unavailable || disabled}
                  onClick={() => selectVariant(variant)}
                  className={cn(
                    "relative flex h-12 min-w-[3.25rem] flex-shrink-0 items-center justify-center gap-1 border px-3 text-xs font-medium tracking-[0.04em] transition-all duration-300",
                    active
                      ? "border-ivory bg-ivory text-noir"
                      : unavailable
                        ? "border-hairline-soft bg-transparent text-ink-faint line-through decoration-ink-faint/70"
                        : "border-hairline bg-transparent text-ink hover:border-ink-faint hover:text-ink-deep",
                  )}
                >
                  {size}
                  {color && color !== selectedColor && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "ml-1 h-2 w-2 rounded-full border",
                        SWATCH_STYLES[color] ?? "border-ivory/30",
                      )}
                    />
                  )}
                  {availability === "low-stock" && active && (
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-ground-paper px-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-brass">
                      Low stock
                    </span>
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>

      {/* Price for the selected variant */}
      {selectedVariant && (
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-hairline pt-5">
          <span className="font-display text-3xl leading-none text-ivory">
            {formatPrice(variantPrice(product, selectedVariant), {
              currency: product.currency,
            })}
          </span>
          {variantPriceAdjustmentLabel(product, selectedVariant) && (
            <span className="text-xs text-ink-muted">
              Adjustment {variantPriceAdjustmentLabel(product, selectedVariant)}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

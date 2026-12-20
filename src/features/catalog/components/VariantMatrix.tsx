/* ------------------------------------------------------------------ */
/* VariantMatrix                                                      */
/* ------------------------------------------------------------------ */
/* Color/size variant selection with stock status per variant. Variant */
/* names follow the "SIZE / COLOR" convention (e.g. "38 / Noir").    */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";
import {
  type Product,
  type ProductVariant,
} from "@/contracts/types";
import {
  parseVariantName,
  variantAvailability,
  variantPrice,
  variantPriceAdjustmentLabel,
  VARIANT_COLOR_SWATCHES,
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

function groupVariantsByColor(
  variants: ProductVariant[],
): ColorGroup[] {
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
    const availability = variantAvailability(variant);
    if (availability === "inactive" || availability === "sold-out") return;
    onSelect(variant);
  };

  return (
    <section className="flex flex-column gap-6">
      <div className="flex flex-wrap gap-3">
        <h3 className="visually-hidden">Color</h3>
        <div role="radiogroup" aria-label="Color">
          {groups.map((group) => {
            const active = Boolean(
              selectedVariant &&
                group.variants.some((v) => v.id === selectedVariant.id),
            );
            const swatchClass = VARIANT_COLOR_SWATCHES[group.color];
            return (
              <button
                key={group.color}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={group.color || group.variants[0].name}
                onClick={() => selectVariant(group.variants[0])}
                disabled={disabled}
                className={cn(
                  "relative flex items-center gap-2 border border-hairline px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-ink-deep text-ground-paper border-ink-deep shadow-sm"
                    : "bg-transparent text-ink-muted hover:text-ink-deep hover:bg-ground-chalk",
                )}
              >
                {swatchClass ? (
                  <span
                    className={cn(
                      "flex-shrink-0 w-4 h-4 rounded-none border border-ink-faint/60",
                      swatchClass,
                    )}
                  />
                ) : null}
                {group.color}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <h3 className="visually-hidden">Size</h3>
        <div role="radiogroup" aria-label="Size">
          {groups.flatMap((group) =>
            group.variants.map((variant) => {
              const { size } = parseVariantName(variant.name);
              const active =
                selectedVariant?.id === variant.id;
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
                  disabled={unavailable || disabled}
                  onClick={() => selectVariant(variant)}
                  className={cn(
                    "flex-shrink-0 w-10 h-10 flex items-center justify-center border rounded-none text-xs font-medium transition-colors",
                    active
                      ? "bg-ink-deep text-ground-paper border-ink-deep shadow-sm"
                      : unavailable
                        ? "border-hairline bg-ground-fossil text-ink-faint"
                        : "border-hairline bg-transparent text-ink hover:bg-ground-chalk",
                  )}
                >
                  {size}
                  {availability === "low-stock" && active ? (
                    <span className="ml-1 text-[10px]">low stock</span>
                  ) : null}
                </button>
              );
            }),
          )}
        </div>
      </div>

      {selectedVariant && (
        <div className="flex items-baseline gap-2">
          <span className="text-ink font-medium">
            {new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: product.currency,
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }).format(variantPrice(product, selectedVariant))}
          </span>
          {variantPriceAdjustmentLabel(product, selectedVariant) && (
            <span className="text-ink-muted text-xs">
              {variantPriceAdjustmentLabel(product, selectedVariant)}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

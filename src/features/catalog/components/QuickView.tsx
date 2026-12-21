/* ------------------------------------------------------------------ */
/* QuickView                                                          */
/* ------------------------------------------------------------------ */
/* Quick view modal opened from a catalog card: image gallery, variant */
/* matrix and add-to-cart without leaving the listing.                 */
/* ------------------------------------------------------------------ */

import React from "react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { type Product, type ProductVariant } from "@/contracts/types";
import { GalleryZoom } from "./GalleryZoom";
import { VariantMatrix } from "./VariantMatrix";
import { AddToCartForm } from "./AddToCartForm";
import { defaultVariant } from "../lib/catalog";

interface QuickViewProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
}

export function QuickView({
  open,
  onClose,
  product,
}: QuickViewProps): React.ReactNode {
  const [selectedVariant, setSelectedVariant] = React.useState<ProductVariant | null>(null);
  const defaultVar = product ? defaultVariant(product) : null;

  React.useEffect(() => {
    setSelectedVariant(defaultVar ?? null);
  }, [product?.id, defaultVar]);

  // The listing renders QuickView closed with no product selected. Bail out
  // before touching product fields so the catalog never crashes on mount.
  if (!open || !product) return null;

  return (
    <Modal open={open} onClose={onClose} title={product.title}>
      <div className="flex flex-column gap-6 lg:flex-row lg:gap-8">
        <div className="flex-1">
          <GalleryZoom media={product.media} />
        </div>
        <div className="flex-1 flex flex-column gap-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
              {product.category}
            </Badge>
            <span className="text-ink-muted text-xs">· {product.collection}</span>
          </div>
          <h2 className="text-ink-deep font-display text-3xl leading-tight">
            {product.title}
          </h2>
          {product.subtitle && (
            <p className="text-ink-muted text-sm leading-relaxed">
              {product.subtitle}
            </p>
          )}
          <VariantMatrix
            product={product}
            selectedVariant={selectedVariant}
            onSelect={setSelectedVariant}
          />
          <p className="text-ink text-sm leading-relaxed">
            {product.description}
          </p>
          <AddToCartForm product={product} variant={selectedVariant} />
        </div>
      </div>
    </Modal>
  );
}

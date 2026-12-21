/* ------------------------------------------------------------------ */
/* QuickView                                                          */
/* ------------------------------------------------------------------ */
/* Quick view modal opened from a catalog card: compact image gallery, */
/* variant matrix and add-to-cart without leaving the listing.         */
/* ------------------------------------------------------------------ */

import React from "react";
import { Link } from "react-router-dom";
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
  const [selectedVariant, setSelectedVariant] =
    React.useState<ProductVariant | null>(null);

  React.useEffect(() => {
    if (!product) {
      setSelectedVariant(null);
      return;
    }
    setSelectedVariant(defaultVariant(product) ?? null);
  }, [product]);

  // The listing renders QuickView closed with no product selected. Bail out
  // before touching product fields so the catalog never crashes on mount.
  if (!open || !product) return null;

  return (
    <Modal open={open} onClose={onClose} title={product.title}>
      <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
        <div className="min-w-0">
          <GalleryZoom key={product.id} media={product.media} compact />
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{product.category}</Badge>
            <Badge variant="subtle">{product.collection}</Badge>
            {product.subtitle && (
              <span className="ml-auto font-display text-lg italic text-ink-muted">
                {product.subtitle}
              </span>
            )}
          </div>

          <p className="text-sm leading-relaxed text-ink-muted">
            {product.description}
          </p>

          <VariantMatrix
            product={product}
            selectedVariant={selectedVariant}
            onSelect={setSelectedVariant}
          />

          <AddToCartForm product={product} variant={selectedVariant} />

          <Link
            to={`/product/${product.slug}`}
            onClick={onClose}
            className="link-underline mt-1 self-start"
          >
            View full details
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </Modal>
  );
}

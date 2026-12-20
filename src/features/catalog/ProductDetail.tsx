/* ------------------------------------------------------------------ */
/* ProductDetail                                                      */
/* ------------------------------------------------------------------ */
/* Product detail page: multi-angle gallery with zoom, variant        */
/* matrix, stock status, garment specs, quantity control and          */
/* add-to-cart via Builder 4's cart store.                            */
/* ------------------------------------------------------------------ */

import React from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { type ProductVariant } from "@/contracts/types";
import { products } from "@/data/fixtures";
import { useProduct } from "./hooks/useCatalog";
import { GalleryZoom } from "./components/GalleryZoom";
import { VariantMatrix } from "./components/VariantMatrix";
import { AddToCartForm } from "./components/AddToCartForm";
import { ProductCard } from "./components/ProductCard";
import {
  defaultVariant,
  variantAvailability,
} from "./lib/catalog";

interface ProductDetailProps {
  slug: string;
}

export function ProductDetail({ slug }: ProductDetailProps): React.ReactNode {
  const navigate = useNavigate();
  const { product, loading } = useProduct(slug);
  const [selectedVariant, setSelectedVariant] = React.useState<
    ProductVariant | null
  >(null);

  // Reset the variant selection when the product changes.
  React.useEffect(() => {
    if (!product) return;
    setSelectedVariant(defaultVariant(product) ?? null);
  }, [product]);

  if (!slug) {
    return <NotFound navigate={navigate} />;
  }

  if (loading) {
    return (
      <section className="p-6 sm:p-12">
        <p className="text-ink-muted">Loading product…</p>
      </section>
    );
  }

  if (!product) {
    return <NotFound navigate={navigate} />;
  }

  const resolvedVariant = selectedVariant ?? defaultVariant(product);
  const variant = resolvedVariant ?? null;
  const availability = variant ? variantAvailability(variant) : "sold-out";
  const related = products
    .filter(
      (item) => item.category === product.category && item.id !== product.id,
    )
    .slice(0, 4);

  return (
    <section className="flex flex-column gap-8 py-6 sm:py-12" id="content">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <GalleryZoom
            media={product.media}
            variantMediaIds={variant?.mediaIds ?? undefined}
          />
        </div>
        <div className="flex-1 flex flex-column gap-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
              {product.category}
            </Badge>
            <span className="text-ink-muted text-xs">· {product.collection}</span>
          </div>
          <h1 className="text-ink-deep font-display text-5xl leading-tight">
            {product.title}
          </h1>
          {product.subtitle && (
            <p className="text-ink-muted text-lg leading-relaxed">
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
          <p className={cn("text-sm font-medium", {
            "text-accent": availability === "sold-out",
          })}>
            {availability === "inactive"
              ? "Unavailable"
              : availability === "sold-out"
                ? "Sold out"
                : availability === "low-stock"
                  ? "Low stock — order soon"
                  : "In stock"}
          </p>
          <AddToCartForm product={product} variant={variant} />
          <details className="border border-hairline bg-ground-chalk">
            <summary className="px-4 py-3 text-ink font-medium cursor-pointer list-none">
              Garment specs
            </summary>
            <div className="divide-y divide-hairline">
              {product.specs.map((spec, index) => (
                <div key={index} className="px-4 py-3 grid grid-cols-2 gap-4 text-sm">
                  <dt className="text-ink-muted">{spec.name}</dt>
                  <dd className="text-ink">{spec.value}</dd>
                </div>
              ))}
              {product.specs.length === 0 && (
                <p className="px-4 py-4 text-ink-muted">
                  Specifications pending.
                </p>
              )}
            </div>
          </details>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-hairline pt-8">
          <h2 className="text-3xl font-display mb-6">Related</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

interface NotFoundProps {
  navigate: (to: string) => void;
}

function NotFound({ navigate }: NotFoundProps): React.ReactNode {
  return (
    <section className="p-6 sm:p-12 text-center">
      <h2 className="text-5xl font-display mb-2">Product not found</h2>
      <p className="text-ink-muted mb-6">
        We couldn’t find a product with that reference.
      </p>
      <Button
        variant="outline"
        onClick={() => {
          navigate("/collections");
        }}
      >
        Browse collections
      </Button>
    </section>
  );
}

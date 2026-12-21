/* ------------------------------------------------------------------ */
/* ProductGrid                                                        */
/* ------------------------------------------------------------------ */
/* Renders products in the editorial grid or the compact index        */
/* layout, with a soft cross-fade when the filtered result changes.   */
/* ------------------------------------------------------------------ */

import React from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { type Product } from "@/contracts/types";
import {
  createLemaireContext,
  revertLemaireContext,
} from "@/lib/gsapSetup";
import { AspectImage } from "./AspectImage";
import { ProductCard } from "./ProductCard";

export type ProductGridLayout = "grid" | "index";

interface ProductGridProps {
  items: Product[];
  layout: ProductGridLayout;
  onQuickView?: (product: Product) => void;
}

export function ProductGrid({
  items,
  layout,
  onQuickView,
}: ProductGridProps): React.ReactNode {
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Cross-fade the gallery when the filtered result changes, honoring
  // prefers-reduced-motion.
  React.useEffect(() => {
    const ctx = createLemaireContext(containerRef.current ?? undefined, () => {
      const element = containerRef.current;
      if (!element) return;
      gsap.fromTo(element, { opacity: 0 }, { opacity: 1, duration: 0.35, immediateRender: false });
    });
    return () => revertLemaireContext(ctx);
  }, [items.length]);

  if (items.length === 0) return null;

  if (layout === "index") {
    return (
      <div ref={containerRef} className="flex flex-column gap-8">
        {items.map((product) => (
          <IndexRow key={product.id} product={product} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
    >
      {items.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
}

interface IndexRowProps {
  product: Product;
}

function IndexRow({ product }: IndexRowProps): React.ReactNode {
  const media = product.media[0];

  return (
    <Link
      to={`/product/${product.slug}`}
      className="flex sm:flex-row gap-8 items-center border border-hairline bg-ground-paper p-4 sm:p-6 group hover:border-ink-faint transition-colors"
    >
      <div className="flex-shrink-0 sm:w-[260px]">
        <AspectImage
          src={media?.url ?? ""}
          alt={media?.alt ?? null}
          width={media?.width ?? undefined}
          height={media?.height ?? undefined}
          className="w-full"
          pendingLabel="Reference media pending"
        />
      </div>
      <div className="flex flex-column gap-2 flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-wider text-ink-muted border-b border-hairline pb-1">
            {product.category}
          </span>
        </div>
        <h3 className="text-ink-deep font-display text-lg leading-tight group-hover:underline">
          {product.title}
        </h3>
        {product.subtitle && (
          <p className="text-ink-muted text-sm">{product.subtitle}</p>
        )}
        <p className="text-ink font-medium">
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: product.currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(product.price)}
        </p>
      </div>
    </Link>
  );
}

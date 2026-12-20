/* ------------------------------------------------------------------ */
/* ProductCard                                                        */
/* ------------------------------------------------------------------ */
/* Editorial catalog card: aspect-ratio locked image, title, price    */
/* and availability. Links to the product detail page; a hover action */
/* opens the quick view.                                              */
/* ------------------------------------------------------------------ */

import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { type Product } from "@/contracts/types";
import { AspectImage } from "./AspectImage";
import {
  defaultVariant,
  variantAvailability,
  variantPrice,
} from "../lib/catalog";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({
  product,
  onQuickView,
}: ProductCardProps): React.ReactNode {
  const variant = defaultVariant(product);
  const availability = variant ? variantAvailability(variant) : "sold-out";
  const media = product.media[0];
  const price = variant ? variantPrice(product, variant) : product.price;

  return (
    <article
      className={cn(
        "group flex flex-column border border-hairline bg-ground-paper",
        "hover:border-ink-faint transition-colors",
      )}
    >
      <Link
        to={`/product/${product.slug}`}
        className="block relative overflow-hidden"
      >
        <AspectImage
          src={media?.url ?? ""}
          alt={media?.alt ?? null}
          width={media?.width ?? undefined}
          height={media?.height ?? undefined}
          className="w-full"
          pendingLabel="Reference media pending"
        />
        {availability === "sold-out" && (
          <span className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-ground-paper bg-accent border border-accent">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-column gap-2 p-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
            {product.category}
          </Badge>
          {availability === "low-stock" && (
            <Badge variant="accent" className="text-[10px] uppercase tracking-wider">
              Limited stock
            </Badge>
          )}
        </div>
        <Link
          to={`/product/${product.slug}`}
          className="text-ink-deep font-display text-base leading-tight group-hover:underline"
          title={product.title}
        >
          {product.title}
        </Link>
        {product.subtitle && (
          <p className="text-ink-muted text-sm leading-relaxed">
            {product.subtitle}
          </p>
        )}
        <p className="text-ink font-medium">
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: product.currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(price)}
        </p>
      </div>

      <div className="flex items-end justify-between gap-3 p-4 border-t border-hairline bg-ground-chalk">
        {onQuickView ? (
          <Button
            variant="outline"
            size="sm"
            disabled={availability === "sold-out"}
            onClick={(event) => {
              event.preventDefault();
              onQuickView(product);
            }}
          >
            Quick view
          </Button>
        ) : null}
        {availability === "sold-out" ? (
          <span className="text-ink-faint text-sm font-medium">Sold out</span>
        ) : null}
      </div>
    </article>
  );
}

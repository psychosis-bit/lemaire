/* ------------------------------------------------------------------ */
/* ProductGrid                                                        */
/* ------------------------------------------------------------------ */
/* Renders products in the asymmetric editorial grid or the compact   */
/* index layout, with a soft staggered entrance when the filtered     */
/* result or layout changes.                                          */
/* ------------------------------------------------------------------ */

import React from "react";
import { Link } from "react-router-dom";
import { type Product } from "@/contracts/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  createLemaireContext,
  gsap,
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
  const signature = `${layout}:${items.map((item) => item.id).join(",")}`;

  // Staggered reveal when the filtered result or layout changes,
  // honoring prefers-reduced-motion through createLemaireContext.
  React.useEffect(() => {
    if (items.length === 0) return undefined;
    const ctx = createLemaireContext(containerRef.current ?? undefined, () => {
      const element = containerRef.current;
      if (!element) return;
      const targets = Array.from(
        element.querySelectorAll<HTMLElement>("[data-grid-item]"),
      );
      gsap.fromTo(
        targets,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "opacity,transform",
        },
      );
    });
    return () => revertLemaireContext(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  if (items.length === 0) return null;

  if (layout === "index") {
    return (
      <div ref={containerRef} className="flex flex-col">
        {items.map((product, index) => (
          <IndexRow key={product.id} product={product} index={index} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-16"
    >
      {items.map((product, index) => {
        const offset =
          index % 3 === 1
            ? "sm:mt-10 lg:mt-16"
            : index % 3 === 2
              ? "lg:mt-8"
              : "";
        return (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            onQuickView={onQuickView}
            className={offset}
          />
        );
      })}
    </div>
  );
}

interface IndexRowProps {
  product: Product;
  index: number;
}

function IndexRow({ product, index }: IndexRowProps): React.ReactNode {
  const media = product.media[0];
  const secondary = product.media[1];
  const number = String(index + 1).padStart(2, "0");

  return (
    <Link
      to={`/product/${product.slug}`}
      data-grid-item
      className="group relative grid grid-cols-12 items-center gap-4 border-b border-hairline py-5 transition-colors duration-300 hover:bg-ground-chalk/60 sm:gap-6 sm:py-6"
    >
      <span className="col-span-2 font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors group-hover:text-brass sm:col-span-1">
        {number}
      </span>

      <div className="col-span-3 sm:col-span-2">
        <div className="relative w-16 overflow-hidden bg-ground-fossil sm:w-24">
          <AspectImage
            src={media?.url ?? ""}
            alt={media?.alt ?? null}
            width={media?.width ?? undefined}
            height={media?.height ?? undefined}
            className="w-full border-0"
            pendingLabel="Reference media pending"
          />
          {secondary && (
            <img
              src={secondary.url}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              loading="lazy"
              decoding="async"
            />
          )}
        </div>
      </div>

      <div className="col-span-5 min-w-0 sm:col-span-6">
        <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
          {product.category} · {product.collection}
        </p>
        <h3 className="mt-1.5 font-display text-xl leading-[1.08] tracking-[-0.01em] text-ivory transition-colors duration-300 group-hover:text-brass sm:text-2xl">
          {product.title}
        </h3>
        {product.subtitle && (
          <p className="mt-1 text-sm text-ink-muted">{product.subtitle}</p>
        )}
      </div>

      <div className="col-span-2 flex items-center justify-end gap-4 sm:col-span-3 sm:gap-6">
        <span className="font-display text-base text-ivory sm:text-xl">
          {formatPrice(product.price, { currency: product.currency })}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-sm text-ink-muted transition-all duration-500 sm:flex",
            "group-hover:border-accent group-hover:bg-accent group-hover:text-noir",
          )}
        >
          ↗
        </span>
      </div>
    </Link>
  );
}

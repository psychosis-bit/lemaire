/* ------------------------------------------------------------------ */
/* CollectionsView                                                    */
/* ------------------------------------------------------------------ */
/* Catalog index and category pages staged as an editorial exhibition: */
/* an opening spread, a sticky filter rail and the product grid /      */
/* index. Search, multi-facet filtering, sorting, layout toggle and    */
/* quick view behave exactly as before.                                */
/* ------------------------------------------------------------------ */

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { uiEvents, collectionViewed } from "@/contracts/events";
import { type ProductFilters } from "@/contracts/types";
import { useProducts } from "./hooks/useCatalog";
import { SearchView } from "./components/SearchView";
import { Filters } from "./components/Filters";
import { SortBar } from "./components/SortBar";
import { IndexToggle, type ProductLayout } from "./components/IndexToggle";
import { ProductGrid } from "./components/ProductGrid";
import { QuickView } from "./components/QuickView";
import { products } from "@/data/fixtures";
import {
  distinctCategories,
  distinctCollections,
} from "./lib/catalog";
import { type Product } from "@/contracts/types";
import {
  createLemaireContext,
  gsap,
  revertLemaireContext,
} from "@/lib/gsapSetup";
import { EDITORIAL } from "@/lib/editorialMedia";
import { useParallaxLayers } from "@/features/home/hooks/useParallaxLayers";

interface CollectionsViewProps {
  initialCategory?: string;
}

export function CollectionsView({
  initialCategory,
}: CollectionsViewProps = {}): React.ReactNode {
  const { category: routeCategory } = useParams<{ category: string }>();
  const rawCategory = initialCategory ?? routeCategory ?? undefined;
  // Match the route segment to the fixture category casing so
  // /collections/outerwear and /collections/Outerwear behave the same.
  const category = rawCategory
    ? (distinctCategories(products).find(
        (item) => item.toLowerCase() === rawCategory.toLowerCase(),
      ) ?? rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1))
    : undefined;

  const [categoryFilter, setCategoryFilter] = useState<string | undefined>(
    category,
  );
  const [collectionFilter, setCollectionFilter] = useState<string | undefined>(
    undefined,
  );
  const [query, setQuery] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<string>("featured");
  const [layout, setLayout] = useState<ProductLayout>("grid");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  useParallaxLayers(headerRef, { verticalRatio: 0.6 });

  const categories = distinctCategories(products);
  const collections = distinctCollections(products);

  const activeFilters: ProductFilters = React.useMemo(
    () => ({
      ...(categoryFilter ? { category: categoryFilter } : {}),
      ...(collectionFilter ? { collection: collectionFilter } : {}),
      ...(query ? { query } : {}),
      ...(inStockOnly ? { inStock: true } : {}),
      limit: 60,
    }),
    [categoryFilter, collectionFilter, query, inStockOnly],
  );

  const { items, total, loading, error, refetch } = useProducts({
    filters: activeFilters,
    sort,
  });

  const handleFiltersChange = (next: {
    category?: string;
    collection?: string;
    inStock?: boolean;
  }) => {
    setCategoryFilter(next.category);
    setCollectionFilter(next.collection);
    setInStockOnly(next.inStock ? true : false);
  };

  const handleReset = () => {
    setCategoryFilter(category);
    setCollectionFilter(undefined);
    setQuery("");
    setInStockOnly(false);
  };

  // Keep the category filter in sync with the route (e.g. /collections/:category).
  React.useEffect(() => {
    setCategoryFilter(category);
  }, [category]);

  React.useEffect(() => {
    uiEvents.publish(collectionViewed(category ?? "all"));
  }, [category]);

  const heading = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : "Collections";
  const intro =
    category || collectionFilter || query || inStockOnly
      ? undefined
      : "Explore the current edit, filtered by category, collection and availability.";

  // Opening spread reveal whenever the route category (and heading) changes.
  useEffect(() => {
    if (!headerRef.current) return undefined;
    const ctx = createLemaireContext(headerRef.current, () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-catalog-line]", {
        yPercent: 112,
        duration: 1.1,
        ease: "power4.out",
      })
        .from(
          "[data-catalog-reveal]",
          { y: 24, autoAlpha: 0, duration: 0.85, stagger: 0.07 },
          0.18,
        )
        .from(
          "[data-catalog-frame]",
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 1.2,
            stagger: 0.14,
            ease: "power3.inOut",
          },
          0.1,
        );
    });
    return () => {
      revertLemaireContext(ctx);
    };
  }, [heading]);

  const activeFilterLabels = [
    categoryFilter ? `Category: ${categoryFilter}` : null,
    collectionFilter ? `Collection: ${collectionFilter}` : null,
    query ? `Search: “${query}”` : null,
    inStockOnly ? "In stock" : null,
  ].filter((label): label is string => label !== null);

  return (
    <div className="relative w-full overflow-x-clip bg-noir text-ink-deep">
      {/* Opening spread */}
      <header
        ref={headerRef}
        className="relative overflow-hidden border-b border-hairline"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_84%_8%,rgba(198,106,73,0.2),transparent_44%),radial-gradient(ellipse_at_4%_96%,rgba(185,154,107,0.1),transparent_40%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-12 pt-24 sm:px-8 sm:pb-14 sm:pt-28 lg:px-14 lg:pb-16 lg:pt-32 xl:px-20">
          <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <p data-catalog-reveal className="eyebrow mb-6">
                <span className="h-1 w-1 rounded-full bg-accent" />
                The Archive — Index
                <span className="ml-1 text-ink-faint">
                  ({String(products.length).padStart(2, "0")} pieces)
                </span>
              </p>

              <h1 className="font-display text-[clamp(3rem,8vw,7.4rem)] font-medium leading-[0.86] tracking-[-0.05em] text-ivory">
                <span className="block overflow-hidden pb-[0.05em]">
                  <span data-catalog-line className="block">
                    {heading}
                  </span>
                </span>
              </h1>

              {intro && (
                <p
                  data-catalog-reveal
                  className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-muted"
                >
                  {intro}
                </p>
              )}

              <div
                data-catalog-reveal
                className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint"
              >
                <span>{categories.length} Categories</span>
                <span className="h-1 w-1 rotate-45 bg-accent/70" />
                <span>{collections.length} Collections</span>
                <span className="h-1 w-1 rotate-45 bg-accent/70" />
                <span className="text-brass">Paris — After hours</span>
              </div>
            </div>

            {/* Editorial diptych (wide screens) */}
            <div
              aria-hidden="true"
              className="relative hidden h-[320px] lg:col-span-5 lg:block xl:h-[360px]"
            >
              <div
                data-depth="14"
                data-catalog-frame
                className="absolute right-0 top-0 h-[86%] w-[64%] overflow-hidden bg-ground-fossil"
              >
                <img
                  src={EDITORIAL.camelJacket.url}
                  alt=""
                  className="h-full w-full object-cover object-[50%_28%]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir/75 via-transparent to-noir/15" />
                <span className="absolute bottom-4 left-4 text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/75">
                  Fig. A — Tailoring
                </span>
              </div>
              <div
                data-depth="-18"
                data-catalog-frame
                className="absolute bottom-0 left-0 h-[62%] w-[38%] overflow-hidden border-[5px] border-noir bg-ground-fossil shadow-2xl"
              >
                <img
                  src={EDITORIAL.pleatedTop.url}
                  alt=""
                  className="h-full w-full object-cover object-[50%_26%]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir/70 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/75">
                  N° 05
                </span>
              </div>
            </div>
          </div>

          {/* Sits in the hero's lower padding so it clears the meta row. */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mt-4 h-0 select-none"
          >
            <span className="absolute left-0 top-0 whitespace-nowrap font-display text-[15vw] leading-[0.7] tracking-[-0.05em] text-outline-ivory opacity-70">
              ARCHIVE
            </span>
          </div>
        </div>
      </header>

      {/* Exhibition floor */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 py-12 sm:px-8 sm:py-14 lg:flex-row lg:gap-14 lg:px-14 lg:py-16 xl:px-20">
        <aside className="lg:w-[236px] lg:flex-shrink-0 xl:w-[252px]">
          <div className="flex flex-col gap-7 lg:sticky lg:top-24">
            <div>
              <p className="eyebrow mb-3">Search</p>
              <SearchView query={query} onChange={setQuery} />
            </div>

            <Filters
              value={{
                category: categoryFilter,
                collection: collectionFilter,
                inStock: inStockOnly ? true : undefined,
              }}
              onChange={handleFiltersChange}
              categories={categories}
              collections={collections}
            />

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 self-start text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-muted transition-colors hover:text-ink-deep"
            >
              <span aria-hidden="true">↺</span>
              Reset filters
            </button>

            {/* Edition note */}
            <div className="hidden overflow-hidden border border-hairline lg:block">
              <div className="relative aspect-[4/3] w-full bg-ground-fossil">
                <img
                  src={EDITORIAL.asymmetricCoat.url}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover object-[50%_22%]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir/90 via-noir/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-brass">
                    Archive &amp; Atelier
                  </p>
                  <p className="mt-1.5 font-display text-lg leading-tight text-ivory">
                    Staged after hours
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="mb-9 flex flex-col gap-5 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow mb-1.5">In the room</p>
              <p className="font-display text-2xl leading-none text-ivory">
                {loading
                  ? "Cataloguing…"
                  : `${total} ${total === 1 ? "piece" : "pieces"}`}
              </p>
              {activeFilterLabels.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeFilterLabels.map((label) => (
                    <span
                      key={label}
                      className="border border-hairline px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-muted"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <SortBar sort={sort} onChange={setSort} />
              <IndexToggle layout={layout} onChange={setLayout} />
            </div>
          </div>

          {error && !loading && (
            <div className="mb-6 border border-accent bg-accent-faint p-4 text-sm text-accent">
              {error.message}
              <button
                type="button"
                onClick={refetch}
                className="ml-3 inline text-xs font-medium uppercase tracking-[0.16em] underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div
              aria-live="polite"
              className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            >
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex flex-col gap-4">
                  <div className="aspect-[4/5] w-full animate-pulse bg-ground-chalk" />
                  <div className="h-3 w-1/3 animate-pulse bg-ground-chalk" />
                  <div className="h-5 w-2/3 animate-pulse bg-ground-chalk" />
                </div>
              ))}
              <span className="visually-hidden">Loading gallery…</span>
            </div>
          ) : items.length === 0 ? (
            <section className="flex flex-col items-center justify-center border border-hairline px-6 py-24 text-center">
              <p className="eyebrow mb-4">Nothing on view</p>
              <h2 className="font-display text-4xl leading-none text-ivory sm:text-5xl">
                No products found
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
                Try adjusting your filters or browse the full collection.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="link-underline mt-7"
              >
                Reset filters
                <span aria-hidden="true">↺</span>
              </button>
            </section>
          ) : (
            <ProductGrid
              items={items}
              layout={layout}
              onQuickView={setQuickViewProduct}
            />
          )}
        </div>
      </div>

      <QuickView
        open={quickViewProduct !== null}
        onClose={() => setQuickViewProduct(null)}
        product={quickViewProduct}
      />
    </div>
  );
}

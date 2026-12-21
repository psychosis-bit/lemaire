/* ------------------------------------------------------------------ */
/* Search — full archive search and browse                            */
/* ------------------------------------------------------------------ */
/* Reuses the catalog search view, filters, sort bar, layout toggle,   */
/* editorial product grid and quick view. Results update live as you   */
/* type and can be narrowed by category, collection and availability.  */
/* ------------------------------------------------------------------ */

import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { products } from "@/data/fixtures";
import { type Product, type ProductFilters } from "@/contracts/types";
import { useProducts } from "@/features/catalog/hooks/useCatalog";
import {
  distinctCategories,
  distinctCollections,
} from "@/features/catalog/lib/catalog";
import { SearchView } from "@/features/catalog/components/SearchView";
import { Filters } from "@/features/catalog/components/Filters";
import { SortBar } from "@/features/catalog/components/SortBar";
import {
  IndexToggle,
  type ProductLayout,
} from "@/features/catalog/components/IndexToggle";
import { ProductGrid } from "@/features/catalog/components/ProductGrid";
import { QuickView } from "@/features/catalog/components/QuickView";
import { buttonVariants } from "@/components/ui/Button";

const SUGGESTIONS = [
  "Coat",
  "Cashmere",
  "Poplin",
  "Trousers",
  "Outerwear",
  "Archive",
];

export function SearchPage(): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  useEditorialReveal(rootRef);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [collection, setCollection] = useState<string | undefined>(undefined);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState("featured");
  const [layout, setLayout] = useState<ProductLayout>("grid");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const categories = distinctCategories(products);
  const collections = distinctCollections(products);

  const activeFilters: ProductFilters = useMemo(
    () => ({
      ...(query ? { query } : {}),
      ...(category ? { category } : {}),
      ...(collection ? { collection } : {}),
      ...(inStock ? { inStock: true } : {}),
      limit: 60,
    }),
    [query, category, collection, inStock],
  );

  const { items, total, loading } = useProducts({
    filters: activeFilters,
    sort,
  });

  const hasRefinements =
    Boolean(query) || Boolean(category) || Boolean(collection) || inStock;

  const resetAll = () => {
    setQuery("");
    setCategory(undefined);
    setCollection(undefined);
    setInStock(false);
  };

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[680px] bg-[radial-gradient(ellipse_at_82%_10%,rgba(198,106,73,0.16),transparent_46%),radial-gradient(ellipse_at_4%_80%,rgba(185,154,107,0.08),transparent_40%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-24 hidden select-none lg:block"
      >
        <span className="writing-vertical font-display text-[8rem] leading-none tracking-[-0.04em] text-outline-ivory">
          SEARCH
        </span>
      </div>

      {/* Header + search console */}
      <header className="relative overflow-hidden border-b border-hairline pb-12 pt-24 sm:pt-28 lg:pb-16 lg:pt-32">
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p data-reveal="up" className="eyebrow mb-6">
                <span className="h-1 w-1 rounded-full bg-accent" />
                The Archive — Look something up
              </p>
              <h1
                data-reveal="up"
                data-reveal-delay="0.05"
                className="font-display text-[clamp(3.8rem,10vw,8.8rem)] font-medium leading-[0.8] tracking-[-0.055em] text-ivory"
              >
                Search<span className="italic text-accent">.</span>
              </h1>
              <p
                data-reveal="up"
                data-reveal-delay="0.1"
                className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-muted"
              >
                Look through every piece in the current archive by name,
                category, collection or material — then refine the room.
              </p>
            </div>

            {/* Search console */}
            <div
              data-reveal="up"
              data-reveal-delay="0.14"
              className="lg:col-span-6"
            >
              <div className="glass-panel p-5 sm:p-6">
                <p className="eyebrow mb-4">
                  <span className="h-1 w-1 rounded-full bg-brass" />
                  Search the archive
                </p>
                <div className="[&_input]:h-14 [&_input]:pl-9 [&_input]:text-base [&_input]:font-display [&_input]:italic sm:[&_input]:text-xl [&_input]:placeholder:not-italic [&_input]:placeholder:font-body [&_input]:placeholder:text-sm">
                  <SearchView
                    query={query}
                    onChange={setQuery}
                    placeholder="Coat, cashmere, Archive…"
                  />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-faint">
                    Try
                  </span>
                  {SUGGESTIONS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
                        query.toLowerCase() === term.toLowerCase()
                          ? "border-brass bg-brass/15 text-brass"
                          : "border-hairline text-ink-muted hover:border-ink-faint hover:text-ivory",
                      )}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Results floor */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 py-12 sm:px-8 sm:py-14 lg:flex-row lg:gap-14 lg:px-14 lg:py-16 xl:px-20">
        {/* Refinements */}
        <aside className="lg:w-[236px] lg:flex-shrink-0 xl:w-[252px]">
          <div className="flex flex-col gap-7 lg:sticky lg:top-24">
            <Filters
              value={{
                category,
                collection,
                inStock: inStock ? true : undefined,
              }}
              onChange={(next) => {
                setCategory(next.category);
                setCollection(next.collection);
                setInStock(Boolean(next.inStock));
              }}
              categories={categories}
              collections={collections}
            />
            {hasRefinements && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-2 self-start text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-muted transition-colors hover:text-ivory"
              >
                <span aria-hidden="true">↺</span>
                Clear search &amp; filters
              </button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          <div className="mb-9 flex flex-col gap-5 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow mb-1.5">
                {query ? `Results for “${query}”` : "The full archive"}
              </p>
              <p className="font-display text-2xl leading-none text-ivory">
                {loading
                  ? "Searching…"
                  : `${total} ${total === 1 ? "piece" : "pieces"} on view`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <SortBar sort={sort} onChange={setSort} />
              <IndexToggle layout={layout} onChange={setLayout} />
            </div>
          </div>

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
              <span className="visually-hidden">Loading results…</span>
            </div>
          ) : items.length === 0 ? (
            <section
              data-reveal="fade"
              className="flex flex-col items-center justify-center border border-hairline px-6 py-24 text-center"
            >
              <p className="eyebrow mb-4">Nothing on view</p>
              <h2 className="font-display text-4xl leading-none text-ivory sm:text-5xl">
                No products found
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
                {query
                  ? `Nothing in the current archive matches “${query}”. Try a broader term or browse the full collection.`
                  : "Try adjusting your filters or browse the full collection."}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={resetAll}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Clear search
                  <span aria-hidden="true">↺</span>
                </button>
                <Link to="/collections" className="link-underline">
                  All collections
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </section>
          ) : (
            <ProductGrid
              items={items}
              layout={layout}
              onQuickView={setQuickViewProduct}
            />
          )}

          {/* Footer prompt */}
          {!loading && items.length > 0 && (
            <div className="mt-14 flex flex-col gap-5 border-t border-hairline pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="mb-0 font-display text-2xl leading-tight text-ivory">
                Prefer to wander the rooms?
              </p>
              <Link
                to="/collections"
                className="link-underline self-start sm:self-auto"
              >
                Open the full exhibition
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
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

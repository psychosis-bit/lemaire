/* ------------------------------------------------------------------ */
/* CollectionsView                                                    */
/* ------------------------------------------------------------------ */
/* Catalog index and category page: search, multi-facet filtering,    */
/* sorting, grid/index layout toggle and the product grid.            */
/* ------------------------------------------------------------------ */

import React, { useState } from "react";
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

interface CollectionsViewProps {
  initialCategory?: string;
}

export function CollectionsView({
  initialCategory,
}: CollectionsViewProps = {}): React.ReactNode {
  const { category: routeCategory } = useParams<{ category: string }>();
  const category = initialCategory ?? routeCategory ?? undefined;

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

  return (
    <section className="flex flex-column gap-8 py-6 sm:py-12">
      <header className="flex flex-column lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <h1 className="text-5xl font-display mb-2">{heading}</h1>
          {intro && (
            <p className="text-ink-muted leading-relaxed max-w-2xl">
              {intro}
            </p>
          )}
        </div>
        <div className="flex flex-column sm:flex-row gap-3">
          <SortBar sort={sort} onChange={setSort} />
          <IndexToggle layout={layout} onChange={setLayout} />
        </div>
      </header>

      <div className="flex flex-column lg:flex-row gap-8 border-b border-hairline pb-6">
        <aside className="flex-shrink-0 lg:w-[260px]">
          <SearchView query={query} onChange={setQuery} />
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
            className="mt-4 text-xs font-medium text-ink-muted hover:text-ink-deep underline-offset-4 hover:underline"
          >
            Reset filters
          </button>
        </aside>

        <div className="flex-1">
          {error && !loading && (
            <div className="mb-6 rounded-none border border-accent bg-accent-faint p-4 text-accent text-sm">
              {error.message}
              <button
                type="button"
                onClick={refetch}
                className="ml-3 inline text-xs font-medium underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          )}
          {loading ? (
            <p className="text-ink-muted">Loading gallery…</p>
          ) : items.length === 0 ? (
            <section className="flex flex-column items-center justify-center py-24 text-center">
              <h2 className="text-5xl font-display mb-2">No products found</h2>
              <p className="text-ink-muted mb-6">
                Try adjusting your filters or browse the full collection.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="text-ink-deep font-medium underline underline-offset-4 hover:text-accent"
              >
                Reset filters
              </button>
            </section>
          ) : (
            <>
              <p className="mb-6 text-ink-muted text-sm">
                {total} {total === 1 ? "product" : "products"}
              </p>
              <ProductGrid
                items={items}
                layout={layout}
                onQuickView={setQuickViewProduct}
              />
            </>
          )}
        </div>
      </div>

      <QuickView
        open={quickViewProduct !== null}
        onClose={() => setQuickViewProduct(null)}
        product={quickViewProduct!}
      />
    </section>
  );
}

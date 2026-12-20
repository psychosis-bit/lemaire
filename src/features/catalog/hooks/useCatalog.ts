/* ------------------------------------------------------------------ */
/* Catalog data hooks                                                 */
/* ------------------------------------------------------------------ */
/* Client data fetching for products. The LEMAIRE API (Builder 4      */
/* server routes) is the source of truth; when it is unavailable the   */
/* hooks fall back to the local fixtures so the storefront stays      */
/* demonstrative without a running server. Cart state is owned by     */
/* Builder 4's cart store and is only consumed here, never duplicated. */
/* ------------------------------------------------------------------ */

import { useCallback, useState, useEffect } from "react";
import { api } from "@/contracts/api";
import { type Product, type ProductFilters, type ProductVariant } from "@/contracts/types";
import { products, productBySlug } from "@/data/fixtures";
import { catalogPage, DEFAULT_CATALOG_SORT } from "../lib/catalog";

/* ------------------------------------------------------------------ */
/* useProducts                                                        */
/* ------------------------------------------------------------------ */

export interface UseProductsReturn {
  items: Product[];
  total: number;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useProducts(options: {
  filters?: ProductFilters;
  sort?: string;
}): UseProductsReturn {
  const filters = options.filters ?? {};
  const sort = options.sort ?? DEFAULT_CATALOG_SORT;
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    let fetched: Product[] = [];
    try {
      const page = await api.getProducts(filters);
      fetched = page.items;
    } catch (err) {
      // API unavailable (e.g. dev without the server): fall back to
      // local fixtures filtered with the same contract logic.
      fetched = catalogPage(products, filters, sort).items;
      setError(
        err instanceof Error
          ? err
          : new Error("Unable to load the catalog at the moment."),
      );
    }
    const result = catalogPage(fetched, filters, sort);
    setItems(result.items);
    setTotal(result.total);
    setLoading(false);
  }, [filters, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, total, loading, error, refetch: load };
}

/* ------------------------------------------------------------------ */
/* useProduct                                                         */
/* ------------------------------------------------------------------ */

export interface UseProductReturn {
  product: Product | null;
  variants: ProductVariant[];
  loading: boolean;
  error: Error | null;
  refetch: (slug: string) => Promise<void>;
}

export function useProduct(slug: string): UseProductReturn {
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async (targetSlug: string): Promise<void> => {
    setLoading(true);
    setError(null);
    let fetchedProduct: Product | null = null;
    try {
      fetchedProduct = await api.getProduct(targetSlug);
      setProduct(fetchedProduct);
      try {
        const fetchedVariants = await api.getVariants(fetchedProduct.id);
        setVariants(fetchedVariants);
      } catch {
        // Variants endpoint unavailable: use the variants embedded in the product.
        setVariants(fetchedProduct.variants);
      }
    } catch (err) {
      // Fall back to local fixtures when the API is unavailable.
      const fixture = productBySlug(targetSlug);
      setProduct(fixture ?? null);
      setVariants(fixture?.variants ?? []);
      setError(
        err instanceof Error
          ? err
          : new Error("Unable to load this product at the moment."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!slug) {
      setProduct(null);
      setVariants([]);
      setLoading(false);
      setError(null);
      return;
    }
    void load(slug);
  }, [slug, load]);

  return { product, variants, loading, error, refetch: load };
}

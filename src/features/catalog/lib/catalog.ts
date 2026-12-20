/* ------------------------------------------------------------------ */
/* Catalog logic                                                      */
/* ------------------------------------------------------------------ */
/* Pure filtering, sorting and variant helpers for the LEMAIRE        */
/* catalog. Everything here is framework-free so it can be unit-      */
/* tested without a DOM or network.                                   */
/* ------------------------------------------------------------------ */

import { formatPrice } from "../../../lib/format";
import {
  type Product,
  type ProductMedia,
  type ProductVariant,
  type ProductFilters,
} from "../../../contracts/types";
import { checkVariantStock } from "../../../data/stock";

/* ------------------------------------------------------------------ */
/* Sort options                                                       */
/* ------------------------------------------------------------------ */

export interface CatalogSortOption {
  value: string;
  label: string;
}

export const CATALOG_SORT_OPTIONS: readonly CatalogSortOption[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price low → high" },
  { value: "price-desc", label: "Price high → low" },
  { value: "name-az", label: "Name A → Z" },
  { value: "name-za", label: "Name Z → A" },
  { value: "newest", label: "Newest first" },
];

export const DEFAULT_CATALOG_SORT = "featured";

export function catalogSortLabel(value: string): string {
  const option = CATALOG_SORT_OPTIONS.find((item) => item.value === value);
  return option ? option.label : value;
}

/* ------------------------------------------------------------------ */
/* Facet discovery                                                    */
/* ------------------------------------------------------------------ */

export function distinctCategories(products: readonly Product[]): string[] {
  const seen = new Set<string>();
  for (const product of products) {
    if (product.category) seen.add(product.category);
  }
  return Array.from(seen);
}

export function distinctCollections(products: readonly Product[]): string[] {
  const seen = new Set<string>();
  for (const product of products) {
    if (product.collection) seen.add(product.collection);
  }
  return Array.from(seen);
}

/* ------------------------------------------------------------------ */
/* Filtering                                                          */
/* ------------------------------------------------------------------ */

export function filterProducts(
  products: readonly Product[],
  filters: ProductFilters = {},
): Product[] {
  let items = [...products];

  if (filters.category) {
    items = items.filter((product) => product.category === filters.category);
  }
  if (filters.collection) {
    items = items.filter(
      (product) => product.collection === filters.collection,
    );
  }
  if (filters.featured !== undefined) {
    items = items.filter((product) => product.featured === filters.featured);
  }
  if (filters.inStock !== undefined) {
    items = items.filter((product) => product.inStock === filters.inStock);
  }
  if (filters.query) {
    const query = filters.query.toLowerCase().trim();
    if (query) {
      items = items.filter(
        (product) =>
          product.title.toLowerCase().includes(query) ||
          product.subtitle?.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.collection.toLowerCase().includes(query),
      );
    }
  }

  return items;
}

/* ------------------------------------------------------------------ */
/* Sorting                                                            */
/* ------------------------------------------------------------------ */

export function sortProducts(
  items: readonly Product[],
  sort: string = DEFAULT_CATALOG_SORT,
): Product[] {
  const result = [...items];

  result.sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.price - b.price || a.title.localeCompare(b.title);
      case "price-desc":
        return b.price - a.price || a.title.localeCompare(b.title);
      case "name-az":
        return a.title.localeCompare(b.title);
      case "name-za":
        return b.title.localeCompare(a.title);
      case "newest": {
        const aTime = new Date(a.updatedAt).getTime();
        const bTime = new Date(b.updatedAt).getTime();
        return bTime - aTime || a.title.localeCompare(b.title);
      }
      case "featured":
      default: {
        if (a.featured === b.featured) {
          const aTime = new Date(a.createdAt).getTime();
          const bTime = new Date(b.createdAt).getTime();
          return bTime - aTime || a.title.localeCompare(b.title);
        }
        return a.featured ? -1 : 1;
      }
    }
  });

  return result;
}

/* ------------------------------------------------------------------ */
/* Paged result                                                       */
/* ------------------------------------------------------------------ */

export interface CatalogResult {
  items: Product[];
  total: number;
  appliedFilters: ProductFilters;
  appliedSort: string;
}

export function catalogPage(
  products: readonly Product[],
  filters: ProductFilters,
  sort: string = DEFAULT_CATALOG_SORT,
): CatalogResult {
  const filtered = filterProducts(products, filters);
  const total = filtered.length;
  const offset = Math.max(0, filters.offset ?? 0);
  const limit =
    filters.limit != null && filters.limit >= 0 ? filters.limit : total;
  const sorted = sortProducts(filtered, sort);
  const items = sorted.slice(offset, offset + limit);

  return { items, total, appliedFilters: filters, appliedSort: sort };
}

/* ------------------------------------------------------------------ */
/* Variants                                                           */
/* ------------------------------------------------------------------ */

/** Find a variant by id, returning undefined when it does not exist. */
export function findVariant(
  product: Product,
  variantId: string,
): ProductVariant | undefined {
  return product.variants.find((variant) => variant.id === variantId);
}

/**
 * Default variant for a product: the first active, in-stock variant,
 * falling back to the first active variant, then the first variant.
 * Never invents a variant when none exist.
 */
export function defaultVariant(product: Product): ProductVariant | undefined {
  return (
    product.variants.find((variant) => variant.active && variant.stock > 0) ??
    product.variants.find((variant) => variant.active) ??
    product.variants[0]
  );
}

/** Effective unit price of a variant (base price + adjustment). */
export function variantPrice(
  product: Product,
  variant: ProductVariant,
): number {
  return Math.max(0, product.price + (variant.priceAdjustment ?? 0));
}

/** Price adjustment display string, or null when there is none. */
export function variantPriceAdjustmentLabel(
  product: Product,
  variant: ProductVariant,
): string | null {
  const adjustment = variant.priceAdjustment ?? 0;
  if (!adjustment) return null;
  const sign = adjustment > 0 ? "+" : "-";
  return `${sign}${formatPrice(Math.abs(adjustment), {
    currency: product.currency,
  })}`;
}

/** Availability band for a variant. */
export type VariantAvailability =
  | "in-stock"
  | "low-stock"
  | "sold-out"
  | "inactive";

export function variantAvailability(variant: ProductVariant): VariantAvailability {
  if (!variant.active) return "inactive";
  if (variant.stock <= 0) return "sold-out";
  if (variant.stock <= 3) return "low-stock";
  return "in-stock";
}

/** Pre-flight stock check for adding a variant to the cart. */
export function checkVariantAddability(
  variant: ProductVariant,
  quantity: number,
): ReturnType<typeof checkVariantStock> {
  return checkVariantStock(variant, quantity);
}

/**
 * Split a variant name such as "38 / Noir" into { size, color }.
 * Falls back to the raw name when it cannot be split.
 */
export function parseVariantName(name: string): {
  size: string;
  color: string;
} {
  const parts = name.split(" / ").map((part) => part.trim());
  if (parts.length >= 2) {
    const color = parts.pop()!;
    return { size: parts.join(" / "), color };
  }
  return { size: name, color: "" };
}

/** Editorial colors recognized in variant names, mapped to swatch classes. */
export const VARIANT_COLOR_SWATCHES: Record<string, string> = {
  Noir: "bg-ink-deep border-ink-deep",
  Blanc: "bg-ground-paper border-hairline",
  Chalk: "bg-ground-fossil border-hairline",
};

/* ------------------------------------------------------------------ */
/* Media                                                              */
/* ------------------------------------------------------------------ */

/** Primary media for a product, falling back to the first media item. */
export function primaryMedia(product: Product): ProductMedia | undefined {
  return product.media.find((item) => item.role === "primary") ?? product.media[0];
}

/** Media items linked to a variant, falling back to product media. */
export function variantMedia(
  product: Product,
  variant: ProductVariant,
): ProductMedia[] {
  if (!variant.mediaIds || variant.mediaIds.length === 0) {
    return product.media;
  }
  const linked = variant.mediaIds
    .map((id) => product.media.find((item) => item.id === id))
    .filter((item): item is ProductMedia => item !== undefined);
  return linked.length > 0 ? linked : product.media;
}

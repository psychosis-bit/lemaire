/* ------------------------------------------------------------------ */
/* Catalog feature public surface                                     */
/* ------------------------------------------------------------------ */

import React from "react";
import { useParams } from "react-router-dom";
import { CollectionsView } from "./CollectionsView";
import { ProductDetail } from "./ProductDetail";

export { CollectionsView };
export { SearchView } from "./components/SearchView";
export { ProductGrid } from "./components/ProductGrid";
export { IndexToggle } from "./components/IndexToggle";
export { Filters } from "./components/Filters";
export { SortBar } from "./components/SortBar";
export { QuickView } from "./components/QuickView";
export { ProductDetail };
export { GalleryZoom } from "./components/GalleryZoom";
export { VariantMatrix } from "./components/VariantMatrix";
export type { ProductGridLayout } from "./components/ProductGrid";
export type { ProductLayout } from "./components/IndexToggle";

/* ------------------------------------------------------------------ */
/* Route mount points                                                 */
/* ------------------------------------------------------------------ */
/* CatalogList   → /collections                                       */
/* CatalogCategory → /collections/:category                           */
/* ProductPage   → /product/:slug                                     */
/* ------------------------------------------------------------------ */

export function CatalogList(): React.ReactNode {
  return <CollectionsView />;
}

export function CatalogCategory(): React.ReactNode {
  // The category comes from the route param; CollectionsView syncs to it.
  return <CollectionsView />;
}

export function ProductPage(): React.ReactNode {
  const { slug } = useParams<{ slug: string }>();
  return <ProductDetail slug={slug ?? ""} />;
}

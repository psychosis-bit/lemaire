import React from "react";
import { useParams } from "react-router-dom";

/**
 * Mount points for the catalog feature. Builder 2 implements product
 * listings and detail pages here.
 */

/**
 * Collections index — list of collections / products.
 */
export function CatalogList(): React.ReactNode {
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">
        Collections
      </h1>
      <p className="text-ink-muted leading-relaxed max-w-2xl">
        The catalog list feature is not implemented yet. Mount point at{" "}
        <code className="text-ink">src/features/catalog</code>.
      </p>
    </section>
  );
}

/**
 * Collections category — products within a category ({@link useParams}).
 */
export function CatalogCategory(): React.ReactNode {
  const { category } = useParams<{ category: string }>();
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">
        {category ? category.charAt(0).toUpperCase() + category.slice(1) : "Category"}
      </h1>
      <p className="text-ink-muted leading-relaxed max-w-2xl">
        The catalog category feature is not implemented yet. Mount point at{" "}
        <code className="text-ink">src/features/catalog</code>.
      </p>
    </section>
  );
}

/**
 * Product detail page by slug.
 */
export function ProductPage(): React.ReactNode {
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">
        Product
      </h1>
      <p className="text-ink-muted leading-relaxed max-w-2xl">
        The product detail feature is not implemented yet. Mount point at{" "}
        <code className="text-ink">src/features/catalog</code>.
      </p>
    </section>
  );
}

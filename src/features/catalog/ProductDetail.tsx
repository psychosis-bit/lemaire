/* ------------------------------------------------------------------ */
/* ProductDetail                                                      */
/* ------------------------------------------------------------------ */
/* Immersive asymmetric product spread: a large, quiet gallery frame   */
/* beside a sticky dressing-room panel with variant selection, stock   */
/* clarity, garment specs and add-to-cart. Below, the rest of the      */
/* archive is staged as an ongoing exhibition so every piece leads to  */
/* another.                                                           */
/* ------------------------------------------------------------------ */

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/format";
import { type Product, type ProductVariant } from "@/contracts/types";
import { products } from "@/data/fixtures";
import { useProduct } from "./hooks/useCatalog";
import { GalleryZoom } from "./components/GalleryZoom";
import { VariantMatrix } from "./components/VariantMatrix";
import { AddToCartForm } from "./components/AddToCartForm";
import { ProductCard } from "./components/ProductCard";
import {
  defaultVariant,
  variantAvailability,
  variantPrice,
} from "./lib/catalog";
import { useEditorialReveal } from "@/lib/useEditorialReveal";

interface ProductDetailProps {
  slug: string;
}

export function ProductDetail({ slug }: ProductDetailProps): React.ReactNode {
  const navigate = useNavigate();
  const { product, loading } = useProduct(slug);

  if (!slug) {
    return <NotFound navigate={navigate} />;
  }

  if (loading) {
    return <LoadingState />;
  }

  if (!product) {
    return <NotFound navigate={navigate} />;
  }

  return (
    <ProductStory key={product.id} product={product} navigate={navigate} />
  );
}

/* ------------------------------------------------------------------ */
/* Loading state                                                      */
/* ------------------------------------------------------------------ */

function LoadingState(): React.ReactNode {
  return (
    <section
      aria-label="Loading product"
      className="relative min-h-screen w-full overflow-hidden bg-noir px-5 pb-24 pt-28 sm:px-8 lg:px-14 lg:pt-32 xl:px-20"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 h-3 w-44 animate-pulse bg-ground-chalk" />
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="aspect-[4/5] w-full animate-pulse bg-ground-chalk lg:col-span-7" />
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="h-3 w-24 animate-pulse bg-ground-chalk" />
            <div className="h-14 w-4/5 animate-pulse bg-ground-chalk" />
            <div className="h-5 w-1/3 animate-pulse bg-ground-chalk" />
            <div className="mt-6 h-24 w-full animate-pulse bg-ground-chalk" />
            <div className="h-12 w-full animate-pulse bg-ground-chalk" />
          </div>
        </div>
        <p className="visually-hidden">Loading product…</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Not found                                                          */
/* ------------------------------------------------------------------ */

interface NotFoundProps {
  navigate: (to: string) => void;
}

function NotFound({ navigate }: NotFoundProps): React.ReactNode {
  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-noir px-5 py-28 text-center text-ink-deep">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(198,106,73,0.16),transparent_52%)]"
      />
      <p className="eyebrow relative z-10 mb-6">
        <span className="h-1 w-1 rounded-full bg-accent" />
        The Archive — Missing frame
      </p>
      <h2 className="relative z-10 font-display text-[clamp(2.8rem,7vw,5.6rem)] leading-[0.9] tracking-[-0.04em] text-ivory">
        Product not found
      </h2>
      <p className="relative z-10 mt-5 max-w-md text-sm leading-relaxed text-ink-muted">
        We couldn’t find a product with that reference. Return to the
        exhibition to browse the current archive.
      </p>
      <div className="relative z-10 mt-9 flex flex-wrap items-center justify-center gap-4">
        <Button
          variant="default"
          size="lg"
          onClick={() => {
            navigate("/collections");
          }}
        >
          Browse collections
          <span aria-hidden="true">→</span>
        </Button>
        <Link to="/" className="link-underline">
          The entrance
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Product story                                                      */
/* ------------------------------------------------------------------ */

interface ProductStoryProps {
  product: Product;
  navigate: (to: string) => void;
}

function ProductStory({ product }: ProductStoryProps): React.ReactNode {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [selectedVariant, setSelectedVariant] =
    React.useState<ProductVariant | null>(
      () => defaultVariant(product) ?? null,
    );

  useEditorialReveal(rootRef);

  const resolvedVariant = selectedVariant ?? defaultVariant(product);
  const variant = resolvedVariant ?? null;
  const availability = variant ? variantAvailability(variant) : "sold-out";
  const soldOut = availability === "sold-out" || availability === "inactive";
  const price = variant ? variantPrice(product, variant) : product.price;
  const productNumber = products.findIndex((item) => item.id === product.id) + 1;
  const archive = products
    .filter((item) => item.id !== product.id)
    .slice(0, 3);

  const availabilityCopy =
    availability === "inactive"
      ? "Unavailable"
      : availability === "sold-out"
        ? "Sold out"
        : availability === "low-stock"
          ? "Low stock — order soon"
          : "In stock";

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(ellipse_at_80%_0%,rgba(198,106,73,0.16),transparent_46%),radial-gradient(ellipse_at_6%_24%,rgba(185,154,107,0.08),transparent_40%)]"
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center gap-3 overflow-hidden px-5 pt-24 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-muted sm:px-8 lg:px-14 lg:pt-28 xl:px-20"
      >
        <Link
          to="/collections"
          className="shrink-0 transition-colors hover:text-ivory"
        >
          Collections
        </Link>
        <span aria-hidden="true" className="text-ink-faint">
          /
        </span>
        <Link
          to={`/collections/${product.category.toLowerCase()}`}
          className="shrink-0 transition-colors hover:text-ivory"
        >
          {product.category}
        </Link>
        <span aria-hidden="true" className="text-ink-faint">
          /
        </span>
        <span className="truncate text-ivory/80">{product.title}</span>
      </nav>

      {/* Main spread */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-20 pt-8 sm:px-8 lg:px-14 lg:pb-28 lg:pt-10 xl:px-20">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Gallery column */}
          <div className="min-w-0 lg:col-span-7">
            <div
              data-reveal="mask"
              className="relative"
            >
              <GalleryZoom
                media={product.media}
                variantMediaIds={variant?.mediaIds ?? undefined}
              />
            </div>

            {/* Gallery footer note */}
            <div className="mt-5 hidden items-center justify-between gap-4 border-t border-hairline pt-4 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint sm:flex">
              <span>
                Fig. {String(productNumber || 1).padStart(2, "0")} —{" "}
                {product.category}
              </span>
              <span className="text-brass">Archive &amp; Atelier — Paris</span>
            </div>
          </div>

          {/* Dressing-room panel */}
          <aside
            className="relative min-w-0 lg:col-span-5"
            aria-label="Product information"
          >
            <div className="flex flex-col lg:sticky lg:top-24">
              <div data-reveal="up" className="flex flex-wrap items-center gap-2.5">
                <Badge variant="outline">{product.category}</Badge>
                <Badge variant="subtle">{product.collection}</Badge>
                <span className="ml-auto font-display text-sm italic text-brass">
                  N° {String(productNumber || 1).padStart(2, "0")}
                </span>
              </div>

              <h1
                data-reveal="up"
                data-reveal-delay="0.05"
                className="mt-5 font-display text-[clamp(2.6rem,4.6vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ivory text-balance"
              >
                {product.title}
              </h1>
              {product.subtitle && (
                <p
                  data-reveal="up"
                  data-reveal-delay="0.08"
                  className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-brass"
                >
                  {product.subtitle}
                </p>
              )}

              <div
                data-reveal="up"
                data-reveal-delay="0.1"
                className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-hairline pt-6"
              >
                <div>
                  <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                    Price
                  </p>
                  <p className="font-display text-4xl leading-none text-ivory">
                    {formatPrice(price, { currency: product.currency })}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-2 border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.22em]",
                    soldOut
                      ? "border-accent/60 bg-accent-faint text-accent"
                      : availability === "low-stock"
                        ? "border-brass/50 text-brass"
                        : "border-hairline text-ivory/75",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      soldOut
                        ? "bg-accent"
                        : availability === "low-stock"
                          ? "bg-brass"
                          : "bg-[#8ea37b]",
                    )}
                  />
                  {availabilityCopy}
                </span>
              </div>

              <p
                data-reveal="up"
                data-reveal-delay="0.12"
                className="mt-6 text-sm leading-relaxed text-ink-muted sm:text-[15px]"
              >
                {product.description}
              </p>

              <div data-reveal="up" data-reveal-delay="0.14" className="mt-8">
                <VariantMatrix
                  product={product}
                  selectedVariant={selectedVariant}
                  onSelect={setSelectedVariant}
                />
              </div>

              <div
                data-reveal="up"
                data-reveal-delay="0.16"
                className="mt-8 border-t border-hairline pt-7"
              >
                <AddToCartForm product={product} variant={variant} />
              </div>

              {/* Accordions */}
              <div
                data-reveal="up"
                data-reveal-delay="0.18"
                className="mt-8 flex flex-col border-t border-hairline"
              >
                <details className="group border-b border-hairline" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory marker:content-none">
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-accent"
                      />
                      Garment specs
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-base font-light leading-none text-ink-muted transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <dl className="flex flex-col pb-4">
                    {product.specs.map((spec, index) => (
                      <div
                        key={`${spec.name}-${index}`}
                        className="grid grid-cols-[minmax(0,7rem)_1fr] gap-4 border-t border-hairline-soft py-2.5 text-sm first:border-t-0"
                      >
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                          {spec.name}
                        </dt>
                        <dd className="text-ink">{spec.value}</dd>
                      </div>
                    ))}
                    {product.specs.length === 0 && (
                      <p className="pb-2 text-sm text-ink-muted">
                        Specifications pending.
                      </p>
                    )}
                  </dl>
                </details>

                <details className="group border-b border-hairline">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory marker:content-none">
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-accent"
                      />
                      Delivery &amp; returns
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-base font-light leading-none text-ink-muted transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="pb-5 text-sm leading-relaxed text-ink-muted">
                    <p className="mb-3">
                      Standard delivery is €12, complimentary on orders of €150
                      or more. Each piece is wrapped in the atelier’s paper and
                      dispatched from Paris.
                    </p>
                    <Link to="/shipping-returns" className="link-underline">
                      Shipping &amp; returns
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </details>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Archive continuation */}
      {archive.length > 0 && (
        <section
          aria-labelledby="archive-continuation-heading"
          className="relative z-10 border-t border-hairline"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_100%,rgba(185,154,107,0.09),transparent_44%)]"
          />
          <div className="relative mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <div
              data-reveal="up"
              className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
            >
              <div>
                <p className="eyebrow mb-3">
                  <span className="h-1 w-1 rounded-full bg-accent" />
                  Continue through the rooms
                </p>
                <h2
                  id="archive-continuation-heading"
                  className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ivory"
                >
                  From the archive
                </h2>
              </div>
              <Link
                to="/collections"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "group self-start sm:self-auto",
                })}
              >
                View all pieces
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-7">
              {archive.map((item, index) => (
                <div key={item.id} data-reveal="up">
                  <ProductCard
                    product={item}
                    index={
                      products.findIndex((entry) => entry.id === item.id) >= 0
                        ? products.findIndex((entry) => entry.id === item.id)
                        : index
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

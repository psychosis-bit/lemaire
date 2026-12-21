/* ------------------------------------------------------------------ */
/* Order confirmation page                                            */
/* ------------------------------------------------------------------ */
/* Post-checkout receipt staged as an archive certificate: order       */
/* number, status, selected pieces, delivery address and total.        */
/* Loads the order from the commerce API and handles loading / error   */
/* states without losing its editorial composure.                      */
/* ------------------------------------------------------------------ */

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, buttonVariants } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { api } from "../../lib/commerceClient";
import { type OrderRecord } from "../../contracts/types";
import { productById } from "@/data/fixtures";
import { parseVariantName } from "@/features/catalog/lib/catalog";

function formatOrderDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function stringField(
  source: Record<string, unknown> | undefined,
  key: string,
): string {
  const value = source?.[key];
  return typeof value === "string" ? value : "";
}

export function OrderPage(): React.ReactNode {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setOrder(null);
    setError(null);
    api
      .getOrder(id)
      .then((record) => {
        if (!cancelled) setOrder(record);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Could not load this order.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!order) {
    if (error) {
      return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-noir px-5 py-28 text-center text-ink-deep">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(198,106,73,0.14),transparent_52%)]"
          />
          <p className="eyebrow relative z-10 mb-6">Order lookup</p>
          <h1 className="relative z-10 font-display text-[clamp(2.8rem,7vw,5.2rem)] leading-[0.9] tracking-[-0.04em] text-ivory">
            Order
          </h1>
          <div
            role="alert"
            className="relative z-10 mt-7 max-w-md border border-accent/60 bg-accent-faint px-6 py-4 text-sm text-accent"
          >
            <p className="mb-0">{error}</p>
          </div>
          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button onClick={() => window.location.reload()}>Try again</Button>
            <Link to="/collections" className="link-underline">
              Browse the archive
            </Link>
          </div>
        </div>
      );
    }
    return (
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-noir px-5 py-28 text-ink-deep">
        <div
          aria-hidden="true"
          className="mb-8 h-14 w-14 animate-spin rounded-full border border-hairline border-t-accent"
        />
        <p className="eyebrow mb-3">Retrieving your order</p>
        <p className="font-display text-2xl text-ivory">Loading order…</p>
      </div>
    );
  }

  const shipping = order.shipping as Record<string, unknown>;
  const shippingName = stringField(shipping, "name");
  const shippingLine1 = stringField(shipping, "line1");
  const shippingLine2 = stringField(shipping, "line2");
  const shippingCity = stringField(shipping, "city");
  const shippingPostal = stringField(shipping, "postalCode");
  const shippingCountry = stringField(shipping, "country");
  const hasStructuredShipping = Boolean(
    shippingName ||
      shippingLine1 ||
      shippingCity ||
      shippingPostal ||
      shippingCountry,
  );
  const cityLine = [shippingPostal, shippingCity].filter(Boolean).join(" ");

  return (
    <div className="relative w-full overflow-x-clip bg-noir text-ink-deep">
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(ellipse_at_82%_8%,rgba(185,154,107,0.14),transparent_46%),radial-gradient(ellipse_at_8%_40%,rgba(198,106,73,0.12),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-24 hidden select-none lg:block"
      >
        <span className="writing-vertical font-display text-[8rem] leading-none tracking-[-0.04em] text-outline-ivory">
          RECEIPT
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 pb-24 pt-24 sm:px-8 sm:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-16">
        {/* Certificate header */}
        <header className="border-b border-hairline pb-10">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="eyebrow mb-6">
                <span className="h-1 w-1 rounded-full bg-accent" />
                Order confirmed — Archive &amp; Atelier
              </p>
              <h1 className="font-display text-[clamp(2.6rem,6vw,5.6rem)] font-medium leading-[0.9] tracking-[-0.04em] text-ivory">
                Order {order.orderNumber}
              </h1>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted">
                Thank you — your pieces are being prepared in the atelier. A
                confirmation has been noted for {order.customerEmail}.
              </p>
            </div>

            {/* Seal */}
            <div className="relative flex shrink-0 items-center justify-center sm:mr-6">
              <div className="glass-panel flex h-28 w-28 flex-col items-center justify-center rounded-full text-center">
                <span className="text-[8px] font-semibold uppercase tracking-[0.24em] text-brass">
                  LEMAIRE
                </span>
                <span
                  className={cn(
                    "mt-1.5 font-display text-xl capitalize leading-none",
                    order.status === "cancelled" || order.status === "refunded"
                      ? "text-accent"
                      : "text-ivory",
                  )}
                >
                  {order.status}
                </span>
                <span className="mt-1.5 text-[7px] font-semibold uppercase tracking-[0.22em] text-ink-faint">
                  Paris
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Meta grid */}
        <dl className="grid gap-x-8 gap-y-7 border-b border-hairline py-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="mb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
              Order number
            </dt>
            <dd className="font-display text-xl text-ivory">
              {order.orderNumber}
            </dd>
          </div>
          <div>
            <dt className="mb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
              Status
            </dt>
            <dd className="font-display text-xl capitalize text-ivory">
              {order.status}
            </dd>
          </div>
          <div>
            <dt className="mb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
              Total
            </dt>
            <dd className="font-display text-xl text-brass">
              {formatPrice(order.total, { currency: order.currency })}
            </dd>
          </div>
          <div>
            <dt className="mb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
              Payment mode
            </dt>
            <dd className="font-display text-xl capitalize text-ivory">
              {order.paymentMode}
            </dd>
          </div>
          <div>
            <dt className="mb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
              Placed
            </dt>
            <dd className="text-sm text-ink">
              {formatOrderDate(order.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="mb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
              Contact
            </dt>
            <dd className="break-all text-sm text-ink">
              {order.customerEmail}
            </dd>
          </div>
        </dl>

        <div className="grid items-start gap-12 pt-10 lg:grid-cols-12 lg:gap-14">
          {/* Items */}
          <section aria-labelledby="order-items-heading" className="lg:col-span-7">
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h2
                id="order-items-heading"
                className="font-display text-3xl leading-none tracking-[-0.02em] text-ivory"
              >
                Items
              </h2>
              <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-faint">
                {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1
                  ? "piece"
                  : "pieces"}
              </span>
            </div>

            <div className="flex flex-col">
              {order.items.map((item) => {
                const product = productById(item.productId);
                const { size, color } = parseVariantName(item.name);
                return (
                  <article
                    key={`${item.productId}-${item.variantId ?? ""}`}
                    className="flex items-center gap-4 border-b border-hairline py-5 first:pt-0 sm:gap-6"
                  >
                    <div className="relative h-[84px] w-[68px] shrink-0 overflow-hidden bg-ground-fossil">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-cover object-center"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-full w-full items-center justify-center font-display text-xl italic text-ink-faint"
                        >
                          L
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      {product ? (
                        <h3 className="font-display text-xl leading-tight text-ivory">
                          <Link
                            to={`/product/${product.slug}`}
                            className="transition-colors hover:text-brass"
                          >
                            {product.title}
                          </Link>
                        </h3>
                      ) : (
                        <h3 className="font-display text-xl leading-tight text-ivory">
                          {item.name}
                        </h3>
                      )}
                      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
                        {color ? `${size} · ${color}` : size}
                        {item.variantId && !product
                          ? ` · Variant ${item.variantId}`
                          : ""}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {formatPrice(item.price, { currency: item.currency })} ×{" "}
                        {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-xl leading-none text-ivory">
                      {formatPrice(item.price * item.quantity, {
                        currency: item.currency,
                      })}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Shipping / summary */}
          <aside className="lg:col-span-5">
            <div className="glass-panel p-6 sm:p-7">
              <h2 className="mb-5 font-display text-2xl leading-none text-ivory">
                Shipping
              </h2>

              {hasStructuredShipping ? (
                <address className="mb-6 flex flex-col gap-1.5 text-sm not-italic leading-relaxed text-ink">
                  {shippingName && (
                    <span className="font-medium text-ivory">
                      {shippingName}
                    </span>
                  )}
                  {shippingLine1 && <span>{shippingLine1}</span>}
                  {shippingLine2 && <span>{shippingLine2}</span>}
                  {cityLine && <span>{cityLine}</span>}
                  {shippingCountry && <span>{shippingCountry}</span>}
                </address>
              ) : (
                <pre className="mb-6 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink">
                  {JSON.stringify(order.shipping, null, 2)}
                </pre>
              )}

              <dl className="flex flex-col gap-3 border-t border-hairline pt-5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-muted">Payment</dt>
                  <dd className="capitalize text-ink">{order.paymentMode}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-muted">Status</dt>
                  <dd className="capitalize text-ink">{order.status}</dd>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-hairline pt-4">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                    Total
                  </dt>
                  <dd className="font-display text-3xl leading-none text-brass">
                    {formatPrice(order.total, { currency: order.currency })}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Button onClick={() => navigate("/collections")} className="group">
                Back to shop
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                >
                  →
                </span>
              </Button>
              <Link
                to="/cart"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View cart
              </Link>
            </div>
            <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-ink-faint">
              Questions?{" "}
              <Link
                to="/contact"
                className="text-ink-muted underline underline-offset-4 hover:text-ivory"
              >
                Contact client services
              </Link>
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

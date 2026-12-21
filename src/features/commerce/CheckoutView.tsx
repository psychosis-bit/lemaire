/* ------------------------------------------------------------------ */
/* Checkout form view                                                 */
/* ------------------------------------------------------------------ */
/* A calm, editorial checkout: contact and payment, shipping and       */
/* billing details on the left; a glass order summary that stays in    */
/* view on the right. All field ids and payment modes are preserved.   */
/* ------------------------------------------------------------------ */

import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, buttonVariants } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { productById } from "@/data/fixtures";
import { parseVariantName } from "@/features/catalog/lib/catalog";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { useCart } from "./useCart";
import { useCheckout } from "./useCheckout";
import { paymentAdapter } from "./paymentAdapter";
import { FLAT_SHIPPING_PRICE, FREE_SHIPPING_THRESHOLD } from "./shippingEstimator";

interface CheckoutForm {
  email: string;
  paymentMode: "sandbox" | "live";
  shipping: {
    name: string;
    line1: string;
    line2: string;
    city: string;
    postalCode: string;
    country: string;
  };
  billing: {
    sameAsShipping: boolean;
    name: string;
    line1: string;
    line2: string;
    city: string;
    postalCode: string;
    country: string;
  };
}

const emptyAddress = () => ({
  name: "",
  line1: "",
  line2: "",
  city: "",
  postalCode: "",
  country: "",
});

const initialForm: CheckoutForm = {
  email: "",
  paymentMode: "sandbox",
  shipping: emptyAddress(),
  billing: { sameAsShipping: true, ...emptyAddress() },
};

const INPUT_CLASS =
  "field-input placeholder:text-ink-faint/70";

export function CheckoutView(): React.ReactNode {
  const { state, clear, getEstimate } = useCart();
  const { status, error, checkout, reset } = useCheckout();
  const navigate = useNavigate();
  const estimate = getEstimate();
  const rootRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<CheckoutForm>(initialForm);
  useEditorialReveal(rootRef);

  const total = estimate.total;
  const isEmpty = state.items.length === 0;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    reset();
    const items = state.items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    }));
    const payload = {
      cartId: state.id,
      email: form.email,
      paymentMode: form.paymentMode,
      shipping: form.shipping,
      billing: form.billing,
      items,
      total,
      currency: state.currency,
    };
    const result = await checkout(payload);
    if (result?.order) {
      clear();
      navigate(`/order/${result.order.id}`);
    }
  };

  const fieldError = (field: string): string | undefined =>
    error?.fields?.[field]?.[0] ??
    (field.includes(".") ? undefined : error?.fields?.[`shipping.${field}`]?.[0]);

  const setShipping = (
    key: keyof CheckoutForm["shipping"],
    value: string,
  ): void => {
    setForm((current) => ({
      ...current,
      shipping: { ...current.shipping, [key]: value },
    }));
  };

  const setBilling = (
    key: keyof CheckoutForm["billing"],
    value: string | boolean,
  ): void => {
    setForm((current) => ({
      ...current,
      billing: { ...current.billing, [key]: value },
    }));
  };

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_84%_4%,rgba(198,106,73,0.15),transparent_46%),radial-gradient(ellipse_at_4%_66%,rgba(185,154,107,0.08),transparent_40%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-24 pt-24 sm:px-8 sm:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20">
        {/* Header */}
        <header className="mb-12 border-b border-hairline pb-9 lg:mb-16">
          <p data-reveal="up" className="eyebrow mb-6">
            <span className="h-1 w-1 rounded-full bg-accent" />
            Final step — Secure checkout
          </p>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <h1
              data-reveal="up"
              data-reveal-delay="0.05"
              className="font-display text-[clamp(3.2rem,8.4vw,7.6rem)] font-medium leading-[0.84] tracking-[-0.05em] text-ivory"
            >
              Checkout<span className="text-accent">.</span>
            </h1>
            <p
              data-reveal="up"
              data-reveal-delay="0.1"
              className="max-w-sm text-sm leading-relaxed text-ink-muted sm:text-right"
            >
              Contact, delivery and payment in one quiet pass. Orders are
              confirmed immediately after placement.
            </p>
          </div>
        </header>

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            data-reveal="fade"
            className="mb-8 border border-accent/60 bg-accent-faint p-5 text-accent"
          >
            <p className="font-semibold">{error.message}</p>
            {error.fields && Object.keys(error.fields).length > 0 && (
              <ul className="mt-2.5 list-inside list-disc space-y-1 text-sm">
                {Object.keys(error.fields ?? {}).map((field) => {
                  const messages = (error.fields?.[field] ?? []).join(", ");
                  return (
                    <li key={field}>
                      <strong>{field}:</strong> {messages}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Form columns */}
            <div className="flex min-w-0 flex-col gap-10 lg:col-span-7">
              {/* 01 — Contact & payment */}
              <section data-reveal="up" aria-labelledby="checkout-contact">
                <div className="mb-6 flex items-baseline gap-4 border-b border-hairline pb-4">
                  <span className="font-display text-2xl italic leading-none text-brass">
                    01
                  </span>
                  <h2
                    id="checkout-contact"
                    className="font-display text-2xl leading-none tracking-[-0.02em] text-ivory sm:text-3xl"
                  >
                    Contact &amp; payment
                  </h2>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label className="field-label" htmlFor="email">
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(event) =>
                        setForm({ ...form, email: event.currentTarget.value })
                      }
                      aria-invalid={
                        fieldError("email") ? true : undefined
                      }
                      className={cn(
                        INPUT_CLASS,
                        fieldError("email") ? "border-accent" : undefined,
                      )}
                    />
                    {fieldError("email") && (
                      <p className="text-xs text-accent">
                        {fieldError("email")}
                      </p>
                    )}
                    <p className="text-[11px] leading-relaxed text-ink-faint">
                      Order confirmation and delivery updates are sent here.
                    </p>
                  </div>

                  <fieldset className="sm:col-span-2">
                    <legend className="field-label mb-3">Payment mode</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label
                        htmlFor="payment-sandbox"
                        className={cn(
                          "flex cursor-pointer items-start gap-3 border p-4 transition-colors duration-300",
                          form.paymentMode === "sandbox"
                            ? "border-ivory/70 bg-ground-chalk"
                            : "border-hairline hover:border-ink-faint",
                        )}
                      >
                        <input
                          id="payment-sandbox"
                          name="paymentMode"
                          type="radio"
                          value="sandbox"
                          checked={form.paymentMode === "sandbox"}
                          onChange={() =>
                            setForm({ ...form, paymentMode: "sandbox" })
                          }
                          className="mt-0.5 h-3.5 w-3.5 accent-[var(--color-accent)]"
                        />
                        <span>
                          <span className="block text-sm font-medium text-ink-deep">
                            Sandbox / test
                          </span>
                          <span className="mt-1 block text-[11px] leading-relaxed text-ink-muted">
                            Settles immediately without charging a card — for
                            reviewing the full order flow.
                          </span>
                        </span>
                      </label>

                      {paymentAdapter.isLiveReady() && (
                        <label
                          htmlFor="payment-live"
                          className={cn(
                            "flex cursor-pointer items-start gap-3 border p-4 transition-colors duration-300",
                            form.paymentMode === "live"
                              ? "border-ivory/70 bg-ground-chalk"
                              : "border-hairline hover:border-ink-faint",
                          )}
                        >
                          <input
                            id="payment-live"
                            name="paymentMode"
                            type="radio"
                            value="live"
                            checked={form.paymentMode === "live"}
                            onChange={() =>
                              setForm({ ...form, paymentMode: "live" })
                            }
                            className="mt-0.5 h-3.5 w-3.5 accent-[var(--color-accent)]"
                          />
                          <span>
                            <span className="block text-sm font-medium text-ink-deep">
                              Live
                            </span>
                            <span className="mt-1 block text-[11px] leading-relaxed text-ink-muted">
                              Process payment with the configured provider.
                            </span>
                          </span>
                        </label>
                      )}
                    </div>
                    {!paymentAdapter.isLiveReady() && (
                      <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
                        Live mode is not configured — checkout runs in sandbox.
                      </p>
                    )}
                  </fieldset>
                </div>
              </section>

              {/* 02 — Shipping */}
              <fieldset data-reveal="up" className="min-w-0">
                <legend className="sr-only">Shipping address</legend>
                <div className="mb-6 flex items-baseline gap-4 border-b border-hairline pb-4">
                  <span className="font-display text-2xl italic leading-none text-brass">
                    02
                  </span>
                  <h2 className="font-display text-2xl leading-none tracking-[-0.02em] text-ivory sm:text-3xl">
                    Shipping address
                  </h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label className="field-label" htmlFor="shipping-name">
                      Full name
                    </label>
                    <input
                      id="shipping-name"
                      autoComplete="name"
                      value={form.shipping.name}
                      onChange={(event) =>
                        setShipping("name", event.currentTarget.value)
                      }
                      aria-invalid={fieldError("name") ? true : undefined}
                      className={cn(
                        INPUT_CLASS,
                        fieldError("name") ? "border-accent" : undefined,
                      )}
                    />
                    {fieldError("name") && (
                      <p className="text-xs text-accent">{fieldError("name")}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label className="field-label" htmlFor="shipping-line1">
                      Address line 1
                    </label>
                    <input
                      id="shipping-line1"
                      autoComplete="address-line1"
                      value={form.shipping.line1}
                      onChange={(event) =>
                        setShipping("line1", event.currentTarget.value)
                      }
                      className={cn(
                        INPUT_CLASS,
                        fieldError("line1") ? "border-accent" : undefined,
                      )}
                    />
                  </div>

                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label className="field-label" htmlFor="shipping-line2">
                      Address line 2{" "}
                      <span className="normal-case tracking-normal text-ink-faint">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="shipping-line2"
                      autoComplete="address-line2"
                      value={form.shipping.line2}
                      onChange={(event) =>
                        setShipping("line2", event.currentTarget.value)
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="field-label" htmlFor="shipping-city">
                      City
                    </label>
                    <input
                      id="shipping-city"
                      autoComplete="address-level2"
                      value={form.shipping.city}
                      onChange={(event) =>
                        setShipping("city", event.currentTarget.value)
                      }
                      className={cn(
                        INPUT_CLASS,
                        fieldError("city") ? "border-accent" : undefined,
                      )}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      className="field-label"
                      htmlFor="shipping-postal-code"
                    >
                      Postal code
                    </label>
                    <input
                      id="shipping-postal-code"
                      autoComplete="postal-code"
                      value={form.shipping.postalCode}
                      onChange={(event) =>
                        setShipping("postalCode", event.currentTarget.value)
                      }
                      className={cn(
                        INPUT_CLASS,
                        fieldError("postalCode") ? "border-accent" : undefined,
                      )}
                    />
                  </div>

                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label className="field-label" htmlFor="shipping-country">
                      Country
                    </label>
                    <input
                      id="shipping-country"
                      autoComplete="country-name"
                      value={form.shipping.country}
                      onChange={(event) =>
                        setShipping("country", event.currentTarget.value)
                      }
                      className={cn(
                        INPUT_CLASS,
                        fieldError("country") ? "border-accent" : undefined,
                      )}
                    />
                  </div>
                </div>
              </fieldset>

              {/* 03 — Billing */}
              <fieldset data-reveal="up" className="min-w-0">
                <legend className="sr-only">Billing address</legend>
                <div className="mb-6 flex items-baseline gap-4 border-b border-hairline pb-4">
                  <span className="font-display text-2xl italic leading-none text-brass">
                    03
                  </span>
                  <h2 className="font-display text-2xl leading-none tracking-[-0.02em] text-ivory sm:text-3xl">
                    Billing address
                  </h2>
                </div>

                <label
                  htmlFor="billing-same"
                  className="flex cursor-pointer items-center gap-3 text-sm text-ink"
                >
                  <input
                    id="billing-same"
                    type="checkbox"
                    checked={form.billing.sameAsShipping}
                    onChange={(event) =>
                      setBilling("sameAsShipping", event.currentTarget.checked)
                    }
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  Same as shipping address
                </label>

                {!form.billing.sameAsShipping && (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="field-label" htmlFor="billing-name">
                        Full name
                      </label>
                      <input
                        id="billing-name"
                        autoComplete="billing name"
                        value={form.billing.name}
                        onChange={(event) =>
                          setBilling("name", event.currentTarget.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="field-label" htmlFor="billing-line1">
                        Address line 1
                      </label>
                      <input
                        id="billing-line1"
                        autoComplete="billing address-line1"
                        value={form.billing.line1}
                        onChange={(event) =>
                          setBilling("line1", event.currentTarget.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="field-label" htmlFor="billing-city">
                        City
                      </label>
                      <input
                        id="billing-city"
                        autoComplete="billing address-level2"
                        value={form.billing.city}
                        onChange={(event) =>
                          setBilling("city", event.currentTarget.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label
                        className="field-label"
                        htmlFor="billing-postal-code"
                      >
                        Postal code
                      </label>
                      <input
                        id="billing-postal-code"
                        autoComplete="billing postal-code"
                        value={form.billing.postalCode}
                        onChange={(event) =>
                          setBilling("postalCode", event.currentTarget.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="field-label" htmlFor="billing-country">
                        Country
                      </label>
                      <input
                        id="billing-country"
                        autoComplete="billing country-name"
                        value={form.billing.country}
                        onChange={(event) =>
                          setBilling("country", event.currentTarget.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                )}
              </fieldset>
            </div>

            {/* Order summary */}
            <aside
              data-reveal="up"
              data-reveal-delay="0.08"
              aria-label="Order summary"
              className="lg:sticky lg:top-24 lg:col-span-5"
            >
              <div className="glass-panel p-6 sm:p-7">
                <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-hairline pb-5">
                  <h2 className="font-display text-2xl leading-none text-ivory">
                    Order summary
                  </h2>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-brass">
                    {state.itemCount} {state.itemCount === 1 ? "Piece" : "Pieces"}
                  </span>
                </div>

                {isEmpty ? (
                  <div className="mb-7 border border-dashed border-hairline px-4 py-6 text-center">
                    <p className="mb-1.5 font-display text-xl text-ivory">
                      Your cart is empty.
                    </p>
                    <p className="mb-4 text-xs leading-relaxed text-ink-muted">
                      Add a piece from the archive before placing an order.
                    </p>
                    <Link
                      to="/collections"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      Explore collections
                    </Link>
                  </div>
                ) : (
                  <ul className="mb-7 flex max-h-[320px] flex-col gap-4 overflow-y-auto pr-1">
                    {state.items.map((item) => {
                      const product = productById(item.productId);
                      const { size, color } = parseVariantName(item.name);
                      return (
                        <li
                          key={`${item.productId}-${item.variantId ?? ""}`}
                          className="flex items-center gap-4"
                        >
                          <div className="relative h-[68px] w-[54px] shrink-0 overflow-hidden bg-ground-fossil">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt=""
                                aria-hidden="true"
                                className="h-full w-full object-cover object-center"
                                loading="lazy"
                                decoding="async"
                              />
                            ) : null}
                            <span className="absolute bottom-0 right-0 bg-noir/80 px-1.5 py-0.5 font-mono text-[8px] text-ivory/80">
                              ×{item.quantity}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ivory">
                              {product?.title ?? item.name}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
                              {color ? `${size} · ${color}` : size}
                            </p>
                          </div>
                          <span className="shrink-0 font-display text-base text-brass">
                            {formatPrice(item.price * item.quantity, {
                              currency: item.currency,
                            })}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <dl className="flex flex-col gap-3 border-t border-hairline pt-6 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd className="text-ink">
                      {formatPrice(estimate.subtotal, {
                        currency: state.currency,
                      })}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-muted">
                      Delivery{" "}
                      <span className="text-ink-faint">
                        (
                        {estimate.subtotal >= FREE_SHIPPING_THRESHOLD
                          ? "Free delivery"
                          : `${formatPrice(FLAT_SHIPPING_PRICE, { currency: state.currency })} flat`}
                        )
                      </span>
                    </dt>
                    <dd className="text-ink">
                      {estimate.shipping === 0
                        ? "Complimentary"
                        : formatPrice(estimate.shipping, {
                            currency: state.currency,
                          })}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-muted">Tax</dt>
                    <dd className="text-ink">
                      {formatPrice(estimate.tax, { currency: state.currency })}
                    </dd>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-hairline pt-5">
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                      Order total
                    </dt>
                    <dd className="font-display text-4xl leading-none text-ivory">
                      {formatPrice(total, { currency: state.currency })}
                    </dd>
                  </div>
                </dl>

                <Button
                  type="submit"
                  size="lg"
                  disabled={status === "loading" || isEmpty}
                  className="group mt-6 w-full"
                >
                  {status === "loading" ? (
                    "Placing order…"
                  ) : (
                    <>
                      Place order
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </>
                  )}
                </Button>

                <p className="mb-0 mt-4 text-center text-[9px] uppercase tracking-[0.22em] text-ink-faint">
                  By placing your order you agree to the{" "}
                  <Link
                    to="/legal/terms"
                    className="text-ink-muted underline underline-offset-4 hover:text-ivory"
                  >
                    Terms
                  </Link>
                </p>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}

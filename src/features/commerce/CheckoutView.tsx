/* ------------------------------------------------------------------ */
/* Checkout form view                                                 */
/* ------------------------------------------------------------------ */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCart } from "./useCart";
import { useCheckout } from "./useCheckout";
import { paymentAdapter } from "./paymentAdapter";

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

export function CheckoutView(): React.ReactNode {
  const { state, clear, getEstimate } = useCart();
  const { status, error, checkout, reset } = useCheckout();
  const navigate = useNavigate();
  const estimate = getEstimate();
  const [form, setForm] = useState<CheckoutForm>(initialForm);

  const total = estimate.total;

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
    error?.fields?.[field]?.[0];

  return (
    <section className="p-6 sm:p-12 max-w-4xl">
      <h1 className="text-6xl font-display text-balance mb-6">Checkout</h1>

      {error && (
        <div
          className="mb-6 rounded-none border border-accent bg-accent-faint p-5 text-accent"
        >
          <p className="font-semibold">{error.message}</p>
          {error.fields && (
            <ul className="mt-2 text-sm list-disc list-inside space-y-1">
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

      <form onSubmit={handleSubmit} className="flex flex-column gap-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-column gap-2">
            <label className="text-sm font-medium text-ink">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.currentTarget.value })
              }
              className={cn(
                "border border-hairline rounded-none px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ink-deep",
                fieldError("email") ? "border-accent" : undefined,
              )}
            />
            {fieldError("email") && (
              <p className="text-xs text-accent">{fieldError("email")}</p>
            )}
          </div>

          <div className="flex flex-column gap-2">
            <label className="text-sm font-medium text-ink">
              Payment mode
            </label>
            <div className="flex items-center gap-2">
              <input
                id="payment-sandbox"
                name="paymentMode"
                type="radio"
                value="sandbox"
                checked={form.paymentMode === "sandbox"}
                onChange={() =>
                  setForm({ ...form, paymentMode: "sandbox" })
                }
              />
              <label className="text-sm text-ink" htmlFor="payment-sandbox">
                Sandbox / test
              </label>
              {paymentAdapter.isLiveReady() && (
                <>
                  <input
                    id="payment-live"
                    name="paymentMode"
                    type="radio"
                    value="live"
                    checked={form.paymentMode === "live"}
                    onChange={() => setForm({ ...form, paymentMode: "live" })}
                  />
                  <label className="text-sm text-ink" htmlFor="payment-live">
                    Live
                  </label>
                </>
              )}
            </div>
            {!paymentAdapter.isLiveReady() && (
              <p className="text-xs text-ink-muted">
                Live mode is not configured — checkout runs in sandbox.
              </p>
            )}
          </div>
        </div>

        <fieldset className="border border-hairline rounded-none p-5">
          <legend className="text-ink font-medium px-2">Shipping address</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-column gap-2 sm:col-span-2">
              <label className="text-sm font-medium text-ink">Full name</label>
              <input
                id="shipping-name"
                value={form.shipping.name}
                onChange={(event) =>
                  setForm({
                    ...form,
                    shipping: { ...form.shipping, name: event.currentTarget.value },
                  })
                }
                className="border border-hairline rounded-none px-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-column gap-2 sm:col-span-2">
              <label className="text-sm font-medium text-ink">Address line 1</label>
              <input
                id="shipping-line1"
                value={form.shipping.line1}
                onChange={(event) =>
                  setForm({
                    ...form,
                    shipping: { ...form.shipping, line1: event.currentTarget.value },
                  })
                }
                className="border border-hairline rounded-none px-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-column gap-2">
              <label className="text-sm font-medium text-ink">Address line 2</label>
              <input
                id="shipping-line2"
                value={form.shipping.line2}
                onChange={(event) =>
                  setForm({
                    ...form,
                    shipping: { ...form.shipping, line2: event.currentTarget.value },
                  })
                }
                className="border border-hairline rounded-none px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-column gap-2">
                <label className="text-sm font-medium text-ink">City</label>
                <input
                  id="shipping-city"
                  value={form.shipping.city}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      shipping: { ...form.shipping, city: event.currentTarget.value },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-column gap-2">
                <label className="text-sm font-medium text-ink">Postal code</label>
                <input
                  id="shipping-postal-code"
                  value={form.shipping.postalCode}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      shipping: {
                        ...form.shipping,
                        postalCode: event.currentTarget.value,
                      },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-column gap-2">
                <label className="text-sm font-medium text-ink">Country</label>
                <input
                  id="shipping-country"
                  value={form.shipping.country}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      shipping: {
                        ...form.shipping,
                        country: event.currentTarget.value,
                      },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset className="border border-hairline rounded-none p-5">
          <legend className="text-ink font-medium px-2">Billing address</legend>
          <div className="mt-4 flex items-start gap-3">
            <input
              id="billing-same"
              type="checkbox"
              checked={form.billing.sameAsShipping}
              onChange={(event) =>
                setForm({
                  ...form,
                  billing: {
                    ...form.billing,
                    sameAsShipping: event.currentTarget.checked,
                  },
                })
              }
            />
            <label className="text-sm text-ink" htmlFor="billing-same">
              Same as shipping address
            </label>
          </div>
          {!form.billing.sameAsShipping && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex flex-column gap-2 sm:col-span-2">
                <label className="text-sm font-medium text-ink">Full name</label>
                <input
                  id="billing-name"
                  value={form.billing.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      billing: { ...form.billing, name: event.currentTarget.value },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-column gap-2 sm:col-span-2">
                <label className="text-sm font-medium text-ink">Address line 1</label>
                <input
                  id="billing-line1"
                  value={form.billing.line1}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      billing: { ...form.billing, line1: event.currentTarget.value },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-column gap-2">
                <label className="text-sm font-medium text-ink">City</label>
                <input
                  id="billing-city"
                  value={form.billing.city}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      billing: { ...form.billing, city: event.currentTarget.value },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-column gap-2">
                <label className="text-sm font-medium text-ink">Postal code</label>
                <input
                  id="billing-postal-code"
                  value={form.billing.postalCode}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      billing: {
                        ...form.billing,
                        postalCode: event.currentTarget.value,
                      },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-column gap-2">
                <label className="text-sm font-medium text-ink">Country</label>
                <input
                  id="billing-country"
                  value={form.billing.country}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      billing: {
                        ...form.billing,
                        country: event.currentTarget.value,
                      },
                    })
                  }
                  className="border border-hairline rounded-none px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </fieldset>

        <div className="mt-2 text-xs text-ink-muted">
          Order total:{" "}
          <span className="text-ink font-medium">
            {formatPrice(total, { currency: state.currency })}
          </span>{" "}
          {state.items.length > 0 && ` (${state.itemCount} item${state.itemCount !== 1 ? "s" : ""})`}
        </div>

        <Button type="submit" disabled={status === "loading"} className="w-full sm:w-auto">
          {status === "loading" ? "Placing order…" : "Place order"}
        </Button>
      </form>
    </section>
  );
}

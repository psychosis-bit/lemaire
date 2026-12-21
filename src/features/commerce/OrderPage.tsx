/* ------------------------------------------------------------------ */
/* Order confirmation page                                            */
/* ------------------------------------------------------------------ */

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { api } from "../../lib/commerceClient";
import { type OrderRecord } from "../../contracts/types";

export function OrderPage(): React.ReactNode {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.getOrder(id)
      .then(setOrder)
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Could not load this order.",
        );
      });
  }, [id]);

  if (!order) {
    if (error) {
      return (
        <section className="p-6 sm:p-12">
          <h1 className="text-6xl font-display text-balance mb-6">Order</h1>
          <div className="rounded-none border border-accent bg-accent-faint p-5 text-accent">
            <p>{error}</p>
          </div>
          <Button onClick={() => window.location.reload()}>Try again</Button>
        </section>
      );
    }
    return (
      <section className="p-6 sm:p-12">
        <p className="text-ink-muted">Loading order…</p>
      </section>
    );
  }

  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">
        Order {order.orderNumber}
      </h1>
      <dl className="grid gap-2 sm:grid-cols-2 max-w-md">
        <dt className="text-ink-muted">Order number</dt>
        <dd className="text-ink font-medium">{order.orderNumber}</dd>
        <dt className="text-ink-muted">Status</dt>
        <dd className="text-ink capitalize">{order.status}</dd>
        <dt className="text-ink-muted">Total</dt>
        <dd className="text-ink font-medium">
          {formatPrice(order.total, { currency: order.currency })}
        </dd>
        <dt className="text-ink-muted">Payment mode</dt>
        <dd className="text-ink">{order.paymentMode}</dd>
        <dt className="text-ink-muted">Placed</dt>
        <dd className="text-ink">{order.createdAt}</dd>
      </dl>

      <div className="mt-10">
        <h2 className="text-3xl font-display mb-4">Items</h2>
        <div className="flex flex-column gap-3">
          {order.items.map((item) => (
            <div key={`${item.productId}-${item.variantId ?? ""}`} className="flex justify-between gap-4 border-b border-hairline pb-3">
              <div>
                <p className="text-ink font-medium">{item.name}</p>
                {item.variantId && (
                  <p className="text-xs text-ink-muted">
                    Variant {item.variantId}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-ink font-medium">
                  {formatPrice(item.price * item.quantity, {
                    currency: item.currency,
                  })}
                </p>
                <p className="text-xs text-ink-muted">× {item.quantity}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-3xl font-display mb-4">Shipping</h2>
        <pre className="text-ink text-sm whitespace-pre-wrap">{JSON.stringify(order.shipping, null, 2)}</pre>
      </div>

      <Button onClick={() => navigate("/cart")}>Back to shop</Button>
    </section>
  );
}

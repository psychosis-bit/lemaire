/* ------------------------------------------------------------------ */
/* Cart page                                                          */
/* ------------------------------------------------------------------ */

import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { useCart } from "./useCart";
import { CartLines } from "./CartLines";

export function CartPage(): React.ReactNode {
  const { state, removeItem, setQuantity, clear, getEstimate, isEmpty } =
    useCart();
  const navigate = useNavigate();
  const estimate = getEstimate();

  const handleCheckout = () => {
    if (isEmpty) return;
    navigate("/checkout");
  };

  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">Cart</h1>

      {isEmpty ? (
        <p className="text-ink-muted leading-relaxed max-w-2xl">
          Your cart is empty.
        </p>
      ) : (
        <>
          <CartLines
            items={state.items}
            onRemove={(item) => removeItem(item.productId, item.variantId)}
            onQuantityChange={(item, quantity) =>
              setQuantity(item.productId, item.variantId, quantity)
            }
          />

          <div className="mt-10 border-t border-hairline pt-8">
            <div className="flex flex-column sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <p className="text-ink-muted text-sm">Subtotal</p>
                <p className="text-ink font-medium">
                  {formatPrice(estimate.subtotal, { currency: state.currency })}
                </p>
              </div>
              <div>
                <p className="text-ink-muted text-sm">Shipping</p>
                <p className="text-ink font-medium">
                  {formatPrice(estimate.shipping, { currency: state.currency })}
                </p>
              </div>
              <p className="text-2xl font-display">
                {formatPrice(estimate.total, { currency: state.currency })}
              </p>
            </div>

            <div className="mt-6 flex flex-column sm:flex-row gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  clear();
                }}
                className="flex-1"
              >
                Clear cart
              </Button>
              <Button onClick={handleCheckout} className="flex-1">
                Proceed to checkout
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

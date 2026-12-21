/* ------------------------------------------------------------------ */
/* Cart slide-over drawer                                             */
/* ------------------------------------------------------------------ */
/* The header cart opens this right-hand drawer from anywhere on the   */
/* site. It keeps live quantity editing, a compact estimate and a      */
/* direct path into checkout.                                         */
/* ------------------------------------------------------------------ */

import { Link, useNavigate } from "react-router-dom";
import { Drawer } from "@/components/ui/Drawer";
import { Button, buttonVariants } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "./shippingEstimator";
import { useCart } from "./useCart";
import { CartLines } from "./CartLines";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps): React.ReactNode {
  const { state, clear, getEstimate, removeItem, setQuantity } = useCart();
  const navigate = useNavigate();
  const estimate = getEstimate();

  if (!open) return null;

  const isEmpty = state.items.length === 0;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - estimate.subtotal);

  const goToCheckout = (): void => {
    onClose();
    navigate("/checkout");
  };

  return (
    <Drawer open={open} onClose={onClose} title="Cart">
      {isEmpty ? (
        <div className="flex flex-col items-start">
          <div
            aria-hidden="true"
            className="mb-7 flex h-20 w-20 items-center justify-center rounded-full border border-hairline bg-ground-chalk font-display text-3xl italic text-ink-faint"
          >
            L
          </div>
          <p className="eyebrow mb-2">Nothing selected yet</p>
          <p className="mb-2 font-display text-2xl leading-tight text-ivory">
            Your cart is empty.
          </p>
          <p className="mb-8 max-w-xs text-sm leading-relaxed text-ink-muted">
            Pieces you select from the exhibition will be held here while you
            continue through the archive.
          </p>
          <Link
            to="/collections"
            onClick={onClose}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "group",
            })}
          >
            Explore collections
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-500 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      ) : (
        <>
          {/* Shipping progress */}
          <div className="mb-6 border border-hairline bg-ground-chalk/50 px-4 py-3.5">
            <div className="flex items-center justify-between gap-4 text-[9px] font-semibold uppercase tracking-[0.22em]">
              <span className="text-ink-muted">Delivery</span>
              <span className={remaining === 0 ? "text-brass" : "text-ink-faint"}>
                {remaining === 0
                  ? "Complimentary"
                  : `${formatPrice(remaining, { currency: state.currency })} to free`}
              </span>
            </div>
            <div className="mt-2.5 h-px w-full bg-hairline">
              <div
                className="h-px bg-accent transition-[width] duration-700 ease-out"
                style={{
                  width: `${Math.min(100, (estimate.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                }}
              />
            </div>
          </div>

          <CartLines
            items={state.items}
            onRemove={(item) => removeItem(item.productId, item.variantId)}
            onQuantityChange={(item, quantity) =>
              setQuantity(item.productId, item.variantId, quantity)
            }
          />

          {/* Estimate */}
          <dl className="mt-7 flex flex-col gap-2.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-ink-muted">
                Subtotal ({state.itemCount}{" "}
                {state.itemCount === 1 ? "piece" : "pieces"})
              </dt>
              <dd className="text-ink">
                {formatPrice(estimate.subtotal, { currency: state.currency })}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Estimated delivery</dt>
              <dd className="text-ink">
                {estimate.shipping === 0
                  ? "Complimentary"
                  : formatPrice(estimate.shipping, {
                      currency: state.currency,
                    })}
              </dd>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-hairline pt-4">
              <dt className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                Estimated total
              </dt>
              <dd className="font-display text-2xl leading-none text-ivory">
                {formatPrice(estimate.total, { currency: state.currency })}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-3">
            <Button size="lg" onClick={goToCheckout} className="group w-full">
              Proceed to checkout
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-500 group-hover:translate-x-1"
              >
                →
              </span>
            </Button>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  clear();
                  onClose();
                }}
                className="flex-1"
              >
                Clear cart
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onClose();
                  navigate("/cart");
                }}
                className="flex-1"
              >
                View cart
              </Button>
            </div>
          </div>
        </>
      )}
    </Drawer>
  );
}

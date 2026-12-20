/* ------------------------------------------------------------------ */
/* Cart slide-over drawer                                             */
/* ------------------------------------------------------------------ */

import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { useCart } from "./useCart";
import { CartLines } from "./CartLines";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps): React.ReactNode {
  const { state, clear, getEstimate, removeItem, setQuantity } = useCart();
  const estimate = getEstimate();

  if (!open) return null;

  return (
    <Drawer open={open} onClose={onClose} title="Cart">
      {state.items.length === 0 ? (
        <p className="text-ink-muted">Your cart is empty.</p>
      ) : (
        <>
          <CartLines
            items={state.items}
            onRemove={(item) => removeItem(item.productId, item.variantId)}
            onQuantityChange={(item, quantity) =>
              setQuantity(item.productId, item.variantId, quantity)
            }
          />
          <div className="mt-8 flex flex-column gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-ink-muted text-sm">Subtotal</p>
              <p className="text-ink font-medium">
                {formatPrice(estimate.subtotal, { currency: state.currency })}
              </p>
            </div>
            <p className="text-ink font-medium">
              {formatPrice(estimate.total, { currency: state.currency })}
            </p>
          </div>
          <div className="mt-6 flex flex-column sm:flex-row gap-3">
            <Button
              variant="outline"
              onClick={() => {
                clear();
                onClose();
              }}
              className="flex-1"
            >
              Clear cart
            </Button>
            <Button onClick={onClose} className="flex-1">
              Proceed to checkout
            </Button>
          </div>
        </>
      )}
    </Drawer>
  );
}

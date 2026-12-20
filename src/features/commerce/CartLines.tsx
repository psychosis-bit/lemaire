/* ------------------------------------------------------------------ */
/* Cart line items                                                    */
/* ------------------------------------------------------------------ */

import { Button } from "@/components/ui/Button";
import { type CartItem } from "@/contracts/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

interface CartLinesProps {
  items: CartItem[];
  onRemove: (item: CartItem) => void;
  onQuantityChange: (item: CartItem, quantity: number) => void;
}

export function CartLines({
  items,
  onRemove,
  onQuantityChange,
}: CartLinesProps): React.ReactNode {
  return (
    <div className="flex flex-column gap-4">
      {items.map((item) => (
        <div
          key={`${item.productId}-${item.variantId ?? ""}`}
          className={cn(
            "flex items-center justify-between gap-4 border-b border-hairline pb-4",
            item.imageUrl ? "gap-6" : undefined,
          )}
        >
          {item.imageUrl && (
            <img
              src={item.imageUrl}
              alt=""
              className="w-16 h-20 object-cover border border-hairline"
              aria-hidden="true"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-ink font-medium">{item.name}</p>
            {item.variantId && (
              <p className="text-xs text-ink-muted">Variant {item.variantId}</p>
            )}
            <p className="text-ink-deep">
              {formatPrice(item.price * item.quantity, {
                currency: item.currency,
              })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                onQuantityChange(item, Math.max(1, item.quantity - 1))
              }
              disabled={item.quantity <= 1}
              aria-label={`Decrease ${item.name}`}
            >
              −
            </Button>
            <span className="w-8 text-center text-ink-deep font-mono">
              {item.quantity}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onQuantityChange(item, item.quantity + 1)}
              aria-label={`Increase ${item.name}`}
            >
              +
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onRemove(item)}
              aria-label={`Remove ${item.name}`}
            >
              <span className="visually-hidden">Remove</span>
              <span aria-hidden="true">×</span>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

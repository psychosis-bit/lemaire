/* ------------------------------------------------------------------ */
/* AddToCartForm                                                      */
/* ------------------------------------------------------------------ */
/* Quantity control, stock pre-flight and add-to-cart. Cart state is   */
/* owned by Builder 4's cart store (useCart) — this form only        */
/* triggers addItem, validates stock with checkVariantAddability, and  */
/* opens the real cart drawer on success.                              */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/features/commerce/useCart";
import { CartDrawer } from "@/features/commerce/CartDrawer";
import { FREE_SHIPPING_THRESHOLD } from "@/features/commerce/shippingEstimator";
import { type Product, type ProductVariant } from "@/contracts/types";
import {
  checkVariantAddability,
  primaryMedia,
  variantPrice,
} from "../lib/catalog";

interface AddToCartFormProps {
  product: Product;
  variant: ProductVariant | null;
  onAdded?: () => void;
}

export function AddToCartForm({
  product,
  variant,
  onAdded,
}: AddToCartFormProps): React.ReactNode {
  const { addItem } = useCart();
  const [quantity, setQuantity] = React.useState<number>(1);
  const [status, setStatus] = React.useState<"idle" | "adding" | "added">(
    "idle",
  );
  const [error, setError] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);
  const resetTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetTimer.current !== null) {
        window.clearTimeout(resetTimer.current);
      }
    };
  }, []);

  // Keep quantity valid when the selected variant changes.
  React.useEffect(() => {
    setQuantity(1);
    setError(null);
  }, [variant?.id]);

  const maxQuantity = variant ? variant.stock : 0;
  const available = variant ? variant.stock : 0;

  const setQuantityValue = (next: number) => {
    setError(null);
    if (!Number.isFinite(next) || next < 1) return;
    setQuantity(Math.min(Math.floor(next), Math.max(1, maxQuantity)));
  };

  const handleDecrement = () => {
    if (quantity <= 1) return;
    setError(null);
    setQuantity(quantity - 1);
  };

  const handleIncrement = () => {
    if (quantity >= maxQuantity) return;
    setError(null);
    setQuantity(quantity + 1);
  };

  const handleQuantityChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setError(null);
    setQuantityValue(Number(event.currentTarget.value) || 1);
  };

  const handleAdd = () => {
    if (!variant) return;
    setError(null);
    const stock = checkVariantAddability(variant, quantity);
    if (!stock.ok) {
      setError(
        `Only ${stock.available} ${stock.available === 1 ? "piece left" : "pieces left"} in stock.`,
      );
      return;
    }
    setStatus("adding");
    const image = primaryMedia(product);
    try {
      addItem(
        product.id,
        variant.id,
        {
          name: variant.name,
          price: variantPrice(product, variant),
          imageUrl: image?.url,
        },
        quantity,
      );
      setStatus("added");
      setDrawerOpen(true);
      onAdded?.();
      if (resetTimer.current !== null) {
        window.clearTimeout(resetTimer.current);
      }
      resetTimer.current = window.setTimeout(() => {
        setStatus("idle");
        resetTimer.current = null;
      }, 1500);
    } catch (err) {
      setStatus("idle");
      setError(
        err instanceof Error ? err.message : "Unable to add to cart.",
      );
    }
  };

  const soldOut = variant ? variant.stock <= 0 || !variant.active : true;

  return (
    <section className="flex flex-col gap-4" aria-label="Add to cart">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="eyebrow">Quantity</span>
          <div className="flex h-11 items-center border border-hairline bg-ground-chalk/40">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1 || soldOut}
              onClick={handleDecrement}
              className="flex h-full w-10 items-center justify-center text-base text-ink transition-colors hover:bg-ground-chalk disabled:pointer-events-none disabled:opacity-30"
            >
              −
            </button>
            <input
              type="number"
              aria-label="Quantity"
              value={quantity}
              min="1"
              max={maxQuantity || undefined}
              onChange={handleQuantityChange}
              onBlur={(event) =>
                setQuantityValue(Number(event.currentTarget.value) || 1)
              }
              className="h-full w-11 border-x border-hairline bg-transparent text-center text-sm font-medium text-ink-deep outline-none [appearance:textfield] focus:bg-ground-chalk/60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= maxQuantity || soldOut}
              onClick={handleIncrement}
              className="flex h-full w-10 items-center justify-center text-base text-ink transition-colors hover:bg-ground-chalk disabled:pointer-events-none disabled:opacity-30"
            >
              +
            </button>
          </div>
        </div>
        <span
          className={cn(
            "text-[10px] font-semibold uppercase tracking-[0.22em]",
            soldOut ? "text-accent" : "text-ink-muted",
          )}
        >
          {available === 0 ? "Out of stock" : `Only ${available} left`}
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className="border-l-2 border-accent pl-3 text-xs font-medium leading-relaxed text-accent"
        >
          {error}
        </p>
      )}

      <Button
        variant="default"
        size="lg"
        className="group w-full"
        disabled={soldOut || status === "adding"}
        onClick={handleAdd}
      >
        {status === "adding" ? (
          <>Adding…</>
        ) : status === "added" ? (
          <>Added to cart ✓</>
        ) : soldOut ? (
          <>Sold out</>
        ) : (
          <>
            Add to cart
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-500 group-hover:translate-x-1"
            >
              →
            </span>
          </>
        )}
      </Button>

      <p className="text-[10px] leading-relaxed tracking-[0.04em] text-ink-faint">
        Complimentary standard delivery on orders over{" "}
        {formatPrice(FREE_SHIPPING_THRESHOLD, { currency: product.currency })}.
        Taxes and delivery confirmed at checkout.
      </p>

      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </section>
  );
}

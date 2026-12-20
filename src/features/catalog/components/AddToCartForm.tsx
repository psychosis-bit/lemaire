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
import { useToast } from "@/components/ui/Toast";
import { useCart } from "@/features/commerce/useCart";
import { CartDrawer } from "@/features/commerce/CartDrawer";
import { type Product, type ProductVariant } from "@/contracts/types";
import { checkVariantAddability, primaryMedia, variantPrice } from "../lib/catalog";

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
  const { add: addToast } = useToast();
  const [quantity, setQuantity] = React.useState<number>(1);
  const [status, setStatus] = React.useState<"idle" | "adding" | "added">(
    "idle",
  );
  const [error, setError] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);

  const maxQuantity = variant ? variant.stock : 0;
  const available = variant ? variant.stock : 0;

  const setQuantityValue = (next: number) => {
    setError(null);
    if (!Number.isFinite(next) || next < 1) return;
    setQuantity(Math.min(next, maxQuantity));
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

  const handleQuantityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
      addToast({
        title: "Added to cart",
        description: `${variant.name} × ${quantity}`,
        duration: 4000,
      });
      setStatus("added");
      setDrawerOpen(true);
      onAdded?.();
      setTimeout(() => setStatus("idle"), 1500);
    } catch (err) {
      setStatus("idle");
      setError(
        err instanceof Error ? err.message : "Unable to add to cart.",
      );
    }
  };

  const soldOut = variant ? variant.stock <= 0 || !variant.active : true;

  return (
    <section className="flex flex-column gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={quantity <= 1 || soldOut}
          onClick={handleDecrement}
          className={cn(
            "h-10 w-10 border border-hairline text-ink text-sm font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors",
          )}
        >
          −
        </button>
        <input
          type="number"
          value={quantity}
          min="1"
          max={maxQuantity || undefined}
          onChange={handleQuantityChange}
          onBlur={(event) => setQuantityValue(Number(event.currentTarget.value) || 1)}
          className="h-10 w-16 border border-hairline text-center text-ink text-sm font-medium"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={quantity >= maxQuantity || soldOut}
          onClick={handleIncrement}
          className={cn(
            "h-10 w-10 border border-hairline text-ink text-sm font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors",
          )}
        >
          +
        </button>
        <span className="text-ink-muted text-sm flex-shrink-0">
          {available === 0 ? "Out of stock" : `Only ${available} left`}
        </span>
      </div>

      {error && (
        <p className="text-[11px] text-accent font-medium">{error}</p>
      )}

      <Button
        variant="default"
        className="w-full"
        disabled={soldOut || status === "adding"}
        onClick={handleAdd}
      >
        {status === "adding" ? (
          <>Adding…</>
        ) : status === "added" ? (
          <>Added ✓</>
        ) : soldOut ? (
          <>Sold out</>
        ) : (
          <>Add to cart</>
        )}
      </Button>

      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </section>
  );
}

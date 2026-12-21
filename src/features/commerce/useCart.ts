/* ------------------------------------------------------------------ */
/* Cart React bindings                                                */
/* ------------------------------------------------------------------ */

import { useCallback, useEffect, useState } from "react";
import { type CartState } from "../../contracts/types";
import { CartStore, type StorageLike } from "./cartStore";
import { useToast } from "../../components/ui/Toast";

function browserStorage(): StorageLike | undefined {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Storage can be blocked (private mode/sandboxed frames); cart still
    // works in memory for the current session.
  }
  return undefined;
}

/** Singleton, localStorage-persisted cart store. */
export const cartStore = new CartStore({ storage: browserStorage() });

export interface CartHook {
  state: CartState;
  addItem: (
    productId: string,
    variantId: string | undefined,
    snapshot: { name: string; price: number; imageUrl?: string },
    quantity?: number,
  ) => void;
  setQuantity: (
    productId: string,
    variantId: string | undefined,
    quantity: number,
  ) => void;
  removeItem: (productId: string, variantId?: string) => void;
  clear: () => void;
  getEstimate: () => ReturnType<CartStore["getEstimate"]>;
  isEmpty: boolean;
}

export function useCart(): CartHook {
  const [state, setState] = useState<CartState>(cartStore.getState());
  const { add: addToast } = useToast();

  useEffect(() => {
    return cartStore.subscribe(setState);
  }, []);

  const addItem = useCallback(
    (
      productId: string,
      variantId: string | undefined,
      snapshot: { name: string; price: number; imageUrl?: string },
      quantity = 1,
    ) => {
      try {
        cartStore.addItem(productId, variantId, snapshot, quantity);
      } catch (error) {
        addToast({
          title: "Could not add to cart",
          description: error instanceof Error ? error.message : "Unexpected error",
          variant: "destructive",
        });
      }
    },
    [addToast],
  );

  const setQuantity = useCallback(
    (productId: string, variantId: string | undefined, quantity: number) => {
      try {
        cartStore.setQuantity(productId, variantId, quantity);
      } catch (error) {
        addToast({
          title: "Could not update quantity",
          description: error instanceof Error ? error.message : "Unexpected error",
          variant: "destructive",
        });
      }
    },
    [addToast],
  );

  const removeItem = useCallback(
    (productId: string, variantId?: string) => {
      try {
        cartStore.removeItem(productId, variantId);
      } catch (error) {
        addToast({
          title: "Could not remove item",
          description: error instanceof Error ? error.message : "Unexpected error",
          variant: "destructive",
        });
      }
    },
    [addToast],
  );

  const clear = useCallback(() => {
    try {
      cartStore.clear();
    } catch (error) {
      addToast({
        title: "Could not clear cart",
        description: error instanceof Error ? error.message : "Unexpected error",
        variant: "destructive",
      });
    }
  }, [addToast]);

  return {
    state,
    addItem,
    setQuantity,
    removeItem,
    clear,
    getEstimate: cartStore.getEstimate.bind(cartStore),
    isEmpty: state.items.length === 0,
  };
}

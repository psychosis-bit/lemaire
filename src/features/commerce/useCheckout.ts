/* ------------------------------------------------------------------ */
/* Checkout React binding                                             */
/* ------------------------------------------------------------------ */

import { useCallback, useState } from "react";
import { type CheckoutResult } from "../../contracts/types";
import { type CheckoutError } from "./checkoutService";
import { api } from "../../lib/commerceClient";
import { CheckoutService } from "./checkoutService";
import { paymentAdapter } from "./paymentAdapter";

let checkoutService: CheckoutService | null = null;

function getCheckoutService(): CheckoutService {
  if (!checkoutService) {
    checkoutService = new CheckoutService({ api, payment: paymentAdapter });
  }
  return checkoutService;
}

export interface CheckoutHook {
  status: "idle" | "loading" | "success" | "error";
  error: CheckoutError | null;
  checkout: (payload: unknown) => Promise<CheckoutResult | null>;
  reset: () => void;
}

export function useCheckout(): CheckoutHook {
  const [status, setStatus] = useState<CheckoutHook["status"]>("idle");
  const [error, setError] = useState<CheckoutError | null>(null);

  const checkout = useCallback(
    async (payload: unknown): Promise<CheckoutResult | null> => {
      setStatus("loading");
      setError(null);
      try {
        const outcome = await getCheckoutService().checkout(payload);
        if (outcome.ok) {
          setStatus("success");
          return outcome.result;
        }
        setStatus("error");
        setError(outcome.error);
        return null;
      } catch (unexpected) {
        setStatus("error");
        setError({
          code: "server",
          message:
            unexpected instanceof Error
              ? unexpected.message
              : "Checkout failed unexpectedly.",
        });
        return null;
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
  }, []);

  return { status, error, checkout, reset };
}

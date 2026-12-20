/* ------------------------------------------------------------------ */
/* Payment provider adapter                                           */
/* ------------------------------------------------------------------ */
/* Defaults to explicit sandbox/test mode. Live mode is opt-in and      */
/* requires production credentials. Live payments are never faked when  */
/* credentials are absent.                                              */
/*                                                                    */
/* Production environment variables (server side only):               */
/*   LEMAIRE_PAYMENT_MODE=live                                        */
/*   LEMAIRE_PAYMENT_SECRET_KEY   = sk_live_...   (never VITE_*)       */
/*   LEMAIRE_PAYMENT_PUBLISHABLE_KEY = pk_live_...                   */
/*   LEMAIRE_PAYMENT_WEBHOOK_SECRET = whsec_...                      */
/*                                                                    */
/* Client side (Vite, safe to bundle — publishable key / mode only):   */
/*   VITE_PAYMENT_MODE            (defaults to "sandbox")              */
/*   VITE_PAYMENT_PUBLISHABLE_KEY = pk_live_... or pk_test_...         */
/*                                                                    */
/* Never prefix secret keys with VITE_: they would be embedded in the   */
/* client bundle.                                                       */
/* ------------------------------------------------------------------ */

import { type PaymentMode } from "../../contracts/types";
import { nodeEnv } from "../../lib/env";
import { uid } from "../../lib/uid";

export interface PaymentProviderConfig {
  mode?: PaymentMode;
  sandbox?: {
    /** Sandbox always settles unless set false. */
    settleImmediately?: boolean;
    /** Simulated provider latency in milliseconds. */
    delayMs?: number;
  };
  /** Server side only. Never bundle secret keys into the client. */
  live?: {
    secretKey?: string;
    publishableKey?: string;
    webhookSecret?: string;
  };
}

export interface PaymentIntent {
  id: string;
  clientSecret: string;
  mode: PaymentMode;
  amount: number;
  currency: string;
}

export interface PaymentResult {
  mode: PaymentMode;
  settled: boolean;
  clientSecret?: string;
  providerReference?: string;
  error?: { code: string; message: string };
}

export const LIVE_ENV_VARS = {
  server: [
    "LEMAIRE_PAYMENT_MODE=live",
    "LEMAIRE_PAYMENT_SECRET_KEY",
    "LEMAIRE_PAYMENT_PUBLISHABLE_KEY",
    "LEMAIRE_PAYMENT_WEBHOOK_SECRET",
  ] as const,
  client: [
    "VITE_PAYMENT_MODE=live",
    "VITE_PAYMENT_PUBLISHABLE_KEY",
  ] as const,
} as const;

function viteEnv(): {
  VITE_PAYMENT_MODE?: string;
  VITE_PAYMENT_PUBLISHABLE_KEY?: string;
} | undefined {
  return typeof import.meta !== "undefined"
    ? ((import.meta as {
          env?: { VITE_PAYMENT_MODE?: string; VITE_PAYMENT_PUBLISHABLE_KEY?: string };
      }).env ?? undefined)
    : undefined;
}

const NOT_CONFIGURED_MESSAGE =
  "Live payments are not configured. Payments default to sandbox/test mode. " +
  "Set LEMAIRE_PAYMENT_MODE=live with LEMAIRE_PAYMENT_SECRET_KEY (server) to " +
  "enable live payments. Live payments are never faked when credentials are absent.";

export class PaymentConfigurationError extends Error {
  readonly code = "payment_not_configured";
  readonly status = 402;

  constructor(message: string) {
    super(message);
    this.name = "PaymentConfigurationError";
  }
}

export class PaymentProviderAdapter {
  readonly mode: PaymentMode;
  /** Publishable key only — safe for client bundles. */
  readonly publishableKey: string | undefined;
  /** Secret key. Server side only; undefined on the client. */
  readonly secretKey: string | undefined;
  readonly sandbox: { settleImmediately: boolean; delayMs: number };
  private readonly isClient: boolean;

  constructor(config: PaymentProviderConfig = {}, options: { isClient?: boolean } = {}) {
    this.isClient = options.isClient ?? typeof window !== "undefined";
    const env = this.isClient ? viteEnv() : nodeEnv;
    const envMode = this.isClient
      ? env?.VITE_PAYMENT_MODE
      : (env as { LEMAIRE_PAYMENT_MODE?: string } | undefined)?.LEMAIRE_PAYMENT_MODE;

    this.mode = (config.mode ?? envMode ?? "sandbox") as PaymentMode;

    if (this.isClient) {
      // Client bundles only ever see the publishable key.
      this.publishableKey =
        viteEnv()?.VITE_PAYMENT_PUBLISHABLE_KEY ?? config.live?.publishableKey;
      this.secretKey = undefined;
    } else {
      this.secretKey =
        (env as { LEMAIRE_PAYMENT_SECRET_KEY?: string } | undefined)?.LEMAIRE_PAYMENT_SECRET_KEY ??
        config.live?.secretKey;
      this.publishableKey =
        (env as {
              LEMAIRE_PAYMENT_PUBLISHABLE_KEY?: string;
          } | undefined)?.LEMAIRE_PAYMENT_PUBLISHABLE_KEY ??
        config.live?.publishableKey;
    }

    this.sandbox = {
      settleImmediately: config.sandbox?.settleImmediately ?? true,
      delayMs: config.sandbox?.delayMs ?? 250,
    };

    // Deliberately not thrown here: construction must stay resilient so the
    // UI can render and show a clear error at payment time instead.
  }

  /** Create an adapter from the environment (sandbox unless opted into live). */
  static fromEnvironment(options?: { isClient?: boolean }): PaymentProviderAdapter {
    return new PaymentProviderAdapter({}, options);
  }

  /** True when live mode is active AND credentials are present. */
  isLiveReady(): boolean {
    return (
      this.mode === "live" &&
      (this.isClient ? !!this.publishableKey : !!this.secretKey)
    );
  }

  async createIntent(input: {
    amount: number;
    currency: string;
    metadata?: Record<string, unknown>;
  }): Promise<PaymentIntent> {
    if (this.mode === "live") {
      if (!this.isLiveReady()) {
        throw new PaymentConfigurationError(NOT_CONFIGURED_MESSAGE);
      }
      // Wire a real provider (Stripe, Adyen, …) here. A live integration is
      // intentionally not implemented: live settlements are never faked.
      throw new Error(
        "Live provider integration is not wired. Configure a real payment provider before enabling live mode.",
      );
    }

    // Sandbox: explicit test-mode simulation.
    await this.#delay(this.sandbox.delayMs);
    return {
      id: `pi_sandbox_${uid()}`,
      clientSecret: `cs_sandbox_${uid()}`,
      mode: "sandbox",
      amount: input.amount,
      currency: input.currency,
    };
  }

  async confirm(input: { intentId: string }): Promise<PaymentResult> {
    if (this.mode === "live") {
      if (!this.isLiveReady()) {
        throw new PaymentConfigurationError(NOT_CONFIGURED_MESSAGE);
      }
      throw new Error("Live provider integration is not wired.");
    }

    await this.#delay(this.sandbox.delayMs);
    return {
      mode: "sandbox",
      settled: this.sandbox.settleImmediately,
      providerReference: input.intentId,
    };
  }

  #delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/** Client-side adapter: sandbox unless VITE_PAYMENT_MODE=live is set. */
export const paymentAdapter = new PaymentProviderAdapter();

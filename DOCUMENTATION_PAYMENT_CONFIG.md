# LEMAIRE — Production Payment Configuration Documentation

## Overview

Payment handling is split between two files:

- `src/features/commerce/paymentAdapter.ts` — provider adapter (intent creation, confirmation, mode selection)
- `src/features/commerce/checkoutService.ts` — checkout orchestration (validation, stock checks, payment prep, order placement)

Both default to **sandbox/test mode**. Live payments are opt-in only.

## Environment Variables

### Server-side only (never VITE_ prefixed)

| Variable | Purpose | Example |
|----------|---------|---------|
| `LEMAIRE_PAYMENT_MODE` | Set to `live` to enable live payments | `live` |
| `LEMAIRE_PAYMENT_SECRET_KEY` | Live provider secret key (server only) | `sk_live_...` |
| `LEMAIRE_PAYMENT_PUBLISHABLE_KEY` | Live publishable key | `pk_live_...` |
| `LEMAIRE_PAYMENT_WEBHOOK_SECRET` | Live webhook signing secret | `whsec_...` |

**Never** prefix secret keys with `VITE_` — that would embed them in the client bundle.

### Client-side (Vite, safe to bundle — publishable key / mode only)

| Variable | Purpose | Default |
|----------|---------|---------|
| `VITE_PAYMENT_MODE` | Payment mode hint for client | `"sandbox"` |
| `VITE_PAYMENT_PUBLISHABLE_KEY` | Publishable key for client UI | — |

## How Mode Selection Works

`PaymentProviderAdapter` constructor (`paymentAdapter.ts:106-138`):

1. If `config.mode` is explicitly passed, it wins.
2. Otherwise, read from environment:
   - **Client:** `viteEnv()?.VITE_PAYMENT_MODE`
   - **Server:** `nodeEnv.LEMAIRE_PAYMENT_MODE`
3. Default: `"sandbox"` if nothing is configured.

`isLiveReady()` (`paymentAdapter.ts:146-151`):
- Returns `true` only when `mode === "live"` AND the appropriate key is present:
  - **Client:** `!!publishableKey`
  - **Server:** `!!secretKey`

## Security Properties (Verified)

| Property | Status | Evidence |
|----------|--------|----------|
| Secret key accessed only in server-side code | ✅ | `secretKey` set to `undefined` when `isClient === true` (line 119) |
| Secret key never in client bundle | ✅ | Client reads only `VITE_PAYMENT_PUBLISHABLE_KEY`; `secretKey = undefined` on client |
| Secret key never printed in logs | ✅ | No `console.log` or similar of `secretKey` anywhere in payment code |
| Sandbox is default when live config absent | ✅ | `mode = config.mode ?? envMode ?? "sandbox"` (line 113) |
| Live mode requires explicit configuration | ✅ | `LEMAIRE_PAYMENT_MODE=live` + `LEMAIRE_PAYMENT_SECRET_KEY` must both be set |
| Live payments never faked without credentials | ✅ | `createIntent`/`confirm` throw `PaymentConfigurationError` if not live-ready; throw "Live provider integration is not wired" otherwise |
| Payment success verified by trusted backend | ⚠️ | Sandbox settles explicitly; live integration is **not yet wired** (intentional — never fakes live settlements) |
| Failed/cancelled payments handled | ✅ | `checkoutService.ts` catches payment errors and returns structured `{ ok: false, error: { code: "payment", ... } }` outcomes |

## Sandbox Operation (Safe for Testing)

Sandbox mode is fully functional without any credentials:

- `createIntent` returns `{ id: "pi_sandbox_...", clientSecret: "cs_sandbox_...", mode: "sandbox" }` after a 250ms simulated delay.
- `confirm` returns `{ mode: "sandbox", settled: true, providerReference: intentId }`.
- `settleImmediately` defaults to `true` but can be set to `false` via `config.sandbox.settleImmediately`.
- Idempotency keys are supported (caller-supplied or auto-generated via `uid()`).
- Stock enforcement runs pre-flight and server-side at order time.

**To verify sandbox operation safely:**
1. Do not set `LEMAIRE_PAYMENT_MODE` or `VITE_PAYMENT_MODE` (defaults to sandbox).
2. Run `npm test` — checkout tests exercise the full sandbox happy path, idempotency, stock enforcement, and failure mapping.
3. Run `npm run e2e` — E2E tests exercise cart drawer and checkout mount points.

## Live Payment Activation (Production Only)

**Never activate live payments without explicit production configuration.**

### Deployment Steps

1. Obtain live credentials from your payment provider (Stripe, Adyen, etc.):
   - `sk_live_...` (secret key)
   - `pk_live_...` (publishable key)
   - `whsec_...` (webhook secret, if using webhooks)

2. Set server-side environment variables on your production host:
   ```
   LEMAIRE_PAYMENT_MODE=live
   LEMAIRE_PAYMENT_SECRET_KEY=sk_live_...
   LEMAIRE_PAYMENT_PUBLISHABLE_KEY=pk_live_...
   LEMAIRE_PAYMENT_WEBHOOK_SECRET=whsec_...
   ```

3. **Wire a real payment provider.** The adapter currently throws `"Live provider integration is not wired"` in `createIntent` and `confirm` when mode is live. You must implement the actual provider calls (Stripe PaymentIntents, etc.) before live payments can succeed.

4. Set client-side Vite variables (publishable key only — safe for bundle):
   ```
   VITE_PAYMENT_MODE=live
   VITE_PAYMENT_PUBLISHABLE_KEY=pk_live_...
   ```

5. Verify in a staging environment that:
   - `isLiveReady()` returns `true` on the server.
   - Checkout creates real payment intents.
   - Webhooks are received and order status transitions correctly.
   - Failed payments show structured error UI, not crashes.

## What Is NOT Implemented (Production Gaps)

| Gap | Impact |
|-----|--------|
| No real payment provider wired (Stripe, Adyen, etc.) | Live mode throws "Live provider integration is not wired" — cannot process real payments yet |
| No webhook endpoint | `LEMAIRE_PAYMENT_WEBHOOK_SECRET` is documented but not consumed |
| No order status transitions from payment events | Orders are created but payment confirmation is not tied to order fulfillment |
| No PCI/DSS or SAQ documentation | Required before processing real card data |

## Never Do

- Never set `LEMAIRE_PAYMENT_SECRET_KEY` with a `VITE_` prefix.
- Never commit real payment credentials to version control.
- Never use real payment credentials for testing — sandbox only.
- Never activate `LEMAIRE_PAYMENT_MODE=live` without wiring a real provider first.

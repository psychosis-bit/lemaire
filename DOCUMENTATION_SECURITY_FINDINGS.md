# LEMAIRE — Security Configuration Findings

## Summary

This document records security-relevant findings from inspecting the LEMAIRE codebase. No credentials were exposed or invented. All findings are based on static inspection of source code.

## Verified Secure Properties

### 1. Payment Secret Isolation

**Status: ✅ Secure**

`src/features/commerce/paymentAdapter.ts` enforces strict client/server separation:

- `secretKey` is set to `undefined` when `isClient === true` (line 119).
- Client-side adapter (`paymentAdapter` default export at line 202) only ever sees `publishableKey`.
- Server-side `secretKey` is read exclusively from `nodeEnv.LEMAIRE_PAYMENT_SECRET_KEY` — never from `import.meta.env`.
- No `console.log`, `console.error`, or similar logging of `secretKey` anywhere in the payment code.
- `LIVE_ENV_VARS` constant (lines 58-69) explicitly separates `server` from `client` env vars.

### 2. No Client Bundle Secrets

**Status: ✅ Secure**

A grep for `VITE_` across the codebase confirms no secret keys use the Vite prefix. The only Vite-exposed payment variable is `VITE_PAYMENT_PUBLISHABLE_KEY` and `VITE_PAYMENT_MODE`, both of which are safe to bundle.

### 3. Sandbox Default

**Status: ✅ Secure**

Payment mode defaults to `"sandbox"` unless `LEMAIRE_PAYMENT_MODE=live` is explicitly set server-side. Live payments require both the mode flag AND `LEMAIRE_PAYMENT_SECRET_KEY`. Without credentials, live mode throws `PaymentConfigurationError` and never settles.

### 4. Checkout Error Handling

**Status: ✅ Secure**

`src/features/commerce/checkoutService.ts` catches all payment errors and returns structured `CheckoutError` objects with codes `"validation"`, `"stock"`, `"payment"`, or `"server"`. No raw error messages leak to the client. Stock enforcement runs both client-side (pre-flight) and server-side (at order time via API).

### 5. TypeScript Strict Mode

**Status: ✅ Secure**

`tsc --noEmit` passes cleanly with strict mode. No `any` types leak into payment or cart logic paths (server `router.ts` uses `any` for route handler params, but this is an infrastructure concern, not a payment data path).

## Issues Requiring Attention

### 1. Live Payment Provider Not Wired

**Severity: High** (blocks production live payments)

`paymentAdapter.ts:163-166` and `:185`:
```ts
throw new Error("Live provider integration is not wired. Configure a real payment provider before enabling live mode.");
```

Live mode throws unconditionally. A real provider (Stripe, Adyen, etc.) must be implemented before `LEMAIRE_PAYMENT_MODE=live` can function.

### 2. No Webhook Endpoint

**Severity: Medium**

`LEMAIRE_PAYMENT_WEBHOOK_SECRET` is documented in `paymentAdapter.ts` but no webhook route exists in `server/routes/`. Without webhooks, asynchronous payment events (capture, refund, dispute) cannot be processed.

### 3. Order Status Not Tied to Payment Events

**Severity: Medium**

Orders are created via `api.checkout()` but payment confirmation is not linked to order status transitions. A paid order remains in its initial status unless additional logic is added.

### 4. No PCI/DSS or SAQ Documentation

**Severity: Medium** (compliance requirement before live)

No documentation exists for PCI/DSS scope, SAQ eligibility, or card data handling. Required before processing real payment card data.

### 5. ESLint Warnings (Non-Critical)

**Severity: Low**

17 pre-existing warnings (0 errors):
- `server/index.ts`: unused eslint-disable directive
- `server/router.ts`: 3 `@typescript-eslint/no-explicit-any` warnings on route handler params
- `src/features/catalog/hooks/useCatalog.ts`: react-hooks/exhaustive-deps warning
- `src/node-shims.d.ts`: 10 `@typescript-eslint/no-explicit-any` warnings

None affect security or correctness, but the `any` types in server route handlers could be tightened.

## Recommendations

1. **Before go-live:** Wire a real payment provider (Stripe recommended) in `paymentAdapter.ts`.
2. **Before go-live:** Implement a webhook endpoint at `server/routes/webhooks.ts` to consume `LEMAIRE_PAYMENT_WEBHOOK_SECRET`.
3. **Before go-live:** Link payment confirmation to order status transitions in `checkoutService.ts`.
4. **Before go-live:** Produce PCI/DSS and SAQ documentation.
5. **Optional:** Tighten `any` types in `server/router.ts` and `src/node-shims.d.ts`.

## Credentials Statement

No real payment credentials were accessed, generated, or used during this review. All environment variable names are documented in source code comments; no values were disclosed.

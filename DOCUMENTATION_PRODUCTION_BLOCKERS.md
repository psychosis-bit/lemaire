# LEMAIRE — Remaining Production Blockers

This document lists items that must be resolved before production deployment with live payments. Items are ordered by severity.

## Blocker 1: Live Payment Provider Not Wired

**Severity: High** — blocks all live payment processing

**Location:** `src/features/commerce/paymentAdapter.ts` lines 163-166, 185

**Issue:** `createIntent()` and `confirm()` throw `"Live provider integration is not wired"` when `mode === "live"`. No real payment provider (Stripe, Adyen, etc.) is implemented.

**Impact:** Setting `LEMAIRE_PAYMENT_MODE=live` will cause checkout to fail at payment time. Live payments cannot be activated.

**Required action:** Implement real provider calls in `paymentAdapter.ts`:
- `createIntent`: call provider's payment intent API (e.g., Stripe PaymentIntents.create)
- `confirm`: confirm the intent via provider API or webhook confirmation
- Map provider errors to `PaymentResult.error` shape

**Sandbox status:** ✅ Fully functional without credentials. Safe for development and staging.

## Blocker 2: No Webhook Endpoint

**Severity: Medium** — blocks asynchronous payment event processing

**Location:** `server/routes/` — no webhook route exists

**Issue:** `LEMAIRE_PAYMENT_WEBHOOK_SECRET` is documented in `paymentAdapter.ts` but no webhook route consumes it. `server/routes/` contains: cart.ts, catalog.ts, orders.ts — no webhooks.ts.

**Impact:** Asynchronous payment events (capture, refund, failed payment, dispute) cannot be received or processed. Order status cannot be updated by the payment provider.

**Required action:** Create `server/routes/webhooks.ts` with:
- Webhook signature verification using `LEMAIRE_PAYMENT_WEBHOOK_SECRET`
- Event handlers for payment_intent.succeeded, payment_intent.payment_failed, etc.
- Order status updates keyed by provider reference or idempotency key

## Blocker 3: Order Status Not Tied to Payment Events

**Severity: Medium** — orders may remain in initial status after payment

**Location:** `src/features/commerce/checkoutService.ts` line 113, `server/routes/orders.ts`

**Issue:** `api.checkout()` creates an order, but payment confirmation (`payment.confirm()`) is not linked to order status transitions. The order is created before payment is confirmed, and no subsequent status update occurs on payment success/failure.

**Impact:** A customer may complete payment but the order remains in `"pending"` status indefinitely, or a failed payment may not be reflected.

**Required action:** After successful payment confirmation, call `api.updateOrderStatus(orderId, "paid")` (or equivalent) and map provider failures to order status `"cancelled"` or `"failed"`.

## Blocker 4: No PCI/DSS or SAQ Documentation

**Severity: Medium** — compliance requirement before processing real card data

**Issue:** No documentation exists for PCI/DSS scope, SAQ eligibility, card data handling, or data retention.

**Impact:** Cannot legally process real payment card data without compliance documentation.

**Required action:** Produce PCI/DSS scope documentation and determine SAQ eligibility before setting `LEMAIRE_PAYMENT_MODE=live`.

## Blocker 5: Missing Image Fallback

**Severity: Low** — visual degradation, not functional

**Location:** `src/features/home/sections/LookCard.tsx`, `src/features/catalog/components/ProductGrid.tsx`

**Issue:** Image components have no `onError` fallback. If a referenced file is missing from `public/media/`, the browser shows a broken image icon.

**Impact:** Poor user experience if media files are missing or renamed. The media-13 filename fix (em dash → hyphen) addressed one instance, but future additions could reintroduce the issue.

**Required action:** Add `onError` handlers to product and lookbook images that swap to a placeholder or hide the media block.

## Not Blockers (Informational)

| Item | Status | Notes |
|------|--------|-------|
| ESLint warnings | 17 warnings, 0 errors | Pre-existing, non-critical. `@typescript-eslint/no-explicit-any` in server/router.ts and node-shims.d.ts could be tightened. |
| Font asset verification | Not verified | `public/fonts/bodoni-moda-normal-400_900.woff2` and italic variant referenced in globals.css but not confirmed present. |
| `halftone` CSS class | Referenced in Entrance.tsx | May be undefined — verify CSS definition or remove class. |

## Credentials Statement

No real payment credentials were accessed, generated, stored, or used during this review. All environment variable names are documented in source code; no values were disclosed. Live payments must not be activated until Blocker 1 is resolved.

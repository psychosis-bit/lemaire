# LEMAIRE — Final Deployment Checklist

## Pre-Deployment (Code & Assets)

- [ ] `npm run build` passes cleanly (verified ✅)
- [ ] `npm run lint` has 0 errors (verified ✅)
- [ ] `npm test` passes 93/93 (verified ✅)
- [ ] `npm run e2e` passes 88/88 across 4 viewports (verified ✅)
- [ ] Media manifest filename fix applied (media-13 em dash → hyphen) ✅
- [ ] Verify all 18 image files present in `public/media/` ✅
- [ ] Verify `public/fonts/bodoni-moda-normal-400_900.woff2` exists
- [ ] Verify `public/fonts/bodoni-moda-italic-400_900.woff2` exists
- [ ] Verify `halftone` CSS class is defined (referenced in Entrance.tsx)
- [ ] Confirm `dist/` output is ready for static hosting

## Environment Variables

### Server-side (production host only)

- [ ] `LEMAIRE_PAYMENT_MODE` — set to `live` ONLY after live provider is wired
- [ ] `LEMAIRE_PAYMENT_SECRET_KEY` — `sk_live_...` from payment provider
- [ ] `LEMAIRE_PAYMENT_PUBLISHABLE_KEY` — `pk_live_...` from payment provider
- [ ] `LEMAIRE_PAYMENT_WEBHOOK_SECRET` — `whsec_...` from payment provider
- [ ] `VITE_API_BASE` — API base URL (defaults to `/api`)

### Client-side (Vite, safe to bundle)

- [ ] `VITE_PAYMENT_MODE` — defaults to `"sandbox"`; set to `live` only with server config
- [ ] `VITE_PAYMENT_PUBLISHABLE_KEY` — publishable key only, never secret

### Never do

- [ ] Never prefix `LEMAIRE_PAYMENT_SECRET_KEY` with `VITE_`
- [ ] Never commit real credentials to version control
- [ ] Never use real payment credentials for testing
- [ ] Never activate `LEMAIRE_PAYMENT_MODE=live` until Blocker 1 is resolved

## Production Blockers (Must Resolve Before Live)

- [ ] **Blocker 1:** Wire real payment provider in `src/features/commerce/paymentAdapter.ts`
- [ ] **Blocker 2:** Implement webhook endpoint in `server/routes/webhooks.ts`
- [ ] **Blocker 3:** Link payment confirmation to order status transitions
- [ ] **Blocker 4:** Produce PCI/DSS and SAQ documentation

## Recommended (Not Blockers)

- [ ] Add `onError` fallback to product/lookbook images for missing media
- [ ] Tighten `@typescript-eslint/no-explicit-any` in `server/router.ts` and `src/node-shims.d.ts`
- [ ] Add CI check that all `public/media/` files referenced in manifest exist on disk

## Sandbox Verification (Safe to Perform)

- [ ] Run `npm test` — checkout tests exercise full sandbox happy path
- [ ] Run `npm run e2e` — verifies all pages render without overflow
- [ ] Confirm `LEMAIRE_PAYMENT_MODE` is NOT set (defaults to sandbox)
- [ ] Confirm no `VITE_PAYMENT_MODE=live` in client env

## Go/No-Go Decision

| Criterion | Status |
|-----------|--------|
| TypeScript strict | ✅ PASS |
| Lint (0 errors) | ✅ PASS |
| Production build | ✅ PASS |
| Unit tests (93/93) | ✅ PASS |
| E2E tests (88/88, 4 viewports) | ✅ PASS |
| Media manifest (18 files verified) | ✅ PASS |
| Live payment provider wired | ❌ NOT DONE (Blocker 1) |
| Webhook endpoint | ❌ NOT DONE (Blocker 2) |
| Order status → payment linkage | ❌ NOT DONE (Blocker 3) |
| PCI/DSS + SAQ documentation | ❌ NOT DONE (Blocker 4) |

**Verdict:** Ready for **sandbox/staging deployment**. Not ready for **live payments** until Blockers 1–4 are resolved.

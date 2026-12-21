# LEMAIRE — Final Test Results

All tests were re-run after the media manifest filename fix (media-13: em dash → hyphen) to confirm no regressions.

## 1. TypeScript Strict Check

```
Command: tsc --noEmit
Result:  PASS (exit 0)
```

Strict mode passes cleanly. No type errors.

## 2. Production Build

```
Command: npm run build  (typecheck + vite build)
Result:  PASS (exit 0)
```

- 223 modules transformed
- Build output: `dist/`
- CSS: 96.26 kB (17.30 kB gzip)
- JS chunks: vendor (106.56 kB), gsap (70.94 kB), pages (90.42 kB), index (432.91 kB), plus feature chunks
- Two Rollup warnings about zod v4 comments — benign, do not affect output

## 3. Lint

```
Command: npx eslint --no-error-on-unmatched-pattern src tests server *.config.* eslint.config.mjs
Result:  0 errors, 17 warnings
```

All 5 previous unnecessary-escape errors fixed. Remaining 17 warnings are pre-existing and non-critical:
- 3 `@typescript-eslint/no-explicit-any` in `server/router.ts`
- 10 `@typescript-eslint/no-explicit-any` in `src/node-shims.d.ts`
- 1 unused eslint-disable in `server/index.ts`
- 1 react-hooks/exhaustive-deps in `src/features/catalog/hooks/useCatalog.ts`
- 1 eslint config file ignored warning

## 4. Unit Tests

```
Command: npm test
Result:  93/93 PASS, 0 FAIL
```

All 93 unit tests pass across:
- Catalog (products, filters, sorting, pagination, variants)
- Cart (CRUD, persistence, estimates, stock clamping)
- Checkout (validation, stock enforcement, idempotency, sandbox, live-mode rejection)
- Media manifest (reference mapping, URL resolution, schema validation)
- Payment adapter (sandbox/client isolation, live readiness)
- Shipping estimator (tiers, free shipping threshold)
- Home (lookbook looks, pointer cues)

## 5. E2E Tests (Playwright)

```
Command: npm run e2e
Result:  88/88 PASS, 0 FAIL
```

Tested across 4 viewports: desktop, laptop, tablet, mobile.

**Smoke tests (7 per viewport):** homepage branding, navigation, mount-point routes, skip link focus, cart drawer.
**Regression tests (2 per viewport):** collections API fallback, entrance viewport span.
**Viewport tests (15 per viewport):** horizontal overflow on /, /collections, /about, /contact, /cart at mobile/tablet/desktop resolutions.

All 88 tests pass with no horizontal overflow detected on any route at any viewport.

## Regression Summary

| Check | Before Fix | After Fix | Status |
|-------|-----------|-----------|--------|
| TypeScript | PASS | PASS | ✅ |
| Build | PASS | PASS | ✅ |
| Lint | 5 errors | 0 errors | ✅ |
| Unit tests | 93/93 | 93/93 | ✅ |
| E2E tests | 88/88 | 88/88 | ✅ |

The media-13 filename fix introduced zero regressions.

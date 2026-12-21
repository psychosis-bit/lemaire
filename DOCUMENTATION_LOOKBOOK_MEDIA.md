# LEMAIRE — Lookbook Asset Documentation

## Overview

`src/data/mediaManifest.ts` is the single source of truth for editorial imagery on the LEMAIRE site. It maps 18 physical image files in `public/media/` to contract-compliant `ProductMedia` entries used by the catalog, product detail pages, homepage hero, scroll exhibition, manifesto, and lookbook rail.

## Current Manifest State (Verified)

### Registered Files (18 entries, media-01 through media-18)

| # | File | Role | Size | Dimensions |
|---|------|------|------|------------|
| 01 | `download (40).jpg` | look | 44,997 B | 1200×1600 |
| 02 | `download (39).jpg` | look | 99,243 B | 1200×1600 |
| 03 | `download (38).jpg` | look | 48,048 B | 1200×1600 |
| 04 | `download (37).jpg` | alternate | 35,370 B | 1200×1600 |
| 05 | `QUA Summer '26.jpg` | detail | 45,009 B | 1200×1600 |
| 06 | `M C K E N N A.jpg` | primary | 59,194 B | 1200×1600 |
| 07 | `download (35).jpg` | look | 54,453 B | 1200×1600 |
| 08 | `Armani.jpg` | alternate | 46,256 B | 1200×1600 |
| 09 | `download (34).jpg` | primary | 52,159 B | 1200×1600 |
| 10 | `download (33).jpg` | primary | 61,607 B | 1200×1600 |
| 11 | `download (32).jpg` | look | 31,203 B | 1600×1000 |
| 12 | `download (31).jpg` | look | 38,046 B | 1200×1600 |
| 13 | `Minimalist Fashion Editorial - Strong Silhouette.jpg` | look | 33,311 B | 1200×1600 |
| 14 | `download (30).jpg` | primary | 47,762 B | 1200×1600 |
| 15 | `download (29).jpg` | primary | 50,735 B | 1200×1600 |
| 16 | `download (28).jpg` | look | 23,638 B | 1600×1066 |
| 17 | `Black dress editorial _ AI fashion mood.jpg` | look | 15,418 B | 1600×900 |
| 18 | `download (36).jpg` | look | 61,260 B | 1200×1600 |

All 18 files confirmed present in `public/media/`. File sizes in manifest match actual files.

### Roles Distribution
- **primary** (4): media-06, media-09, media-10, media-14 — hero/main product shots
- **detail** (1): media-05 — close-up fabric/detail shots
- **look** (12): media-01, 02, 03, 04, 07, 11, 12, 13, 15, 16, 17, 18 — editorial full looks
- **alternate** (2): media-04, media-08 — secondary angles

## Defect Found and Fixed

**Filename mismatch on media-13.**

The manifest referenced `Minimalist Fashion Editorial — Strong Silhouette.jpg` (with an **em dash** `—`) but the actual file on disk is `Minimalist Fashion Editorial - Strong Silhouette.jpg` (with a **hyphen** `-`).

**Fix applied:** `src/data/mediaManifest.ts` line 211 — changed em dash to hyphen so the URL resolves correctly. Without this fix, media-13 would 404 on every page that renders it (hero, collections grid, product detail, lookbook rail).

## How `publicMediaUrl()` Works

```ts
export function publicMediaUrl(publicPath: string): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return new URL(publicPath, window.location.origin).href;
  }
  return publicPath;
}
```

- **In the browser:** resolves `/media/<file>` against `window.location.origin`, so media works on any deployment domain (no localhost baked in).
- **At build time / in Node tests:** returns the relative path as-is, so no `localhost:5173` URLs are embedded in the client bundle.
- All 18 entries call `publicMediaUrl(publicMediaReferenceId(file))` at manifest construction time.

## MediaManifestVersion Behavior

- `MediaManifestVersion = 1 as const` — baked into the manifest schema via `z.literal(MediaManifestVersion)`.
- The manifest is validated with `MediaManifestSchema.parse(...)` at module load. Any structural change (wrong version, missing fields, duplicate entries) throws immediately at import time.
- Bumping the version requires updating `MediaManifestVersion` and any stored manifest data that references the old version.

## Adding, Replacing, and Removing Images Safely

### Adding a New Image

1. Place the image file in `public/media/`.
2. Add a new entry to `publicMediaDefinitions` in `src/data/mediaManifest.ts` with:
   - `file` — exact filename (case-sensitive, including spaces and apostrophes)
   - `role` — one of `"primary"`, `"detail"`, `"look"`, `"alternate"`
   - `width` / `height` — registered display dimensions
   - `alt` — descriptive alt text
   - `sizeBytes` — actual file size in bytes
   - `uploadedAt` — ISO 8601 timestamp
3. Update `MediaManifestVersion` if this is a breaking structural change.
4. Update the expected count comment/documentation if the 18-entry contract changes.
5. Run `npm test` and `npm run build` to verify the manifest parses and builds.

**Do not** change the expected media count (18) unless the actual manifest and project requirements are updated together. The fixture data (`src/data/fixtures.ts`) asserts `publicMedia.length === 18` at import time and will throw if the count changes.

### Replacing an Existing Image

1. Overwrite the file in `public/media/` with the same filename.
2. Update `sizeBytes`, `width`, `height`, and `alt` in `publicMediaDefinitions` to match the new file.
3. Run `npm test` and `npm run build` to verify.

### Removing an Image

1. Remove the entry from `publicMediaDefinitions` in `src/data/mediaManifest.ts`.
2. Remove any fixture references to that media ID in `src/data/fixtures.ts`.
3. Update the expected count (18) downward and update all dependent tests/fixtures.
4. Run `npm test` and `npm run build` to verify.

### Missing Asset Handling

- If a referenced file is missing from `public/media/`, the browser will show a broken image (404) at runtime. There is no graceful fallback image in the current components.
- The manifest itself validates structure but does **not** verify that files exist on disk at build time.
- **Recommendation:** add a pre-build asset existence check in CI, or handle `onError` on `` tags to show a placeholder.

## Runtime URL Resolution Summary

| Context | URL Form | Example |
|---------|----------|---------|
| Browser (production) | `https://<domain>/media/<file>` | `https://lemaire.example/media/download (33).jpg` |
| Browser (dev) | `http://localhost:5173/media/<file>` | `http://localhost:5173/media/M C K E N N A.jpg` |
| Build time / Node tests | `/media/<file>` (relative) | `/media/Armani.jpg` |

No `VITE_` or `localhost` URLs are baked into the client bundle.

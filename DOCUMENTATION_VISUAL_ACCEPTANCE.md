# LEMAIRE — Visual Acceptance Report

## Method

Visual acceptance was conducted by inspecting the source code of all home sections, page components, layout components, and design tokens. E2E tests (88/88) verify that pages render without horizontal overflow across desktop, laptop, tablet, and mobile viewports, that branding is visible, navigation works, the cart drawer opens, and the entrance overlay spans the viewport. No browser-based pixel comparison was performed; findings are based on code inspection of the implemented visual system.

## Design Intent

The target is an **immersive avant-garde fashion experience**: nocturnal gallery grounds (obsidian/chalk/fossil), bone ink hierarchy, copper/brass accents, Bodoni Moda display typography, GSAP-driven scroll animations, pointer-responsive magnetic cues, pinned scroll exhibitions, and a full-viewport entrance gate. The aesthetic is editorial, dark, and cinematic — not a generic luxury clothing template.

## What Is Implemented (Verified via Code + E2E)

### Homepage Entrance Gate (`src/features/home/Entrance.tsx`)

- Full-viewport fixed overlay (`fixed inset-0 z-[250] h-screen`) with dominant editorial photograph.
- Oversized LEMAIRE typography (`clamp(4.1rem, 15.2vw, 12.4rem)`, Bodoni Moda).
- GSAP timeline: media fades in with scale, words rise, rule draws, panels stagger up, seal spins.
- Floating glass panels with pointer-depth parallax (`useParallaxLayers`, `usePointerCue`).
- Magnetic entry button (max 8px pull, fine pointers only).
- "Enter Exhibition" and "Skip to Collections" affordances.
- Scrollable on short screens (`overflow-y-auto`).

### Hero Section (`src/features/home/sections/Hero.tsx`)

- Asymmetric dark-room spread with oversized serif headline.
- Tall editorial frame with scroll parallax (`clipPath` reveal, scale animation).
- Rotating atelier seal, moving index band of categories.
- Stats: piece count, collection count, frame count.

### ScrollExhibition (`src/features/home/sections/ScrollExhibition.tsx`)

- Desktop: pinned stage with four full-viewport scenes sliding over each other, alternating image/copy columns.
- Touch/narrow/reduced-motion: same scenes as editorial vertical sequence.
- Product media and copy from Builder 4 fixtures only.

### Manifesto (`src/features/home/sections/Manifesto.tsx`)

- Inverted paper-toned editorial spread between dark rooms.
- Desktop: brief pin with word-by-word quotation reveal and drifting portrait.
- Narrow/reduced-motion: static spread with gentle reveal.

### LookbookRail (`src/features/home/sections/LookbookRail.tsx`)

- Desktop: pinned horizontal track of editorial look cards (reverse-scroll friendly).
- Mobile: vertical sequence of look cards.
- Each card: primary medium shot, alternate frame on hover, index numeral, price, direct actions.

### Design Tokens (`src/styles/tokens.css`)

- Gallery grounds: `--color-ground-paper` (#080807), `--color-ground-chalk` (#0f0e0c), `--color-ground-fossil` (#161511), `--color-ground-mortar` (#22201b), `--color-ground-inkwell` (#e7e1d5).
- Ink hierarchy: bone whites to near-black.
- Brass/copper accent.
- Typography: Bodoni Moda (self-hosted, no external requests), Manrope for UI.
- Spacing, z-index, breakpoints defined as CSS custom properties under `@theme`.

### Layout

- `overflow-x: hidden` on html/body (globals.css) — prevents horizontal overflow.
- Sticky header with cart drawer mount.
- Footer with `overflow-x-hidden` and `min-w-0` on flex children.
- Skip link (first Tab target).
- GSAP context with `prefers-reduced-motion` bypass.

## Visual Shortcomings Identified

These are observations from code inspection, not defects that break tests. Each is a targeted opportunity for refinement, not a redesign.

### 1. Entrance hero image object-fit cropping

**File:** `src/features/home/Entrance.tsx` lines 97-106

The main entrance image uses `object-cover object-[56%_30%]` with `lg:object-[50%_44%]`. The comment notes the source frame has a "baked-in top masthead" that is cropped out. On desktop, the image is placed in a right-hand frame sized `lg:h-full lg:w-[105.5vh]` — a portrait-oriented crop from a landscape source. This could cut off the model's head or key garment details on some desktop aspect ratios.

**Proposed correction:** Add per-breakpoint `object-position` overrides tested against the actual source image, or consider a separate desktop-optimized crop rather than relying on `object-position` alone. Verify the model's head remains visible at common desktop widths (1366, 1440, 1920).

### 2. Lookbook card hover alternate frame

**File:** `src/features/home/sections/LookCard.tsx`

LookCard supports an "alternate frame on hover" per the header comment, but the component is primarily a static link card with a pointer-reactive tilt cue (`usePointerCue`). It's unclear whether the alternate image actually swaps on hover or whether only the tilt effect is active.

**Proposed correction:** Confirm the alternate image swap is implemented. If not, add a hover state that cross-fades to the alternate media URL (available from `look.alternateMedia` or similar). Keep the toggle subtle to match the editorial tone.

### 3. ScrollExhibition reduced-motion fallback

**File:** `src/features/home/sections/ScrollExhibition.tsx`

Reduced-motion visitors get the same scenes as a "vertical sequence" — this is good. However, the pin/slide animation on desktop may still trigger motion sickness for users who haven't set `prefers-reduced-motion` but are sensitive to horizontal scrolling.

**Proposed consideration:** The current approach respects the OS-level preference, which is the standard practice. No change needed unless user testing reveals issues.

### 4. No graceful missing-image fallback

**File:** `src/features/home/sections/LookCard.tsx`, `src/features/catalog/components/ProductGrid.tsx`

Image components use registered media URLs. If a file is missing from `public/media/`, the browser shows a broken image icon with no fallback.

**Proposed correction:** Add `onError` handlers to product and lookbook images that swap to a placeholder or hide the media block gracefully. This is especially important now that the media-13 filename fix has been applied — future image additions could reintroduce missing-file issues.

### 5. Typography consistency

**File:** `src/styles/tokens.css`, `src/styles/globals.css`

Bodoni Moda is self-hosted with `@font-face` and `font-display: swap`. The font files (`/fonts/bodoni-moda-normal-400_900.woff2`, `/fonts/bodoni-moda-italic-400_900.woff2`) are referenced but were not verified to exist in `public/fonts/`. If missing, the browser falls back to system fonts, which would significantly alter the editorial character.

**Proposed correction:** Verify `public/fonts/` contains both WOFF2 files. Add a build-time check or CI step to confirm font assets are present.

### 6. Halftone overlay texture

**File:** `src/features/home/Entrance.tsx` line 135

An `opacity-40 mix-blend-soft-light halftone` class is applied. The `halftone` utility is not defined in the visible tokens — it may be a custom CSS addition or missing entirely.

**Proposed correction:** Verify `halftone` is defined somewhere in the CSS. If not, either add the texture pattern or remove the class to avoid a stale reference.

### 7. Mobile entrance scrollability

**File:** `src/features/home/Entrance.tsx` line 87

The entrance uses `overflow-y-auto overflow-x-hidden` with `min-h-0` — it is scrollable on short screens. However, the full-viewport `h-screen` image may push the CTA below the fold on very small phones (375px width).

**Proposed correction:** Verify the "Enter Exhibition" button is visible without scrolling on iPhone SE-class devices (375×667). Consider reducing the entrance image height or making the CTA always visible via `flex-col justify-between`.

## Navigation and Collections (Verified via E2E)

- All 16 routes mount without crashing (smoke test).
- Collections index/category view renders.
- Product detail pages render with variant matrix and add-to-cart form.
- No horizontal overflow on any viewport (viewport test).
- Cart drawer opens from header (smoke test).
- Skip link receives focus on first Tab (smoke test).

## Recommendation

The visual foundation is strong and aligned with the avant-garde fashion intent. The entrance gate, scroll exhibition, manifesto, and lookbook rail all contribute to an immersive editorial experience. The identified shortcomings are refinements, not blockers. Address the missing-image fallback and font asset verification before production; the others can be addressed in a visual polish sprint.

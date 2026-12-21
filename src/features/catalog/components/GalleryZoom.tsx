/* ------------------------------------------------------------------ */
/* GalleryZoom                                                        */
/* ------------------------------------------------------------------ */
/* Immersive product gallery: a tall main frame with slow zoom,        */
/* numbered thumbnail rail and a full-bleed inspection lightbox with   */
/* previous / next navigation. Works in an "editorial" page mode and   */
/* a tighter "compact" quick-view mode.                                */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";
import { Modal } from "@/components/ui/Modal";
import { type ProductMedia } from "@/contracts/types";

interface GalleryZoomProps {
  media: ProductMedia[];
  variantMediaIds?: string[];
  onMediaChange?: (media: ProductMedia) => void;
  /** Tighter spacing and smaller chrome, used inside QuickView. */
  compact?: boolean;
}

export function GalleryZoom({
  media,
  variantMediaIds,
  onMediaChange,
  compact = false,
}: GalleryZoomProps): React.ReactNode {
  const [zoomIndex, setZoomIndex] = React.useState<number | null>(null);
  const [currentId, setCurrentId] = React.useState<string | null>(null);

  const orderedMedia = React.useMemo(() => {
    if (!variantMediaIds || variantMediaIds.length === 0) return media;
    const linked = variantMediaIds
      .map((id) => media.find((item) => item.id === id))
      .filter((item): item is ProductMedia => item !== undefined);
    return linked.length > 0 ? linked : media;
  }, [media, variantMediaIds]);

  const foundIndex = orderedMedia.findIndex((item) => item.id === currentId);
  const primaryIndex = Math.max(
    0,
    orderedMedia.findIndex((item) => item.role === "primary"),
  );
  const activeIndex = foundIndex >= 0 ? foundIndex : primaryIndex;
  const current: ProductMedia | undefined = orderedMedia[activeIndex];

  React.useEffect(() => {
    if (current && onMediaChange) onMediaChange(current);
  }, [current, onMediaChange]);

  if (!orderedMedia.length) return null;

  const count = orderedMedia.length;
  const pad = (value: number): string => String(value).padStart(2, "0");
  const select = (index: number): void => {
    const item = orderedMedia[index];
    if (!item) return;
    setCurrentId(item.id);
  };
  const stepZoom = (direction: 1 | -1): void => {
    if (zoomIndex === null) return;
    const next = (zoomIndex + direction + count) % count;
    setZoomIndex(next);
    select(next);
  };

  const zoomMedia = zoomIndex !== null ? orderedMedia[zoomIndex] : undefined;

  return (
    <section className={cn("flex flex-col", compact ? "gap-3" : "gap-4 sm:gap-5")}>
      {/* Main frame */}
      <div
        className={cn(
          "group relative w-full cursor-zoom-in overflow-hidden bg-ground-fossil",
        )}
        onClick={() => current && setZoomIndex(activeIndex)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (current) setZoomIndex(activeIndex);
          }
        }}
        aria-label={`Inspect ${current?.alt ?? "product image"} in full screen`}
      >
        <div
          className={cn(
            "relative w-full overflow-hidden",
            compact ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[5/6]",
          )}
        >
          {current && (
            <img
              key={current.id}
              src={current.url}
              alt={current.alt ?? ""}
              width={current.width ?? undefined}
              height={current.height ?? undefined}
              className="h-full w-full object-cover object-center transition-transform duration-[1600ms] ease-[var(--ease-cinematic)] group-hover:scale-[1.04]"
              decoding="async"
              loading="eager"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-noir/70 via-noir/0 to-noir/25"
          />
        </div>

        {/* Inspect affordance */}
        <span className="glass-panel-soft absolute right-4 top-4 flex items-center gap-2 rounded-full px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-ivory/85 transition-colors duration-300 group-hover:border-accent/70 group-hover:text-ivory">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-3 w-3"
          >
            <path
              d="M12.5 3.5h4v4M7.5 16.5h-4v-4M16.5 3.5l-5.2 5.2M3.5 16.5l5.2-5.2"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className={compact ? "hidden sm:inline" : ""}>Inspect</span>
        </span>

        {/* Counter + role */}
        <span className="pointer-events-none absolute bottom-4 left-4 flex items-baseline gap-2 sm:bottom-5 sm:left-5">
          <span className="font-display text-2xl italic leading-none text-ivory sm:text-3xl">
            {pad(activeIndex + 1)}
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/55">
            / {pad(count)}
          </span>
        </span>
        <span className="pointer-events-none absolute bottom-4 right-4 hidden text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/65 sm:bottom-5 sm:right-5 sm:block">
          {current?.role ?? "look"} — {current?.type ?? "image"}
        </span>

        {/* Corner crop marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-8 w-8 border-l border-t border-ivory/40"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-8 w-8 border-b border-r border-ivory/40"
        />
      </div>

      {/* Thumbnail rail */}
      {count > 1 && (
        <div
          role="radiogroup"
          aria-label="Product images"
          className={cn(
            "no-scrollbar flex gap-2 overflow-x-auto",
            compact ? "pb-1" : "pb-2",
          )}
        >
          {orderedMedia.map((item, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={item.alt ?? `Image ${item.id}`}
                onClick={() => select(index)}
                className={cn(
                  "relative flex-shrink-0 overflow-hidden bg-ground-fossil transition-all duration-300",
                  compact ? "h-16 w-12" : "h-24 w-[72px] sm:h-28 sm:w-[84px]",
                  active
                    ? "opacity-100 ring-1 ring-ivory ring-offset-2 ring-offset-noir"
                    : "opacity-45 hover:opacity-90",
                )}
              >
                <img
                  src={item.url}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-1.5 font-mono text-[8px] tracking-[0.14em] text-ivory/85"
                >
                  {pad(index + 1)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      <Modal
        open={Boolean(zoomMedia)}
        onClose={() => setZoomIndex(null)}
        bare
        className="max-w-6xl"
      >
        {zoomMedia && (
          <div className="relative bg-noir">
            <div className="relative flex max-h-[80vh] items-center justify-center bg-black">
              <img
                src={zoomMedia.url}
                alt={zoomMedia.alt ?? ""}
                width={zoomMedia.width ?? undefined}
                height={zoomMedia.height ?? undefined}
                className="max-h-[80vh] w-full object-contain"
                decoding="async"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-hairline px-5 py-4 sm:px-7">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-brass">
                  {zoomMedia.role ?? "Image"} — {(zoomIndex ?? 0) + 1} / {count}
                </p>
                <p className="mt-1 truncate text-xs text-ink-muted sm:text-sm">
                  {zoomMedia.alt ?? "LEMAIRE archive image"}
                </p>
              </div>
              {count > 1 && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepZoom(-1)}
                    aria-label="Previous image"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink-deep transition-colors hover:border-ink-deep hover:bg-ink-deep hover:text-ground-paper"
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepZoom(1)}
                    aria-label="Next image"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink-deep transition-colors hover:border-ink-deep hover:bg-ink-deep hover:text-ground-paper"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

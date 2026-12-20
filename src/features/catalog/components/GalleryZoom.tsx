/* ------------------------------------------------------------------ */
/* GalleryZoom                                                        */
/* ------------------------------------------------------------------ */
/* Multi-angle product gallery: aspect-ratio locked main image with   */
/* thumbnail navigation and a click-to-zoom inspection modal.         */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";
import { Modal } from "@/components/ui/Modal";
import { type ProductMedia } from "@/contracts/types";
import { AspectImage } from "./AspectImage";

interface GalleryZoomProps {
  media: ProductMedia[];
  variantMediaIds?: string[];
  onMediaChange?: (media: ProductMedia) => void;
}

export function GalleryZoom({
  media,
  variantMediaIds,
  onMediaChange,
}: GalleryZoomProps): React.ReactNode {
  const [zoomMedia, setZoomMedia] = React.useState<ProductMedia | null>(null);

  const orderedMedia = React.useMemo(() => {
    if (!variantMediaIds || variantMediaIds.length === 0) return media;
    const linked = variantMediaIds
      .map((id) => media.find((item) => item.id === id))
      .filter((item): item is ProductMedia => item !== undefined);
    return linked.length > 0 ? linked : media;
  }, [media, variantMediaIds]);

  const primary = orderedMedia.find((item) => item.role === "primary");
  const [currentId, setCurrentId] = React.useState<string | null>(
    primary ? primary.id : orderedMedia[0]?.id ?? null,
  );
  const current = orderedMedia.find((item) => item.id === currentId);

  React.useEffect(() => {
    if (current && onMediaChange) onMediaChange(current);
  }, [current, onMediaChange]);

  const selectMedia = (item: ProductMedia) => {
    setCurrentId(item.id);
    setZoomMedia(null);
  };

  if (!orderedMedia.length) return null;

  return (
    <section className="flex flex-column gap-4">
      <div
        className={cn(
          "relative overflow-hidden border border-hairline bg-ground-chalk group cursor-pointer",
        )}
        onClick={() => current && setZoomMedia(current)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (current) setZoomMedia(current);
          }
        }}
        aria-label={`Inspect ${current?.alt ?? "product image"}`}
      >
        {current && (
          <AspectImage
            src={current.url}
            alt={current.alt ?? null}
            width={current.width ?? undefined}
            height={current.height ?? undefined}
            priority={current.role === "primary"}
            className="w-full transition-transform duration-300 group-hover:scale-105"
            pendingLabel="Reference media pending"
          />
        )}
        <span className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-none border border-hairline bg-ground-paper/95 text-ink text-xs" aria-hidden="true">
          🔍
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {orderedMedia.map((item) => {
          const active = item.id === currentId;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={item.alt ?? `Image ${item.id}`}
              onClick={() => selectMedia(item)}
              className={cn(
                "flex-shrink-0 border border-hairline rounded-none overflow-hidden transition-colors",
                active
                  ? "border-ink-deep shadow-sm"
                  : "bg-transparent hover:border-ink-faint",
              )}
            >
              <AspectImage
                src={item.url}
                alt={item.alt ?? null}
                width={item.width ?? undefined}
                height={item.height ?? undefined}
                className="h-20 w-16 object-cover object-center"
                pendingLabel=""
              />
            </button>
          );
        })}
      </div>

      {current && zoomMedia && (
        <Modal open={Boolean(zoomMedia)} onClose={() => setZoomMedia(null)}>
          <figure className="flex flex-column items-center gap-3">
            <AspectImage
              src={zoomMedia.url}
              alt={zoomMedia.alt ?? null}
              width={zoomMedia.width ?? undefined}
              height={zoomMedia.height ?? undefined}
              className="max-h-[60vh] w-auto object-contain"
              pendingLabel="Reference media pending"
            />
            {zoomMedia.alt && (
              <p className="text-ink-muted text-sm">{zoomMedia.alt}</p>
            )}
          </figure>
        </Modal>
      )}
    </section>
  );
}

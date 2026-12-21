/* ------------------------------------------------------------------ */
/* Lookbook card                                                      */
/* ------------------------------------------------------------------ */
/* An editorial frame for one fixture look: primary medium shot,       */
/* alternate frame on hover, index numeral, price and direct actions.  */
/* ------------------------------------------------------------------ */

import React from "react";
import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { uiEvents, productViewed } from "@/contracts/events";
import { Button } from "@/components/ui/Button";
import { usePointerCue } from "@/features/home/hooks/usePointerCue";
import type { Look } from "@/features/home/lib/looks";

export interface LookCardProps {
  look: Look;
  className?: string;
  index?: number;
  total?: number;
}

export function LookCard({
  look,
  className,
  index = 0,
  total,
}: LookCardProps): React.ReactNode {
  const imageRef = useRef<HTMLImageElement>(null);
  const viewRef = useRef<HTMLSpanElement>(null);
  const navigate = useNavigate();

  // 3D tilt on the image, magnetic pull (<= 8px) on the view button.
  // Both are disabled for coarse/touch pointers inside usePointerCue.
  usePointerCue(imageRef, { tilt: true, maxTilt: 3 });
  usePointerCue(viewRef, { magnetic: true, maxMagnet: 8 });

  const secondary = look.product.media.find(
    (item) => item.id !== look.media.id,
  );
  const number = String(index + 1).padStart(2, "0");
  const price = formatPrice(look.product.price, {
    currency: look.product.currency,
  });

  const publishView = (): void => {
    uiEvents.publish(
      productViewed({
        id: look.product.id,
        slug: look.product.slug,
        category: look.product.category,
        title: look.product.title,
      }),
    );
  };

  const handleView = (): void => {
    navigate(`/product/${look.product.slug}`);
    publishView();
  };

  return (
    <article
      data-look-card
      className={cn("group relative flex flex-col", className)}
    >
      <Link
        to={`/product/${look.product.slug}`}
        onClick={publishView}
        aria-label={`View ${look.product.title}`}
        className="relative block overflow-hidden bg-ground-fossil focus-visible:outline-offset-4"
      >
        <div className="aspect-[5/6] w-full overflow-hidden">
          <div className="relative h-full w-full transition-transform duration-[1400ms] ease-[var(--ease-cinematic)] group-hover:scale-[1.04]">
            <img
              ref={imageRef}
              src={look.media.url}
              alt={look.media.alt ?? look.product.title}
              width={look.media.width ?? undefined}
              height={look.media.height ?? undefined}
              className="h-full w-full object-cover object-center"
              loading="eager"
              decoding="async"
            />
            {secondary && (
              <img
                src={secondary.url}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                loading="lazy"
                decoding="async"
              />
            )}
          </div>
        </div>

        {/* Overlay chrome */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/0 to-noir/35"
        />
        <span className="glass-panel-soft absolute left-4 top-4 flex items-center gap-2 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/85">
          N° {number}
        </span>
        <span className="absolute right-4 top-4 text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/70">
          {look.product.category}
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-ivory/35 bg-noir/40 text-ivory backdrop-blur-md transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-noir"
        >
          ↗
        </span>
        <span className="absolute bottom-4 left-4 max-w-[70%] text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/70">
          {look.product.collection} — {look.product.subtitle ?? "Look"}
        </span>
      </Link>

      <div className="flex items-start justify-between gap-4 pt-4">
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-[1.12] tracking-[-0.01em] text-ivory xl:text-[1.4rem]">
            <Link
              to={`/product/${look.product.slug}`}
              onClick={publishView}
              className="transition-colors duration-300 hover:text-brass"
            >
              {look.product.title}
            </Link>
          </h3>
          <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
            {look.product.subtitle ?? "Archive"} · {look.product.collection}
          </p>
        </div>
        <span className="shrink-0 font-display text-lg leading-none text-brass">
          {price}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-hairline pt-3">
        <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-faint">
          {number}
          {total ? ` / ${String(total).padStart(2, "0")}` : ""}
        </span>
        <span ref={viewRef} className="inline-block">
          <Button variant="outline" size="sm" onClick={handleView}>
            View look
            <span aria-hidden="true">↗</span>
          </Button>
        </span>
      </div>
    </article>
  );
}

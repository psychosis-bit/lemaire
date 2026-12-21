/* ------------------------------------------------------------------ */
/* Lookbook card                                                      */
/* ------------------------------------------------------------------ */

import React from "react";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { uiEvents, productViewed } from "@/contracts/events";
import { Button } from "@/components/ui/Button";
import { usePointerCue } from "@/features/home/hooks/usePointerCue";
import type { Look } from "@/features/home/lib/looks";

export interface LookCardProps {
  look: Look;
  className?: string;
}

export function LookCard({ look, className }: LookCardProps): React.ReactNode {
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const viewRef = useRef<HTMLSpanElement>(null);
  const navigate = useNavigate();

  // 3D tilt on the image, magnetic pull (<= 8px) on the view button.
  // Both are disabled for coarse/touch pointers inside usePointerCue.
  usePointerCue(imageRef, { tilt: true, maxTilt: 4 });
  usePointerCue(viewRef, { magnetic: true, maxMagnet: 8 });

  const handleView = (): void => {
    navigate(`/product/${look.product.slug}`);
    uiEvents.publish(
      productViewed({
        id: look.product.id,
        slug: look.product.slug,
        category: look.product.category,
        title: look.product.title,
      }),
    );
  };

  return (
    <article
      ref={cardRef}
      className={cn(
        "group overflow-hidden border border-hairline bg-ground-chalk",
        className,
      )}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-ground-mortar">
        <img
          ref={imageRef}
          src={look.media.url}
          alt={look.media.alt ?? look.product.title}
          className="w-full h-full object-cover object-center"
          loading="eager"
          decoding="async"
        />
      </div>
      <div className="p-4">
        <h3 className="text-xl font-display text-balance">
          {look.product.title}
        </h3>
        {look.product.subtitle && (
          <p className="text-sm text-ink-muted">{look.product.subtitle}</p>
        )}
        <p className="text-base text-ink font-semibold">
          {formatPrice(look.product.price, { currency: look.product.currency })}
        </p>
        <span ref={viewRef} className="inline-block w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-4"
            onClick={handleView}
          >
            View look
          </Button>
        </span>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Entrance — immediate Skip / Enter Exhibition affordance            */
/* ------------------------------------------------------------------ */
/* Full-viewport landing gate: editorial typography on the left and    */
/* a hero image from the registered public/media manifest on the       */
/* right (stacked below typography on mobile).                         */
/* ------------------------------------------------------------------ */

import React from "react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { publicMedia, publicMediaByReference } from "@/data/mediaManifest";
import { usePointerCue } from "@/features/home/hooks/usePointerCue";

export interface EntranceProps {
  onEnter: () => void;
  onSkip: () => void;
}

const heroMedia =
  publicMediaByReference("/media/M C K E N N A.jpg") ?? publicMedia[0];

export function Entrance({ onEnter, onSkip }: EntranceProps): React.ReactNode {
  const enterRef = useRef<HTMLSpanElement>(null);

  // Magnetic pull on the entry button, capped at 8px. Disabled for
  // coarse/touch pointers inside usePointerCue.
  usePointerCue(enterRef, { magnetic: true, maxMagnet: 8 });

  return (
    <section
      aria-label="Entrance"
      className={cn(
        "fixed inset-0 z-[250] flex min-h-screen w-full flex-col overflow-y-auto bg-ground-paper",
        "lg:flex-row lg:overflow-hidden",
      )}
    >
      <div className="flex w-full shrink-0 flex-col justify-center px-6 py-10 sm:px-10 lg:h-full lg:w-[48%] lg:shrink lg:justify-between lg:px-16 lg:py-12">
        <p className="hidden text-xs font-medium uppercase tracking-[0.3em] text-ink-muted lg:block">
          The Exhibition — Archive &amp; Atelier
        </p>

        <div className="max-w-xl">
          <h1 className="mb-3 text-5xl font-display leading-none text-balance sm:text-6xl lg:text-7xl">
            LEMAIRE
          </h1>
          <h2 className="mb-6 text-3xl font-display leading-tight text-ink text-balance sm:text-4xl lg:text-5xl">
            Archive &amp; Atelier
          </h2>
          <p className="mb-8 max-w-md text-base leading-relaxed text-ink-muted sm:text-lg">
            Step into the exhibition. Essential silhouettes, cut for time.
          </p>

          <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
            <span ref={enterRef} className="inline-block w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto" onClick={onEnter}>
                Enter Exhibition
              </Button>
            </span>
            <div className="text-center sm:text-left">
              <p className="mb-1 text-xs text-ink-faint">
                Or go directly to the archive:
              </p>
              <Link
                to="/collections"
                onClick={(event) => {
                  event.preventDefault();
                  onSkip();
                }}
                className="text-sm text-ink-deep underline underline-offset-4 hover:text-accent"
              >
                Skip to Collections
              </Link>
            </div>
          </div>
        </div>

        <p className="hidden text-xs uppercase tracking-[0.3em] text-ink-faint lg:block">
          The Archive — Essential silhouettes
        </p>
      </div>

      <figure className="relative min-h-[300px] w-full flex-1 overflow-hidden border-t border-hairline bg-ground-fossil lg:h-full lg:min-h-0 lg:w-[52%] lg:flex-none lg:border-t-0 lg:border-l">
        <img
          src={heroMedia.url}
          alt={heroMedia.alt ?? "LEMAIRE editorial look"}
          width={heroMedia.width}
          height={heroMedia.height}
          className="h-full w-full object-cover object-center"
          decoding="async"
        />
      </figure>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Entrance — immediate Skip / Enter Exhibition affordance            */
/* ------------------------------------------------------------------ */

import React from "react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { usePointerCue } from "@/features/home/hooks/usePointerCue";

export interface EntranceProps {
  onEnter: () => void;
  onSkip: () => void;
}

export function Entrance({ onEnter, onSkip }: EntranceProps): React.ReactNode {
  const enterRef = useRef<HTMLSpanElement>(null);

  // Magnetic pull on the entry button, capped at 8px. Disabled for
  // coarse/touch pointers inside usePointerCue.
  usePointerCue(enterRef, { magnetic: true, maxMagnet: 8 });

  return (
    <section
      className={cn(
        "fixed inset-0 z-[250] flex flex-column items-center justify-center gap-6",
        "px-6 py-12 text-center bg-ground-paper w-full h-full",
      )}
      aria-label="Entrance"
    >
      <div className="max-w-sm">
        <h1 className="text-6xl font-display text-balance mb-2">
          LEMAIRE
        </h1>
        <h2 className="text-5xl font-display text-ink text-balance mb-8">
          Archive &amp; Atelier
        </h2>
        <p className="text-ink-muted leading-relaxed mb-10">
          Step into the exhibition. Essential silhouettes, cut for time.
        </p>
        <span ref={enterRef} className="inline-block w-full sm:w-auto">
          <Button size="lg" className="w-full" onClick={onEnter}>
            Enter Exhibition
          </Button>
        </span>
        <p className="mt-6 text-xs text-ink-faint">
          Or go directly to the archive:
        </p>
        <Link
          to="/collections"
          onClick={onSkip}
          className="text-ink-deep underline underline-offset-4 hover:text-accent"
        >
          Skip to Collections
        </Link>
      </div>
    </section>
  );
}

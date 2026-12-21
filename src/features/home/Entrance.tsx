/* ------------------------------------------------------------------ */
/* Entrance — cinematic after-hours gate                              */
/* ------------------------------------------------------------------ */
/* Full-viewport opening frame: a dominant editorial photograph,       */
/* oversized integrated LEMAIRE typography, layered floating glass     */
/* panels with pointer depth and a single clear way into the archive.  */
/* The spread still exposes the existing Enter Exhibition / Skip to    */
/* Collections affordances and is itself scrollable on short screens.  */
/* ------------------------------------------------------------------ */

import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { gsap, createLemaireContext, revertLemaireContext } from "@/lib/gsapSetup";
import { EDITORIAL } from "@/lib/editorialMedia";
import { usePointerCue } from "@/features/home/hooks/usePointerCue";
import { useParallaxLayers } from "@/features/home/hooks/useParallaxLayers";

export interface EntranceProps {
  onEnter: () => void;
  onSkip: () => void;
}

export function Entrance({ onEnter, onSkip }: EntranceProps): React.ReactNode {
  const rootRef = useRef<HTMLElement>(null);
  const enterRef = useRef<HTMLSpanElement>(null);

  // Magnetic pull on the entry button, capped at 8px. Disabled for
  // coarse/touch pointers inside usePointerCue.
  usePointerCue(enterRef, { magnetic: true, maxMagnet: 8 });

  // Pointer-driven depth for the floating glass panels (fine pointers only).
  useParallaxLayers(rootRef, { verticalRatio: 0.7 });

  useEffect(() => {
    if (!rootRef.current) return undefined;

    const ctx = createLemaireContext(rootRef.current, () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(
        ".entrance-media",
        { autoAlpha: 0, scale: 1.06, duration: 1.6, ease: "power2.out" },
        0,
      )
        .from(
          ".entrance-media img",
          { scale: 1.14, duration: 2.4, ease: "power2.out" },
          0,
        )
        .from(
          ".entrance-word",
          { yPercent: 118, duration: 1.35, ease: "power4.out" },
          0.2,
        )
        .from(
          ".entrance-rule",
          { scaleX: 0, transformOrigin: "left center", duration: 1.3 },
          0.45,
        )
        .from(
          ".entrance-fade",
          { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.08 },
          0.55,
        )
        .from(
          ".entrance-panel",
          { y: 46, autoAlpha: 0, scale: 0.94, duration: 1.1, stagger: 0.14 },
          0.75,
        )
        .from(
          ".entrance-seal",
          { autoAlpha: 0, scale: 0.7, duration: 1.1 },
          0.9,
        );
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Entrance"
      className="fixed inset-0 z-[250] flex h-screen w-full min-h-0 flex-col overflow-y-auto overflow-x-hidden bg-noir text-ivory"
    >
      {/* Dominant editorial image: the only <img> in the entrance; the
          small floating panels below are decorative CSS backgrounds. */}
      <div className="entrance-media pointer-events-none absolute inset-0 overflow-hidden">
        {/* The photograph sits full-bleed on portrait/tablet layouts. On
            desktop it is placed in its own right-hand frame sized from the
            viewport height (105.5vh) so the source frame's baked-in top
            masthead stays cropped out while the model's head clears the
            header at every desktop aspect ratio. */}
        <div className="absolute inset-0 overflow-hidden lg:inset-auto lg:right-0 lg:top-0 lg:h-full lg:w-[105.5vh]">
          <img
            src={EDITORIAL.longCoat.url}
            alt={EDITORIAL.longCoat.alt ?? "LEMAIRE editorial look"}
            width={EDITORIAL.longCoat.width ?? 1200}
            height={EDITORIAL.longCoat.height ?? 1600}
            className="h-full w-full object-cover object-[56%_30%] opacity-95 lg:object-[50%_44%]"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        {/* Cinematic top shadow: settles the source image's masthead into the
            after-hours darkness on portrait and tablet layouts, and gives
            the top meta row a quiet ground without dimming the portrait. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 lg:hidden"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(7,7,6,0.95) 0%, rgba(7,7,6,0.94) 13%, rgba(7,7,6,0.5) 17%, rgba(7,7,6,0) 23%)",
          }}
        />
        {/* Tone + legibility gradients, portrait (mobile) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,6,0.82)_0%,rgba(7,7,6,0.34)_30%,rgba(7,7,6,0.58)_58%,rgba(7,7,6,0.97)_92%)] lg:hidden"
        />
        {/* Tone + legibility gradients, landscape (desktop) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden lg:block lg:bg-[linear-gradient(90deg,#070706_0%,rgba(7,7,6,0.96)_26%,rgba(7,7,6,0.7)_40%,rgba(7,7,6,0.08)_64%,rgba(7,7,6,0.34)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden lg:block lg:bg-[linear-gradient(180deg,rgba(7,7,6,0.6)_0%,transparent_24%,transparent_72%,rgba(7,7,6,0.78)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-40 mix-blend-soft-light halftone"
        />
      </div>

      {/* Rotating seal — pure decoration, sits over the image on desktop. */}
      <div
        aria-hidden="true"
        className="entrance-seal pointer-events-none absolute right-[6%] top-[16%] z-[2] hidden h-32 w-32 items-center justify-center lg:flex xl:h-36 xl:w-36"
      >
        <svg viewBox="0 0 120 120" className="animate-seal-spin h-full w-full">
          <defs>
            <path
              id="entrance-seal-path"
              d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
            />
          </defs>
          <text
            fill="rgba(244,240,232,0.72)"
            fontSize="8.6"
            letterSpacing="3.25"
            style={{ fontFamily: "Manrope, sans-serif", fontWeight: 600 }}
          >
            <textPath href="#entrance-seal-path">
              LEMAIRE · PARIS · AFTER HOURS · N° 01 ·
            </textPath>
          </text>
        </svg>
        <span className="absolute h-1.5 w-1.5 rounded-full bg-brass" />
      </div>

      {/* Floating glass editorial panels (desktop / wide screens). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] hidden lg:block"
      >
        <div
          data-depth="26"
          className="absolute right-[7%] top-[27%] w-[196px] xl:right-[8%] xl:top-[25%] xl:w-[226px]"
        >
          <div className="entrance-panel">
            <div className="glass-panel rounded-[2px] p-2.5">
              <div
                className="aspect-[4/5] w-full bg-ground-fossil bg-cover"
                style={{
                  backgroundImage: `url("${EDITORIAL.asymmetricCoat.url}")`,
                  backgroundPosition: "center 20%",
                }}
              />
              <div className="flex items-center justify-between gap-3 px-1 pb-0.5 pt-3">
                <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/85">
                  Look N° 09
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] text-brass">
                  Outerwear
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          data-depth="42"
          className="absolute bottom-[20%] right-[29%] hidden w-[186px] xl:block"
        >
          <div className="entrance-panel">
            <div className="glass-panel rounded-[2px] p-2.5">
              <div className="flex items-center gap-3">
                <div
                  className="h-[76px] w-[60px] shrink-0 bg-ground-fossil bg-cover"
                  style={{
                    backgroundImage: `url("${EDITORIAL.pleatedTop.url}")`,
                    backgroundPosition: "center 28%",
                  }}
                />
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/85">
                    Detail N° 05
                  </p>
                  <p className="mt-1.5 font-display text-[15px] leading-tight text-ivory">
                    Pleated jersey
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-ivory/50">
                    Summer study
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          data-depth="14"
          className="absolute left-[43%] top-[13%] hidden xl:block"
        >
          <div className="entrance-panel">
            <p className="glass-panel-soft flex items-center gap-2.5 rounded-full px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/75">
              <span className="h-1 w-1 rounded-full bg-accent" />
              The archive in motion
            </p>
          </div>
        </div>
      </div>

      {/* Foreground composition */}
      <div className="relative z-10 flex min-h-full w-full flex-1 flex-col px-5 pb-6 pt-20 sm:px-8 sm:pb-8 sm:pt-24 lg:px-14 lg:pb-8 lg:pt-24 xl:px-20">
        {/* Top meta row */}
        <div className="flex items-start justify-between gap-6">
          <p className="entrance-fade eyebrow text-ivory/70">
            <span className="h-1 w-1 rounded-full bg-brass" />
            The Exhibition — Chapter 01
          </p>
          <p className="entrance-fade hidden text-right text-[9px] font-semibold uppercase tracking-[0.3em] text-ivory/55 sm:block">
            Paris — After hours
            <br />
            <span className="text-ivory/35">N° 01 / 04</span>
          </p>
        </div>

        {/* Main editorial typography block, anchored low-left */}
        <div className="mt-12 flex flex-1 flex-col justify-end sm:mt-16 lg:mt-8">
          <div className="max-w-[min(100%,820px)] xl:max-w-[min(100%,940px)]">
            <div className="entrance-fade mb-5 flex items-center gap-4 sm:mb-6">
              <span className="h-px w-10 bg-brass/70 sm:w-14" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-brass sm:text-[10px]">
                Spring — Summer / The Archive in motion
              </p>
            </div>

            <h1 className="entrance-title font-display text-[clamp(4.1rem,15.2vw,12.4rem)] font-medium leading-[0.8] tracking-[-0.055em] text-ivory">
              <span className="block overflow-hidden pb-[0.055em]">
                <span className="entrance-word block">LEMAIRE</span>
              </span>
            </h1>

            <div className="entrance-rule mt-5 h-px w-full bg-gradient-to-r from-ivory/35 via-ivory/15 to-transparent sm:mt-6" />

            <div className="mt-5 flex flex-col gap-7 sm:mt-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              <div className="max-w-md">
                <h2 className="entrance-fade font-display text-[clamp(1.9rem,4.6vw,3.1rem)] leading-[1.02] tracking-[-0.02em] text-ivory">
                  Archive <span className="italic text-brass">&amp;</span> Atelier
                </h2>
                <p className="entrance-fade mt-3 max-w-sm text-sm leading-relaxed text-ivory/65 sm:text-[15px]">
                  Step into the exhibition. Essential silhouettes cut for time —
                  gabardine, cashmere and poplin, staged after hours.
                </p>
              </div>

              <div className="entrance-fade flex shrink-0 flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:flex-col lg:items-start xl:flex-row xl:items-center">
                <span ref={enterRef} className="inline-block">
                  <Button
                    size="lg"
                    onClick={onEnter}
                    className="group w-full bg-ivory px-8 text-noir hover:bg-accent hover:text-noir sm:w-auto"
                  >
                    Enter Exhibition
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Button>
                </span>
                <Link
                  to="/collections"
                  onClick={(event) => {
                    event.preventDefault();
                    onSkip();
                  }}
                  className="link-underline justify-center text-ivory/75 hover:text-ivory sm:justify-start"
                >
                  Skip to Collections
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom meta strip */}
        <div className="entrance-fade mt-8 flex items-center justify-between gap-6 border-t border-ivory/10 pt-4 text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/45 lg:mt-10">
          <span>LEMAIRE — The Archive</span>
          <span className="hidden sm:inline">Outerwear · Knitwear · Trousers · Shirts</span>
          <span className="flex items-center gap-2">
            Enter
            <span aria-hidden="true" className="inline-block animate-bounce">↓</span>
          </span>
        </div>
      </div>
    </section>
  );
}

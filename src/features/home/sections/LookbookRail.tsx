/* ------------------------------------------------------------------ */
/* LookbookRail — horizontal desktop, vertical mobile                 */
/* ------------------------------------------------------------------ */
/* Desktop with motion: a pinned section whose track of editorial      */
/* look cards travels left-to-right as the page scrolls (reverse-scroll */
/* friendly). Below the large breakpoint, or when the visitor prefers   */
/* reduced motion, the rail collapses into a vertical sequence.         */
/* ------------------------------------------------------------------ */

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { createLemaireContext, gsap, ScrollTrigger, revertLemaireContext } from "@/lib/gsapSetup";
import { useMediaQuery } from "@/features/home/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/features/home/hooks/usePrefersReducedMotion";
import { lookbookLooks } from "@/features/home/lib/looks";
import { LookCard } from "./LookCard";

export function LookbookRail(): React.ReactNode {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery("(min-width: 1024px)");
  const reduced = usePrefersReducedMotion();
  const cinematic = desktop && !reduced;
  const looks = lookbookLooks();
  const [railDistance, setRailDistance] = useState(0);

  useEffect(() => {
    const measure = (): void => {
      const track = trackRef.current;
      const wrap = wrapRef.current;
      setRailDistance(
        desktop && track && wrap
          ? Math.max(0, track.scrollWidth - wrap.clientWidth)
          : 0,
      );
    };

    measure();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    if (trackRef.current) resizeObserver?.observe(trackRef.current);
    if (wrapRef.current) resizeObserver?.observe(wrapRef.current);
    window.addEventListener("resize", measure);

    return (): void => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [desktop]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = createLemaireContext(section, () => {
      const cards = Array.from(
        section.querySelectorAll<HTMLElement>("[data-look-card]"),
      );

      if (cards.length > 0) {
        gsap.from(cards, {
          y: 46,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            once: true,
          },
        });
      }

      if (cinematic && trackRef.current && railDistance > 0) {
        const anim = gsap.to(trackRef.current, {
          x: -railDistance,
          ease: "none",
        });
        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => "+=" + railDistance,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          animation: anim,
          scrub: 0.8,
        });
      }
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [cinematic, railDistance]);

  return (
    <section
      ref={sectionRef}
      aria-label="The Lookbook"
      className={cn(
        "relative w-full overflow-hidden bg-noir",
        cinematic ? "flex h-screen flex-col justify-center" : "py-20 lg:py-28",
      )}
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_88%_88%,rgba(198,106,73,0.16),transparent_46%),radial-gradient(ellipse_at_6%_10%,rgba(185,154,107,0.08),transparent_38%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hairline to-transparent"
      />

      {/* Header */}
      <div className="relative z-10 mb-8 flex items-end justify-between gap-6 px-5 sm:px-8 lg:mb-9 lg:px-14 xl:px-20">
        <div data-lookbook-head>
          <p className="eyebrow mb-3">
            <span className="h-1 w-1 rounded-full bg-accent" />
            04 — The Lookbook
          </p>
          <h2 className="font-display text-[clamp(2.6rem,5vw,4.6rem)] font-medium leading-[0.9] tracking-[-0.04em] text-ivory">
            The Lookbook<span className="text-accent">.</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
            The current archive in motion — four looks, one continuous
            silhouette.
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-5 pb-1 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-muted lg:flex">
          <span>
            {String(looks.length).padStart(2, "0")} Looks
          </span>
          <span aria-hidden="true" className="h-px w-10 bg-ivory/20" />
          <span className="text-brass">
            {cinematic ? "Scroll to travel →" : "Vertical index ↓"}
          </span>
        </div>
      </div>

      {/* Track */}
      <div
        ref={wrapRef}
        className="relative z-10 w-full overflow-hidden px-5 sm:px-8 lg:px-14 xl:px-20"
      >
        <div
          ref={trackRef}
          className={cn(
            cinematic ? "flex w-max items-start" : "flex flex-col",
            cinematic ? "gap-6 xl:gap-7" : "gap-16",
          )}
        >
          {looks.map((look, index) => (
            <LookCard
              key={look.product.id}
              look={look}
              index={index}
              total={looks.length}
              className={cn(
                cinematic
                  ? "w-[340px] shrink-0 xl:w-[400px]"
                  : "w-full max-w-[560px] self-center",
                cinematic && index % 2 === 1 ? "mt-5" : "",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

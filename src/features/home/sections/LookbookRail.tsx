/* ------------------------------------------------------------------ */
/* LookbookRail — horizontal desktop, vertical mobile                 */
/* ------------------------------------------------------------------ */
/* Desktop: pinned section whose horizontal track scrubs left-to-right   */
/* as the page scrolls (reverse-scroll friendly). Below 768px the pin    */
/* and track collapse into a vertical stack of cards.                    */
/* ------------------------------------------------------------------ */

import React from "react";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsapSetup";
import {
  createLemaireContext,
  revertLemaireContext,
} from "@/lib/gsapSetup";
import { useMediaQuery } from "@/features/home/hooks/useMediaQuery";
import { lookbookLooks } from "@/features/home/lib/looks";
import { LookCard } from "./LookCard";

export function LookbookRail(): React.ReactNode {
  const sectionRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery("(min-width: 768px)");
  const looks = lookbookLooks();
  const [railDistance, setRailDistance] = useState(0);

  useEffect(() => {
    const measure = (): void => {
      const track = trackRef.current;
      const wrap = wrapRef.current;
      setRailDistance(
        desktop
          ? Math.max(0, (track?.scrollWidth ?? 0) - (wrap?.clientWidth ?? 0))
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
    if (!sectionRef.current || !desktop) return undefined;

    const ctx = createLemaireContext(sectionRef.current, () => {
      const distance = railDistance;
      const anim = gsap.to(trackRef.current, {
        x: -distance,
        ease: "none",
        paused: true,
      });
      const kill = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: () =>
          "+=" +
          Math.max(
            0,
            (trackRef.current?.scrollWidth ?? 0) -
              (wrapRef.current?.clientWidth ?? 0),
          ),
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: anim,
        scrub: true,
      });

      gsap.from(".lookbook-reveal", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.1,
        immediateRender: false,
      });

      return () => {
        kill.kill();
      };
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [desktop, railDistance]);

  return (
    <section ref={sectionRef} className="relative w-full py-24 lg:py-32 px-6 lg:px-0">
      <h2 className="lookbook-reveal text-4xl font-display text-balance mb-6 text-center lg:text-left">
        The Lookbook
      </h2>
      <p className="lookbook-reveal text-ink-muted text-center lg:text-left max-w-2xl mx-auto lg:mx-0 mb-12 lg:mb-0">
        Browse the current archive. Horizontal progression on desktop,
        vertical on mobile.
      </p>
      <div ref={wrapRef} className="w-full overflow-x-hidden">
        <div
          ref={trackRef}
          className={desktop ? "flex gap-8 h-full" : "flex flex-column gap-8"}
        >
          {looks.map((look) => (
            <LookCard
              key={look.product.id}
              look={look}
              className={desktop ? "w-[460px] shrink-0" : "w-full"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

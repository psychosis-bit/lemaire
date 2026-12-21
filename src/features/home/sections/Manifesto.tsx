/* ------------------------------------------------------------------ */
/* Manifesto — pinned editorial block (desktop)                       */
/* ------------------------------------------------------------------ */

import React from "react";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsapSetup";
import {
  createLemaireContext,
  revertLemaireContext,
  prefersReducedMotion,
} from "@/lib/gsapSetup";
import { useMediaQuery } from "@/features/home/hooks/useMediaQuery";

export function Manifesto(): React.ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery("(min-width: 768px)");

  useEffect(() => {
    if (!ref.current) return undefined;

    const ctx = createLemaireContext(ref.current, () => {
      const section = ref.current;
      if (!section) return undefined;
      const cleanups: Array<() => void> = [];
      const text = section.querySelector("p");

      if (desktop && text && !prefersReducedMotion()) {
        const scale = gsap.to(text, {
          scale: 1.15,
          ease: "none",
          paused: true,
        });
        const kill = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom top",
          pin: true,
          pinSpacing: true,
          animation: scale,
          scrub: true,
        });
        cleanups.push(() => kill.kill());
      }

      gsap.from(".manifesto-reveal", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        immediateRender: false,
      });

      return () => {
        cleanups.forEach((kill) => kill());
      };
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [desktop]);

  return (
    <section
      ref={ref}
      className="relative w-full bg-ground-chalk py-24 lg:py-32 px-6 lg:px-12"
    >
      <div className="max-w-xl mx-auto text-center">
        <p className="manifesto-reveal text-5xl font-display text-balance leading-none mb-8 text-ink">
          &ldquo;Clothes are not statements. They are quiet companions.&rdquo;
        </p>
        <p className="manifesto-reveal text-ink-muted leading-relaxed">
          LEMAIRE is a wardrobe of constants — asymmetric pockets, rounded
          hems, silhouettes drawn from workwear and daily life. Colors of the
          atelier: noir, blanc, chalk, fossil. Not a catalogue of seasons. An
          archive of what remains.
        </p>
      </div>
    </section>
  );
}

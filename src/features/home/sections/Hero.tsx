/* ------------------------------------------------------------------ */
/* Hero — editorial opening                                           */
/* ------------------------------------------------------------------ */

import React from "react";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsapSetup";
import {
  createLemaireContext,
  revertLemaireContext,
} from "@/lib/gsapSetup";

export function Hero(): React.ReactNode {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return undefined;

    const ctx = createLemaireContext(ref.current, () => {
      gsap.from(".hero-reveal", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power2.out",
        stagger: 0.2,
        immediateRender: false,
      });
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="relative min-h-[100vh] w-full bg-ground-chalk py-24 lg:py-32 px-6 lg:px-12"
    >
      <div className="max-w-xl mx-auto text-center">
        <h2 className="hero-reveal text-6xl font-display text-balance mb-6">
          The Archive
        </h2>
        <p className="hero-reveal text-xl text-ink leading-relaxed mb-8">
          A permanent collection of essential silhouettes — gabardine coats,
          cashmere knits and poplin shirts — presented as an evolving
          exhibition.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* ScrollExhibition — pinned exhibition panels                        */
/* ------------------------------------------------------------------ */
/* Pinned full-height panels on desktop that collapse into a clean     */
/* vertical layout below 768px. Product media comes exclusively from     */
/* Builder 4's fixtures.                                                 */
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
import { lookbookLooks } from "@/features/home/lib/looks";
import { formatPrice } from "@/lib/format";

export function ScrollExhibition(): React.ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const desktop = useMediaQuery("(min-width: 768px)");
  const looks = lookbookLooks();

  useEffect(() => {
    if (!ref.current) return undefined;

    const ctx = createLemaireContext(ref.current, () => {
      const cleanups: Array<() => void> = [];

      if (desktop && !prefersReducedMotion()) {
        const panels = panelRefs.current.filter(
          (panel): panel is HTMLDivElement => panel !== null,
        );

        panels.forEach((panel) => {
          const killPin = ScrollTrigger.create({
            trigger: panel,
            start: "top top",
            end: "bottom top",
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
          });
          cleanups.push(() => killPin.kill());

          const image = panel.querySelector("img");
          if (image) {
            const scale = gsap.to(image, {
              scale: 1.06,
              ease: "none",
              paused: true,
            });
            const killScale = ScrollTrigger.create({
              trigger: panel,
              start: "top center",
              end: "bottom center",
              scrub: true,
              animation: scale,
            });
            cleanups.push(() => killScale.kill());
          }
        });
      }

      gsap.from(".exhibition-reveal", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.15,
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
      className="relative w-full bg-ground-paper py-24 lg:py-0 px-6 lg:px-12"
    >
      {looks.map((look, index) => {
        return (
          <div
            key={look.product.id}
            ref={(element) => {
              panelRefs.current[index] = element;
            }}
            className={[
              "flex flex-column items-center justify-center gap-6 w-full",
              desktop ? "h-[100vh]" : "min-h-[55vh] py-12",
            ].join(" ")}
          >
            <figure
              className="relative w-full max-w-[640px] aspect-[3/4] overflow-hidden border border-hairline bg-ground-mortar"
            >
              <img
                src={look.media.url}
                alt={look.media.alt ?? look.product.title}
                className="w-full h-full object-cover object-center exhibition-reveal"
                loading="eager"
                decoding="async"
              />
            </figure>
            <div className="text-center px-4 exhibition-reveal">
              <h3 className="text-4xl font-display text-balance">
                {look.product.title}
              </h3>
              <p className="text-2xl text-ink">
                {look.product.subtitle ?? ""}
              </p>
              <p className="text-ink-muted">
                {formatPrice(look.product.price, {
                  currency: look.product.currency,
                })}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

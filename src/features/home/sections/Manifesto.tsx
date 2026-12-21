/* ------------------------------------------------------------------ */
/* Manifesto — a warm light chapter between dark rooms                */
/* ------------------------------------------------------------------ */
/* Inverted paper-toned editorial spread. On desktop the chapter pins  */
/* briefly while the quotation illuminates word by word and the        */
/* portrait drifts; narrow and reduced-motion visitors get the static  */
/* spread with a gentle reveal.                                        */
/* ------------------------------------------------------------------ */

import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { createLemaireContext, gsap, revertLemaireContext } from "@/lib/gsapSetup";
import { useMediaQuery } from "@/features/home/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/features/home/hooks/usePrefersReducedMotion";
import { EDITORIAL } from "@/lib/editorialMedia";

const QUOTE_WORDS = "Clothes are not statements. They are quiet companions.".split(
  " ",
);

export function Manifesto(): React.ReactNode {
  const ref = useRef<HTMLElement>(null);
  const desktop = useMediaQuery("(min-width: 1024px)");
  const reduced = usePrefersReducedMotion();
  const cinematic = desktop && !reduced;

  useEffect(() => {
    if (!ref.current) return undefined;
    const section = ref.current;

    const ctx = createLemaireContext(section, () => {
      const words = Array.from(
        section.querySelectorAll<HTMLElement>("[data-word]"),
      );

      if (cinematic) {
        const total = 5;
        const wordDuration = 1.1;
        const stagger =
          (total - wordDuration) / Math.max(1, words.length - 1);

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=130%",
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .fromTo(
            words,
            { opacity: 0.16 },
            { opacity: 1, duration: wordDuration, stagger, ease: "none" },
            0,
          )
          .fromTo(
            "[data-manifesto-image]",
            { yPercent: -6, scale: 1.08 },
            { yPercent: 6, scale: 1, duration: total, ease: "none" },
            0,
          )
          .fromTo(
            "[data-manifesto-index]",
            { xPercent: -6 },
            { xPercent: 6, duration: total, ease: "none" },
            0,
          )
          .to({}, { duration: 0.9 });
      } else {
        gsap.from(words, {
          opacity: 0.16,
          duration: 0.7,
          stagger: 0.05,
          ease: "power1.out",
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            once: true,
          },
        });
        gsap.from("[data-manifesto-reveal]", {
          y: 32,
          autoAlpha: 0,
          duration: 0.95,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        });
      }
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [cinematic]);

  return (
    <section
      ref={ref}
      aria-label="Manifesto"
      className="theme-bone relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-ground-paper px-5 py-24 text-ink-deep sm:px-8 lg:px-14 lg:py-16 xl:px-20"
    >
      {/* Paper texture + atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] halftone-dark"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_88%_10%,rgba(150,68,45,0.12),transparent_42%),linear-gradient(180deg,rgba(18,17,14,0.05),transparent_18%,transparent_82%,rgba(18,17,14,0.07))]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap"
      >
        <span
          data-manifesto-index
          className="font-display text-[19vw] leading-[0.72] tracking-[-0.05em] text-outline-ink"
        >
          MANIFESTO
        </span>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Quotation column */}
        <div className="lg:col-span-7 lg:pr-6 xl:pr-12">
          <div data-manifesto-reveal className="eyebrow mb-8">
            <span className="h-1 w-1 rounded-full bg-accent" />
            03 — Manifesto
            <span className="ml-2 text-ink-faint">The house in its own words</span>
          </div>

          <span
            aria-hidden="true"
            data-manifesto-reveal
            className="mb-2 block font-display text-6xl italic leading-[0.6] text-accent sm:text-7xl"
          >
            &ldquo;
          </span>

          <blockquote className="font-display text-[clamp(2.25rem,4.9vw,4.8rem)] font-medium leading-[0.99] tracking-[-0.03em] text-ink-deep">
            {QUOTE_WORDS.map((word, index) => (
              <span key={`${word}-${index}`} data-word className="inline-block">
                {word}
                {index < QUOTE_WORDS.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </blockquote>

          <div
            data-manifesto-reveal
            className="mt-10 flex flex-col gap-8 border-t border-hairline pt-7 sm:flex-row sm:items-start sm:justify-between"
          >
            <p className="mb-0 max-w-md text-sm leading-relaxed text-ink/75 sm:text-[15px]">
              LEMAIRE is a wardrobe of constants — asymmetric pockets, rounded
              hems, silhouettes drawn from workwear and daily life. Colors of
              the atelier: noir, blanc, chalk, fossil. Not a catalogue of
              seasons. An archive of what remains.
            </p>
            <div className="shrink-0 sm:text-right">
              <p className="mb-2 font-display text-lg italic text-ink-deep">
                — The Atelier
              </p>
              <Link to="/about" className="link-underline text-ink-deep">
                Read our story
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Portrait column */}
        <div className="relative lg:col-span-5">
          <div
            data-manifesto-reveal
            className="relative mx-auto w-full max-w-[430px] lg:ml-auto lg:mr-0"
          >
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -left-4 h-full w-full border border-ink-deep/25 sm:-bottom-5 sm:-left-5"
            />
            <figure className="relative h-[48vh] min-h-[300px] max-h-[560px] w-full overflow-hidden bg-ground-fossil lg:h-[56vh]">
              <div
                data-manifesto-image
                className="absolute inset-x-0 -top-[6%] h-[112%]"
              >
                <img
                  src={EDITORIAL.strongShadow.url}
                  alt={EDITORIAL.strongShadow.alt ?? "LEMAIRE editorial look"}
                  width={EDITORIAL.strongShadow.width ?? 1200}
                  height={EDITORIAL.strongShadow.height ?? 1600}
                  className="h-full w-full object-cover object-[50%_30%]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-noir/55 via-transparent to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/75">
                  N° 13 — Strong silhouette
                </span>
                <span className="font-display text-2xl italic leading-none text-ivory/90">
                  Paris
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

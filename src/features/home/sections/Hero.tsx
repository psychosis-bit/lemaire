/* ------------------------------------------------------------------ */
/* Hero — the exhibition's opening editorial spread                    */
/* ------------------------------------------------------------------ */
/* After the entrance gate, the archive opens on an asymmetric         */
/* dark-room spread: oversized serif headline, a tall editorial frame  */
/* with scroll parallax, a rotating atelier seal and a moving index    */
/* band of the house categories. Copy and figures derive from seed     */
/* fixtures and registered media only.                                 */
/* ------------------------------------------------------------------ */

import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/Button";
import { createLemaireContext, gsap, revertLemaireContext } from "@/lib/gsapSetup";
import { products } from "@/data/fixtures";
import { publicMedia } from "@/data/mediaManifest";
import { distinctCollections } from "@/features/catalog/lib/catalog";
import { EDITORIAL } from "@/lib/editorialMedia";
import { usePrefersReducedMotion } from "@/features/home/hooks/usePrefersReducedMotion";

const MARQUEE = [
  "Outerwear",
  "Knitwear",
  "Trousers",
  "Shirts",
  "The Archive",
  "After hours",
];

export function Hero(): React.ReactNode {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  const stats = [
    { value: String(products.length).padStart(2, "0"), label: "Pieces" },
    {
      value: String(distinctCollections(products).length).padStart(2, "0"),
      label: "Collections",
    },
    { value: String(publicMedia.length), label: "Frames" },
  ];

  useEffect(() => {
    if (!ref.current) return undefined;

    const ctx = createLemaireContext(ref.current, () => {
      const section = ref.current;
      if (!section) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(
        "[data-hero-line]",
        { yPercent: 118, duration: 1.25, stagger: 0.12, ease: "power4.out" },
        0.05,
      )
        .from(
          "[data-hero-fade]",
          { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.08 },
          0.3,
        )
        .from(
          "[data-hero-media]",
          {
            clipPath: "inset(100% 0% 0% 0%)",
            duration: 1.35,
            ease: "power3.inOut",
          },
          0.1,
        )
        .from(
          "[data-hero-media] img",
          { scale: 1.16, duration: 1.9, ease: "power2.out" },
          0.1,
        )
        .from(
          "[data-hero-chip]",
          { autoAlpha: 0, y: 20, duration: 0.8 },
          0.85,
        )
        .from(
          "[data-hero-ring]",
          { autoAlpha: 0, scale: 0.7, duration: 0.9 },
          0.85,
        );

      if (reduced) return;

      const scrub = {
        trigger: section,
        start: "top top",
        end: "bottom top",
        scrub: true,
      } as const;

      gsap.to("[data-hero-img]", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: scrub,
      });
      gsap.to("[data-hero-copy]", {
        y: -54,
        ease: "none",
        scrollTrigger: scrub,
      });
      gsap.to("[data-hero-ring]", {
        rotation: 48,
        ease: "none",
        scrollTrigger: scrub,
      });
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [reduced]);

  return (
    <section
      ref={ref}
      aria-label="The Archive"
      className="relative isolate flex min-h-screen w-full flex-col overflow-hidden bg-noir pt-24 text-ink-deep lg:pt-28"
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_18%,rgba(198,106,73,0.2),transparent_46%),radial-gradient(ellipse_at_8%_92%,rgba(185,154,107,0.1),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[6vw] top-1/2 hidden -translate-y-1/2 select-none lg:block"
      >
        <span className="writing-vertical font-display text-[11rem] leading-none tracking-[-0.04em] text-outline-ivory xl:text-[14rem]">
          LEMAIRE
        </span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-hairline to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pb-12 pt-8 sm:px-8 lg:px-14 lg:pb-16 lg:pt-10">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
          {/* Copy */}
          <div data-hero-copy className="lg:col-span-7 lg:pr-6 xl:pr-12">
            <div data-hero-fade className="eyebrow mb-7">
              <span className="h-1 w-1 rounded-full bg-accent" />
              01 — The Collection
              <span className="ml-2 hidden text-ink-faint sm:inline">
                Paris · After hours
              </span>
            </div>

            <h2 className="font-display text-[clamp(3.4rem,8.6vw,8.2rem)] font-medium leading-[0.86] tracking-[-0.045em] text-ivory">
              <span className="block overflow-hidden pb-[0.045em]">
                <span data-hero-line className="block">
                  The Archive
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.07em]">
                <span data-hero-line className="block italic text-brass">
                  in motion.
                </span>
              </span>
            </h2>

            <p
              data-hero-fade
              className="mt-8 max-w-lg text-[15px] leading-relaxed text-ink-muted sm:text-base"
            >
              A permanent collection of essential silhouettes — gabardine
              coats, cashmere knits and poplin shirts — presented as an
              evolving exhibition.
            </p>

            <div
              data-hero-fade
              className="mt-9 flex flex-col items-stretch gap-5 sm:flex-row sm:items-center sm:gap-8"
            >
              <Link
                to="/collections"
                className={buttonVariants({ size: "lg", className: "group" })}
              >
                Explore the collection
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <Link to="/about" className="link-underline self-start sm:self-auto">
                Inside the atelier
                <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <dl
              data-hero-fade
              className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-hairline pt-6"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                    {stat.label}
                  </dt>
                  <dd className="order-first font-display text-3xl leading-none text-ivory sm:text-4xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Editorial frame */}
          <div className="relative mx-auto w-full max-w-[400px] sm:max-w-[440px] lg:col-span-5 lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -right-4 -top-4 h-full w-full border border-ivory/12 sm:-right-5 sm:-top-5"
            />
            <div className="relative">
              <figure
                data-hero-media
                className="relative aspect-[4/5] w-full overflow-hidden bg-ground-fossil sm:aspect-[5/6] lg:aspect-[4/5]"
              >
                <div
                  data-hero-img
                  className="absolute inset-x-0 -top-[8%] h-[116%]"
                >
                  <img
                    src={EDITORIAL.seatedTweed.url}
                    alt={EDITORIAL.seatedTweed.alt ?? "LEMAIRE editorial look"}
                    width={EDITORIAL.seatedTweed.width ?? 1200}
                    height={EDITORIAL.seatedTweed.height ?? 1600}
                    className="h-full w-full object-cover object-[50%_32%]"
                    loading="eager"
                    decoding="async"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/5 to-noir/25"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/55">
                      Fig. 01 — Tailoring
                    </p>
                    <p className="mt-1.5 font-display text-xl leading-tight text-ivory sm:text-2xl">
                      Seated, after hours
                    </p>
                  </div>
                  <span className="hidden shrink-0 text-[9px] font-semibold uppercase tracking-[0.26em] text-brass sm:block">
                    Archive / 02
                  </span>
                </figcaption>
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 h-10 w-10 border-l border-t border-ivory/50"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 h-10 w-10 border-b border-r border-ivory/50"
                />
              </figure>

              {/* Floating glass caption chip */}
              <div
                data-hero-chip
                className="glass-panel absolute bottom-20 left-3 z-10 max-w-[210px] px-4 py-3.5 sm:-left-6 sm:bottom-24"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-brass">
                  Look N° 02
                </p>
                <p className="mt-1 font-display text-lg leading-tight text-ivory">
                  Tweed, worn easy
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-ivory/50">
                  Tailoring study
                </p>
              </div>

              {/* Rotating seal */}
              <div
                data-hero-ring
                aria-hidden="true"
                className="absolute -right-2 -top-12 hidden h-24 w-24 items-center justify-center rounded-full border border-ivory/10 bg-noir/70 backdrop-blur-md sm:flex lg:-right-7 lg:h-28 lg:w-28"
              >
                <svg viewBox="0 0 120 120" className="animate-seal-spin h-full w-full">
                  <defs>
                    <path
                      id="hero-seal-path"
                      d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
                    />
                  </defs>
                  <text
                    fill="rgba(244,240,232,0.7)"
                    fontSize="8.4"
                    letterSpacing="3.1"
                    style={{ fontFamily: "Manrope, sans-serif", fontWeight: 600 }}
                  >
                    <textPath href="#hero-seal-path">
                      LEMAIRE · ARCHIVE &amp; ATELIER · PARIS ·
                    </textPath>
                  </text>
                </svg>
                <span className="absolute h-1.5 w-1.5 rounded-full bg-accent" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Moving index band */}
      <div
        aria-hidden="true"
        className="relative z-10 mt-auto w-full overflow-hidden border-y border-hairline bg-noir/70 py-3.5 backdrop-blur-sm sm:py-4"
      >
        <div className="animate-marquee flex w-max items-center whitespace-nowrap">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center">
              {[...MARQUEE, ...MARQUEE].map((item, index) => (
                <React.Fragment key={`${group}-${item}-${index}`}>
                  <span
                    className={
                      index % 2 === 0
                        ? "px-6 font-display text-2xl italic leading-none text-ivory/80 sm:px-8 sm:text-3xl"
                        : "px-6 font-body text-[10px] font-semibold uppercase leading-none tracking-[0.34em] text-ink-muted sm:px-8"
                    }
                  >
                    {item}
                  </span>
                  <span className="h-1 w-1 rotate-45 bg-accent/80" />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

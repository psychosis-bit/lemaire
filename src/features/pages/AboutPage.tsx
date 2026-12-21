/* ------------------------------------------------------------------ */
/* About — the house, the atelier, the archive                         */
/* ------------------------------------------------------------------ */
/* A cinematic editorial chapter: dark opening spread with a tall      */
/* portrait frame, a warm paper-toned manifesto, three design pillars  */
/* and a closing invitation into the current archive.                  */
/* ------------------------------------------------------------------ */

import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/Button";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { useParallaxLayers } from "@/features/home/hooks/useParallaxLayers";
import { EDITORIAL } from "@/lib/editorialMedia";
import { products } from "@/data/fixtures";
import { publicMedia } from "@/data/mediaManifest";
import {
  distinctCategories,
  distinctCollections,
} from "@/features/catalog/lib/catalog";

const PILLARS = [
  {
    index: "01",
    title: "Silhouette",
    body: "Asymmetric pockets, rounded hems and generous proportions — shapes drawn from workwear and daily life rather than the runway’s short season.",
    image: EDITORIAL.strongShadow,
    caption: "Fig. 13 — Strong silhouette",
  },
  {
    index: "02",
    title: "Fabric",
    body: "Gabardine, cashmere, wool and cotton poplin. Materials chosen for the way they fall, weather and soften with wear.",
    image: EDITORIAL.pleatedTop,
    caption: "Fig. 05 — Pleated study",
  },
  {
    index: "03",
    title: "Utility",
    body: "Clothes made to be lived in: double-breasted closures, single chest pockets, straight legs and relaxed shoulders that move with the body.",
    image: EDITORIAL.camelJacket,
    caption: "Fig. 04 — Tailoring, worn easy",
  },
];

export function AboutPage(): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  useEditorialReveal(rootRef);
  useParallaxLayers(heroRef, { verticalRatio: 0.6 });

  const categories = distinctCategories(products);
  const collections = distinctCollections(products);

  const figures = [
    {
      value: String(products.length).padStart(2, "0"),
      label: "Pieces in the archive",
    },
    {
      value: String(categories.length).padStart(2, "0"),
      label: "Categories on view",
    },
    {
      value: String(collections.length).padStart(2, "0"),
      label: "Living collections",
    },
    {
      value: String(publicMedia.length).padStart(2, "0"),
      label: "Editorial frames",
    },
  ];

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* ------------------------------------------------------------ */}
      {/* Opening spread                                               */}
      {/* ------------------------------------------------------------ */}
      <section
        ref={heroRef}
        aria-labelledby="about-heading"
        className="relative overflow-hidden pb-16 pt-24 sm:pb-20 sm:pt-28 lg:pb-24 lg:pt-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_12%,rgba(198,106,73,0.18),transparent_44%),radial-gradient(ellipse_at_4%_88%,rgba(185,154,107,0.1),transparent_42%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[3vw] top-24 hidden select-none lg:block"
        >
          <span className="writing-vertical font-display text-[9rem] leading-none tracking-[-0.04em] text-outline-ivory xl:text-[11rem]">
            ATELIER
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
            {/* Copy */}
            <div className="lg:col-span-7 lg:pr-8 xl:pr-14">
              <p data-reveal="up" className="eyebrow mb-7">
                <span className="h-1 w-1 rounded-full bg-accent" />
                The House — Archive &amp; Atelier
              </p>

              <h1
                id="about-heading"
                data-reveal="up"
                data-reveal-delay="0.05"
                className="font-display text-[clamp(3.6rem,9.5vw,8.8rem)] font-medium leading-[0.82] tracking-[-0.05em] text-ivory"
              >
                About
                <span className="block italic text-brass">LEMAIRE.</span>
              </h1>

              <p
                data-reveal="up"
                data-reveal-delay="0.1"
                className="mt-8 max-w-xl font-display text-[clamp(1.35rem,2.1vw,1.9rem)] leading-[1.25] tracking-[-0.01em] text-ivory/90"
              >
                A wardrobe of constants, kept in motion — clothes designed to
                accompany daily life rather than announce it.
              </p>

              <p
                data-reveal="up"
                data-reveal-delay="0.14"
                className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-muted"
              >
                We treat each collection as a chapter in a longer archive:
                familiar silhouettes revisited in honest materials, staged in
                quiet rooms after hours. Nothing loud. Everything considered.
              </p>

              <div
                data-reveal="up"
                data-reveal-delay="0.18"
                className="mt-9 flex flex-wrap items-center gap-6"
              >
                <Link
                  to="/collections"
                  className={buttonVariants({ size: "lg", className: "group" })}
                >
                  Enter the archive
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
                <a href="#manifesto" className="link-underline">
                  Read the manifesto
                  <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>

            {/* Portrait diptych */}
            <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none">
              <div
                data-depth="16"
                aria-hidden="true"
                className="hidden lg:block"
              >
                <div className="absolute -left-8 bottom-8 h-[70%] w-[42%] overflow-hidden border-[5px] border-noir bg-ground-fossil shadow-2xl xl:-left-14">
                  <img
                    src={EDITORIAL.pleatedTop.url}
                    alt=""
                    className="h-full w-full object-cover object-[50%_24%]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-noir/70 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 text-[8px] font-semibold uppercase tracking-[0.24em] text-ivory/75">
                    N° 05
                  </span>
                </div>
              </div>

              <div data-depth="-14" className="relative lg:ml-12">
                <div
                  data-reveal="mask"
                  className="relative aspect-[4/5] w-full overflow-hidden bg-ground-fossil"
                >
                  <img
                    src={EDITORIAL.structuredTop.url}
                    alt={EDITORIAL.structuredTop.alt ?? "LEMAIRE editorial look"}
                    width={EDITORIAL.structuredTop.width ?? 1200}
                    height={EDITORIAL.structuredTop.height ?? 1600}
                    className="h-full w-full object-cover object-[50%_26%]"
                    loading="eager"
                    decoding="async"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/5 to-noir/20"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 h-10 w-10 border-l border-t border-ivory/50"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 right-0 h-10 w-10 border-b border-r border-ivory/50"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/60">
                        Fig. 07 — Atelier study
                      </p>
                      <p className="mt-1.5 font-display text-xl leading-tight text-ivory">
                        Structured, unforced
                      </p>
                    </div>
                    <span className="hidden shrink-0 text-[9px] font-semibold uppercase tracking-[0.24em] text-brass sm:block">
                      Paris
                    </span>
                  </figcaption>
                </div>
              </div>

              {/* Rotating seal */}
              <div
                aria-hidden="true"
                className="absolute -right-3 -top-8 z-10 hidden h-24 w-24 items-center justify-center rounded-full border border-ivory/12 bg-noir/70 backdrop-blur-md sm:flex lg:-right-4 lg:h-28 lg:w-28"
              >
                <svg viewBox="0 0 120 120" className="animate-seal-spin h-full w-full">
                  <defs>
                    <path
                      id="about-seal-path"
                      d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
                    />
                  </defs>
                  <text
                    fill="rgba(244,240,232,0.72)"
                    fontSize="8.4"
                    letterSpacing="3.1"
                    style={{ fontFamily: "Manrope, sans-serif", fontWeight: 600 }}
                  >
                    <textPath href="#about-seal-path">
                      LEMAIRE · ARCHIVE &amp; ATELIER · PARIS ·
                    </textPath>
                  </text>
                </svg>
                <span className="absolute h-1.5 w-1.5 rounded-full bg-accent" />
              </div>
            </div>
          </div>

          {/* Figures */}
          <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-hairline pt-8 sm:grid-cols-4 lg:mt-20">
            {figures.map((figure, index) => (
              <div key={figure.label} data-reveal="up" data-reveal-delay={String(index * 0.04)}>
                <dt className="mb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                  {figure.label}
                </dt>
                <dd className="font-display text-4xl leading-none text-ivory sm:text-5xl">
                  {figure.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Manifesto — warm paper chapter                               */}
      {/* ------------------------------------------------------------ */}
      <section
        id="manifesto"
        aria-labelledby="about-manifesto-heading"
        className="theme-bone relative overflow-hidden bg-ground-paper px-5 py-24 text-ink-deep sm:px-8 lg:px-14 lg:py-32 xl:px-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 halftone-dark"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[3vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap"
        >
          <span className="font-display text-[19vw] leading-[0.72] tracking-[-0.05em] text-outline-ink">
            ATELIER
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px]">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p data-reveal="up" className="eyebrow mb-7">
                <span className="h-1 w-1 rounded-full bg-accent" />
                Manifesto — In our own words
              </p>
              <h2
                id="about-manifesto-heading"
                data-reveal="up"
                data-reveal-delay="0.05"
                className="font-display text-[clamp(2.6rem,5.2vw,4.8rem)] font-medium leading-[0.94] tracking-[-0.04em] text-ink-deep"
              >
                Clothes as quiet companions
                <span className="text-accent">.</span>
              </h2>
            </div>

            <div className="flex flex-col gap-8 lg:col-span-6 lg:col-start-7">
              <p
                data-reveal="up"
                className="font-display text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.24] tracking-[-0.015em] text-ink-deep"
              >
                “Clothes are not statements. They are quiet companions.” We
                design for the second glance, not the first.
              </p>
              <div
                data-reveal="up"
                data-reveal-delay="0.06"
                className="grid gap-6 border-t border-hairline pt-7 sm:grid-cols-2"
              >
                <p className="mb-0 text-[15px] leading-relaxed text-ink">
                  A LEMAIRE piece begins with a gesture: a pocket set slightly
                  off-axis, a collar that slips, a hem that rounds into the
                  hand. These are not flourishes but small acts of ease.
                </p>
                <p className="mb-0 text-[15px] leading-relaxed text-ink">
                  From there, the palette stays deliberately narrow — noir,
                  blanc, chalk, fossil — so that form, texture and the person
                  wearing it carry the expression.
                </p>
              </div>
              <p
                data-reveal="up"
                data-reveal-delay="0.1"
                className="mb-0 text-sm leading-relaxed text-ink-muted"
              >
                Each season adds to the archive without erasing what came
                before. A coat from a previous chapter still belongs beside the
                newest silhouette; that continuity is the point.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Pillars                                                      */}
      {/* ------------------------------------------------------------ */}
      <section
        aria-labelledby="about-pillars-heading"
        className="relative overflow-hidden py-20 lg:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_88%_90%,rgba(198,106,73,0.12),transparent_46%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <div data-reveal="up" className="mb-12 max-w-2xl lg:mb-16">
            <p className="eyebrow mb-4">
              <span className="h-1 w-1 rounded-full bg-accent" />
              Three principles
            </p>
            <h2
              id="about-pillars-heading"
              className="font-display text-[clamp(2.4rem,4.8vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ivory"
            >
              What stays constant
            </h2>
          </div>

          <div className="grid gap-10 md:grid-cols-3 md:gap-7 lg:gap-9">
            {PILLARS.map((pillar, index) => (
              <article
                key={pillar.index}
                data-reveal="up"
                data-reveal-delay={String(index * 0.07)}
                className={cnOffset(index)}
              >
                <div className="group relative overflow-hidden bg-ground-fossil">
                  <div className="aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={pillar.image.url}
                      alt={pillar.caption}
                      width={pillar.image.width ?? 1200}
                      height={pillar.image.height ?? 1600}
                      className="h-full w-full object-cover object-[50%_28%] transition-transform duration-[1600ms] ease-[var(--ease-cinematic)] group-hover:scale-[1.05]"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/10 to-noir/20"
                  />
                  <span className="absolute left-4 top-4 font-display text-5xl italic leading-none text-ivory/85">
                    {pillar.index}
                  </span>
                  <span className="absolute bottom-4 left-4 text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/65">
                    {pillar.caption}
                  </span>
                </div>
                <div className="border-b border-hairline pb-6 pt-5">
                  <h3 className="font-display text-3xl leading-none tracking-[-0.02em] text-ivory">
                    {pillar.title}
                  </h3>
                  <p className="mt-3.5 text-sm leading-relaxed text-ink-muted">
                    {pillar.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Closing invitation                                           */}
      {/* ------------------------------------------------------------ */}
      <section
        aria-labelledby="about-cta-heading"
        className="relative overflow-hidden border-t border-hairline"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,#070706_0%,rgba(7,7,6,0.92)_48%,rgba(7,7,6,0.35)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] lg:block"
        >
          <div
            className="h-full w-full bg-ground-fossil bg-cover bg-center opacity-70"
            style={{ backgroundImage: `url("${EDITORIAL.crowd.url}")` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-noir via-noir/40 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28 xl:px-20">
          <div data-reveal="up" className="max-w-xl">
            <p className="eyebrow mb-5">
              <span className="h-1 w-1 rounded-full bg-accent" />
              The archive is open
            </p>
            <h2
              id="about-cta-heading"
              className="font-display text-[clamp(2.6rem,5.4vw,5rem)] font-medium leading-[0.9] tracking-[-0.04em] text-ivory"
            >
              Come in, stay as long as you like
              <span className="text-accent">.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-muted">
              Walk the current exhibition room by room, or read the latest
              notes from the atelier.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                to="/collections"
                className={buttonVariants({ size: "lg", className: "group" })}
              >
                Explore collections
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <Link to="/journal" className="link-underline">
                Read the journal
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Alternate column rhythm on wide editorial rows. */
function cnOffset(index: number): string {
  if (index === 1) return "md:mt-10 lg:mt-14";
  if (index === 2) return "md:mt-5 lg:mt-7";
  return "";
}

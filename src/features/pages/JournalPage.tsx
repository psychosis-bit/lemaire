/* ------------------------------------------------------------------ */
/* Journal — notes from the archive and the atelier                   */
/* ------------------------------------------------------------------ */
/* An editorial reading room: one lead story staged as a dark spread,  */
/* a paper-toned pull quote, then a filterable index of shorter notes  */
/* that expand in place. Every image is a registered editorial frame.  */
/* ------------------------------------------------------------------ */

import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/Button";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { useParallaxLayers } from "@/features/home/hooks/useParallaxLayers";
import { EDITORIAL } from "@/lib/editorialMedia";

const FILTERS = ["All notes", "Atelier notes", "Silhouette studies", "In motion"] as const;
type JournalFilter = (typeof FILTERS)[number];

interface JournalEntry {
  id: string;
  index: string;
  filter: Exclude<JournalFilter, "All notes">;
  title: string;
  excerpt: string;
  more: string;
  image: typeof EDITORIAL.structuredTop;
  caption: string;
}

const ENTRIES: JournalEntry[] = [
  {
    id: "quiet-tailoring",
    index: "02",
    filter: "Atelier notes",
    title: "The case for quiet tailoring",
    excerpt:
      "A double-breasted coat does not need to raise its voice. Cut in mid-weight gabardine, it holds its line through the day and softens only where the body asks it to.",
    more:
      "Notched lapels, a concealed front closure and a hem that falls just below the knee — the details are familiar on purpose. What changes is the proportion: a shoulder allowed to relax, a sleeve roomy enough to layer a sweater beneath.",
    image: EDITORIAL.camelCoat,
    caption: "Fig. 10 — Camel coat, after hours",
  },
  {
    id: "pleats-in-motion",
    index: "03",
    filter: "Silhouette studies",
    title: "Pleats, caught in motion",
    excerpt:
      "A pleated front is a small architecture. At rest it reads as a clean vertical line; mid-step it opens into shadow and returns again.",
    more:
      "We photograph the movement rather than the pose. The best test of a trouser is not how it looks standing still, but what happens in the half-second after the body turns.",
    image: EDITORIAL.pleatedTop,
    caption: "Fig. 05 — Pleated jersey study",
  },
  {
    id: "grey-hours",
    index: "04",
    filter: "In motion",
    title: "Grey hours, long silhouettes",
    excerpt:
      "The asymmetric coat was built for the walk between appointments — generous through the body, held by a single quiet closure.",
    more:
      "Grey is never one colour. Under the after-hours lights the textured surface shifts from stone to ash, which is exactly why it sits beside noir and blanc in the archive.",
    image: EDITORIAL.asymmetricCoat,
    caption: "Fig. 09 — Asymmetric textured coat",
  },
  {
    id: "stitched-stones",
    index: "05",
    filter: "Atelier notes",
    title: "Among the sculptural stones",
    excerpt:
      "For the opening chapter we set a single long dark coat against raw stone and a pale studio wall — texture answering texture.",
    more:
      "The room stays almost empty. A chair, a length of thread, a slow shadow. When the clothes are quiet, the space around them can speak.",
    image: EDITORIAL.longCoat,
    caption: "Fig. 06 — Long coat, studio study",
  },
  {
    id: "linen-of-the-city",
    index: "06",
    filter: "In motion",
    title: "A crowd, blurred and bright",
    excerpt:
      "Motion blur turns a busy hall into weather. We like the way a crisp collar survives the rush around it.",
    more:
      "Editorial frames in the archive often catch the garment mid-life: a turned shoulder, a swinging sleeve, a hand raised against the light.",
    image: EDITORIAL.crowd,
    caption: "Fig. 11 — Crowd in motion",
  },
  {
    id: "evening-uniform",
    index: "07",
    filter: "Silhouette studies",
    title: "An evening uniform, stripped back",
    excerpt:
      "Strapless, plain, certain. A black dress needs nothing added to carry a room after dark.",
    more:
      "We pair it with dark glasses and little else. The silhouette is the accessory; the absence of detail is the detail.",
    image: EDITORIAL.blackDress,
    caption: "Fig. 17 — Black dress study",
  },
];

export function JournalPage(): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<JournalFilter>("All notes");
  useEditorialReveal(rootRef);
  useParallaxLayers(heroRef, { verticalRatio: 0.6 });

  const visibleEntries =
    filter === "All notes"
      ? ENTRIES
      : ENTRIES.filter((entry) => entry.filter === filter);

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* ------------------------------------------------------------ */}
      {/* Masthead                                                      */}
      {/* ------------------------------------------------------------ */}
      <header
        ref={heroRef}
        className="relative overflow-hidden border-b border-hairline pb-14 pt-24 sm:pt-28 lg:pb-20 lg:pt-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_86%_10%,rgba(198,106,73,0.18),transparent_44%),radial-gradient(ellipse_at_2%_86%,rgba(185,154,107,0.08),transparent_40%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[2.5vw] left-0 select-none"
        >
          <span className="font-display text-[18vw] leading-[0.7] tracking-[-0.05em] text-outline-ivory">
            JOURNAL
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p data-reveal="up" className="eyebrow mb-7">
                <span className="h-1 w-1 rounded-full bg-accent" />
                The Journal — Notes from the atelier
                <span className="hidden text-ink-faint sm:inline">
                  Issue N° 04
                </span>
              </p>
              <h1
                data-reveal="up"
                data-reveal-delay="0.05"
                className="font-display text-[clamp(4rem,12vw,10.5rem)] font-medium leading-[0.78] tracking-[-0.055em] text-ivory"
              >
                Journal<span className="italic text-accent">.</span>
              </h1>
              <p
                data-reveal="up"
                data-reveal-delay="0.1"
                className="mt-7 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-base"
              >
                Occasional writing on fabric, proportion and the life of
                clothes — photographed between shows, in the quiet hours after
                the atelier closes.
              </p>
            </div>
            <div
              data-reveal="up"
              data-reveal-delay="0.14"
              className="hidden justify-end lg:col-span-4 lg:flex"
            >
              <div className="glass-panel max-w-[230px] p-5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-brass">
                  In this issue
                </p>
                <ul className="mt-3.5 flex flex-col gap-2.5 text-xs leading-snug text-ink">
                  <li>The archive in motion</li>
                  <li>Quiet tailoring</li>
                  <li>Pleats caught mid-step</li>
                  <li>An evening uniform</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------ */}
      {/* Lead story                                                    */}
      {/* ------------------------------------------------------------ */}
      <article
        aria-labelledby="journal-lead-heading"
        className="relative overflow-hidden border-b border-hairline"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Lead image */}
            <div className="relative lg:col-span-7">
              <div
                data-reveal="mask"
                className="relative aspect-[4/3] w-full overflow-hidden bg-ground-fossil sm:aspect-[16/10]"
              >
                <img
                  src={EDITORIAL.longCoat.url}
                  alt={
                    EDITORIAL.longCoat.alt ??
                    "LEMAIRE long coat editorial portrait"
                  }
                  width={EDITORIAL.longCoat.width ?? 1200}
                  height={EDITORIAL.longCoat.height ?? 1600}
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
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/65">
                    Cover study — N° 06
                  </span>
                  <span className="font-display text-2xl italic leading-none text-ivory/90">
                    Paris
                  </span>
                </div>
              </div>

              {/* Floating detail frame */}
              <div
                data-depth="14"
                aria-hidden="true"
                className="absolute -bottom-8 right-4 hidden w-[30%] max-w-[190px] sm:block lg:-right-8"
              >
                <div className="overflow-hidden border-[5px] border-noir bg-ground-fossil shadow-2xl">
                  <img
                    src={EDITORIAL.seatedTweed.url}
                    alt=""
                    className="aspect-[4/5] w-full object-cover object-[50%_30%]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>

            {/* Lead copy */}
            <div className="lg:col-span-5">
              <p data-reveal="up" className="eyebrow mb-5">
                <span className="h-1 w-1 rounded-full bg-accent" />
                Lead story — In motion
              </p>
              <h2
                id="journal-lead-heading"
                data-reveal="up"
                data-reveal-delay="0.05"
                className="font-display text-[clamp(2.6rem,4.8vw,4.4rem)] font-medium leading-[0.9] tracking-[-0.04em] text-ivory text-balance"
              >
                The archive in motion
              </h2>
              <p
                data-reveal="up"
                data-reveal-delay="0.08"
                className="mt-6 text-[15px] leading-relaxed text-ink"
              >
                A collection is never finished when the last look leaves the
                room. It begins again each time a coat is taken down from the
                rail and worn into an ordinary day.
              </p>
              <p
                data-reveal="up"
                data-reveal-delay="0.1"
                className="mt-4 text-sm leading-relaxed text-ink-muted"
              >
                For this chapter we followed a single silhouette from the
                studio to the street: long, dark, cut close through the
                shoulder, easy through the body. Around it, raw stones and pale
                walls; no props that ask for attention.
              </p>
              <blockquote
                data-reveal="up"
                data-reveal-delay="0.12"
                className="my-8 border-l border-accent pl-5 font-display text-2xl italic leading-[1.2] text-ivory/90"
              >
                “When the clothes are quiet, the space around them can speak.”
              </blockquote>
              <div
                data-reveal="up"
                data-reveal-delay="0.14"
                className="flex flex-wrap items-center gap-5"
              >
                <Link
                  to="/product/double-breasted-gabardine-coat"
                  className={buttonVariants({ size: "sm", className: "group" })}
                >
                  See the gabardine coat
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
                <Link
                  to="/collections/outerwear"
                  className="link-underline"
                >
                  All outerwear
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* ------------------------------------------------------------ */}
      {/* Paper interlude                                               */}
      {/* ------------------------------------------------------------ */}
      <section
        aria-label="From the atelier"
        className="theme-bone relative overflow-hidden bg-ground-paper px-5 py-16 text-ink-deep sm:px-8 lg:px-14 lg:py-20 xl:px-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 halftone-dark"
        />
        <div className="relative z-10 mx-auto flex max-w-[1200px] flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p
            data-reveal="up"
            className="mb-0 max-w-3xl font-display text-[clamp(1.8rem,3.6vw,3.2rem)] leading-[1.08] tracking-[-0.025em] text-ink-deep"
          >
            “Colors of the atelier: noir, blanc, chalk, fossil. Not a catalogue
            of seasons — an archive of what remains.”
          </p>
          <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.28em] text-ink-muted">
            — The Atelier, Paris
          </span>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Notes index                                                   */}
      {/* ------------------------------------------------------------ */}
      <section
        aria-labelledby="journal-notes-heading"
        className="relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_10%_10%,rgba(198,106,73,0.1),transparent_42%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
          <div className="mb-10 flex flex-col gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div data-reveal="up">
              <p className="eyebrow mb-4">
                <span className="h-1 w-1 rounded-full bg-accent" />
                The reading index
              </p>
              <h2
                id="journal-notes-heading"
                className="font-display text-[clamp(2.4rem,4.8vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ivory"
              >
                Notes from the rooms
              </h2>
            </div>

            {/* Filter rail */}
            <div
              role="group"
              aria-label="Filter journal notes"
              className="flex flex-wrap gap-2"
            >
              {FILTERS.map((item) => {
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(item)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300",
                      active
                        ? "border-ivory bg-ivory text-noir"
                        : "border-hairline text-ink-muted hover:border-ink-faint hover:text-ivory",
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            aria-live="polite"
            className="grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleEntries.map((entry, index) => (
              <article
                key={entry.id}
                data-reveal="up"
                data-reveal-delay={String((index % 3) * 0.05)}
                className={cn(
                  "group flex flex-col",
                  index % 3 === 1 ? "lg:mt-10" : index % 3 === 2 ? "lg:mt-5" : "",
                )}
              >
                <div className="relative overflow-hidden bg-ground-fossil">
                  <div className="aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={entry.image.url}
                      alt={entry.image.alt ?? entry.title}
                      width={entry.image.width ?? undefined}
                      height={entry.image.height ?? undefined}
                      className="h-full w-full object-cover object-[50%_28%] transition-transform duration-[1600ms] ease-[var(--ease-cinematic)] group-hover:scale-[1.05]"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/0 to-noir/25"
                  />
                  <span className="glass-panel-soft absolute left-4 top-4 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/85">
                    N° {entry.index}
                  </span>
                  <span className="absolute bottom-4 left-4 text-[9px] font-semibold uppercase tracking-[0.26em] text-ivory/65">
                    {entry.caption}
                  </span>
                </div>

                <div className="flex flex-1 flex-col border-b border-hairline pb-6 pt-5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-brass">
                    {entry.filter}
                  </p>
                  <h3 className="mt-2.5 font-display text-[1.7rem] leading-[1.06] tracking-[-0.02em] text-ivory">
                    {entry.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {entry.excerpt}
                  </p>

                  <details className="group/note mt-4">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/80 transition-colors hover:text-brass marker:content-none [&::-webkit-details-marker]:hidden">
                      <span className="group-open/note:hidden">Read note</span>
                      <span className="hidden group-open/note:inline">
                        Close note
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-sm leading-none transition-transform duration-300 group-open/note:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="mb-0 mt-3 border-l border-accent/70 pl-4 text-sm leading-relaxed text-ink/85">
                      {entry.more}
                    </p>
                  </details>
                </div>
              </article>
            ))}
          </div>

          {visibleEntries.length === 0 && (
            <p className="py-16 text-center font-display text-2xl text-ivory">
              No notes in this chapter yet.
            </p>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Closing CTA                                                   */}
      {/* ------------------------------------------------------------ */}
      <section
        aria-labelledby="journal-cta-heading"
        className="relative overflow-hidden border-t border-hairline"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-14 lg:py-20 xl:px-20">
          <div data-reveal="up" className="max-w-2xl">
            <p className="eyebrow mb-4">
              <span className="h-1 w-1 rounded-full bg-accent" />
              Continue reading in person
            </p>
            <h2
              id="journal-cta-heading"
              className="font-display text-[clamp(2.4rem,4.8vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ivory"
            >
              Every note has a silhouette behind it.
            </h2>
          </div>
          <div data-reveal="up" data-reveal-delay="0.06" className="flex flex-wrap items-center gap-5">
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
            <Link to="/about" className="link-underline">
              About the house
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

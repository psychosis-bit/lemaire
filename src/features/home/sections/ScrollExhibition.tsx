/* ------------------------------------------------------------------ */
/* ScrollExhibition — chaptered silhouette scenes                     */
/* ------------------------------------------------------------------ */
/* Desktop: one pinned stage where four full-viewport scenes slide     */
/* over each other as the page scrolls, alternating image and copy     */
/* columns. Touch, narrow or reduced-motion visitors receive the same  */
/* scenes as an editorial vertical sequence instead of the pin.        */
/* Product media and copy come exclusively from Builder 4 fixtures.    */
/* ------------------------------------------------------------------ */

import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/Button";
import { createLemaireContext, gsap, revertLemaireContext } from "@/lib/gsapSetup";
import { useMediaQuery } from "@/features/home/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/features/home/hooks/usePrefersReducedMotion";
import { lookbookLooks } from "@/features/home/lib/looks";
import { formatPrice } from "@/lib/format";

export function ScrollExhibition(): React.ReactNode {
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<Array<HTMLDivElement | null>>([]);
  const desktop = useMediaQuery("(min-width: 1024px)");
  const reduced = usePrefersReducedMotion();
  const cinematic = desktop && !reduced;
  const looks = lookbookLooks();
  const [active, setActive] = useState(0);

  // Pinned, scrubbed stage on desktop with motion enabled.
  useEffect(() => {
    if (!cinematic) {
      setActive(0);
      return undefined;
    }
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (!wrapper || !stage) return undefined;

    const ctx = createLemaireContext(wrapper, () => {
      const scenes = sceneRefs.current.filter(
        (element): element is HTMLDivElement => element !== null,
      );
      if (scenes.length < 2) return;

      const timeline = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
          pin: stage,
          pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const index = Math.min(
              scenes.length - 1,
              Math.round(self.progress * (scenes.length - 1)),
            );
            setActive((current) => (current === index ? current : index));
          },
        },
      });

      scenes.forEach((scene, index) => {
        if (index === 0) return;
        const previous = scenes[index - 1];
        const at = index - 1;
        timeline.to(
          previous,
          { autoAlpha: 0, yPercent: -10, duration: 1 },
          at,
        );
        timeline.fromTo(
          scene,
          { yPercent: 100 },
          { yPercent: 0, duration: 1 },
          at,
        );
      });
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [cinematic]);

  // Vertical editorial sequence: soft reveals (skipped under reduced motion).
  useEffect(() => {
    if (cinematic || reduced) return undefined;
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;

    const ctx = createLemaireContext(wrapper, () => {
      const scenes = sceneRefs.current.filter(
        (element): element is HTMLDivElement => element !== null,
      );
      scenes.forEach((scene) => {
        gsap.from(scene, {
          y: 44,
          autoAlpha: 0,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: {
            trigger: scene,
            start: "top 84%",
            once: true,
          },
        });
      });
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [cinematic, reduced]);

  return (
    <section
      ref={wrapperRef}
      aria-label="The silhouettes"
      className={cn(
        "relative w-full bg-noir",
        cinematic ? "h-[400vh]" : "py-14 lg:py-24",
      )}
    >
      <div
        ref={stageRef}
        className={cn(
          "relative w-full overflow-hidden",
          cinematic ? "h-screen" : "",
        )}
      >
        {/* Stage chrome (cinematic only) */}
        {cinematic && (
          <div className="pointer-events-none absolute inset-x-0 top-[84px] z-20 flex items-center justify-between gap-4 px-8 text-[9px] font-semibold uppercase tracking-[0.3em] text-ink-muted lg:px-14 xl:px-20">
            <span className="flex items-center gap-3">
              <span className="h-1 w-1 rounded-full bg-accent" />
              02 — The silhouettes
            </span>
            <span className="flex items-center gap-3">
              <span className="text-brass">
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="relative block h-px w-16 overflow-hidden bg-ivory/15">
                <span
                  className="absolute inset-y-0 left-0 bg-accent transition-[width] duration-500 ease-out"
                  style={{
                    width: `${((active + 1) / looks.length) * 100}%`,
                  }}
                />
              </span>
              <span>{String(looks.length).padStart(2, "0")}</span>
            </span>
          </div>
        )}

        {/* Ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_78%,rgba(198,106,73,0.12),transparent_44%),radial-gradient(ellipse_at_86%_12%,rgba(185,154,107,0.08),transparent_40%)]"
        />

        <div
          className={cn(
            "relative",
            cinematic
              ? "absolute inset-0"
              : "mx-auto flex max-w-[1400px] flex-col px-5 sm:px-8",
          )}
        >
          {looks.map((look, index) => {
            const number = String(index + 1).padStart(2, "0");
            const inverted = index % 2 === 1;
            const secondary = look.product.media.find(
              (item) => item.id !== look.media.id,
            );
            const isActive = !cinematic || active === index;
            const specs = look.product.specs.slice(0, 3);

            return (
              <div
                key={look.product.id}
                ref={(element) => {
                  sceneRefs.current[index] = element;
                }}
                data-scene
                aria-hidden={cinematic && !isActive ? true : undefined}
                inert={cinematic && !isActive ? true : undefined}
                className={cn(
                  cinematic
                    ? "absolute inset-0 flex items-center px-8 pb-6 pt-20 will-change-transform lg:px-14 xl:px-20"
                    : "relative border-b border-hairline py-14 last:border-b-0 lg:py-20",
                )}
              >
                <div
                  className={cn(
                    "mx-auto grid w-full max-w-[1400px] items-center gap-8",
                    cinematic ? "h-full grid-cols-12 gap-10" : "grid-cols-1",
                  )}
                >
                  {/* Media column */}
                  <div
                    className={cn(
                      "relative",
                      cinematic
                        ? inverted
                          ? "order-2 col-span-5"
                          : "col-span-7"
                        : "",
                    )}
                  >
                    <figure
                      className={cn(
                        "relative w-full overflow-hidden bg-ground-fossil",
                        cinematic
                          ? "h-[62vh] max-h-[620px] xl:max-h-[680px]"
                          : "aspect-[4/5] max-h-[600px] sm:aspect-[16/11]",
                      )}
                    >
                      <img
                        data-scene-image
                        src={look.media.url}
                        alt={look.media.alt ?? look.product.title}
                        width={look.media.width ?? undefined}
                        height={look.media.height ?? undefined}
                        className="h-full w-full object-cover object-center"
                        loading="eager"
                        decoding="async"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/5 to-noir/20"
                      />
                      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                        <span className="font-display text-5xl italic leading-none text-ivory/90 sm:text-6xl">
                          {number}
                        </span>
                        <span className="text-right text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/60">
                          {look.product.collection} — {look.product.category}
                        </span>
                      </figcaption>
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-0 h-10 w-10 border-l border-t border-ivory/40"
                      />
                    </figure>

                    {/* Overlapping detail frame (wide desktop) */}
                    {cinematic && secondary && (
                      <figure
                        className={cn(
                          "absolute bottom-10 z-10 hidden w-[30%] max-w-[190px] overflow-hidden border-[5px] border-noir bg-ground-fossil shadow-2xl xl:block",
                          inverted ? "-left-8" : "-right-8",
                        )}
                      >
                        <img
                          src={secondary.url}
                          alt=""
                          aria-hidden="true"
                          className="aspect-[3/4] w-full object-cover object-center"
                          loading="eager"
                          decoding="async"
                        />
                      </figure>
                    )}
                  </div>

                  {/* Copy column */}
                  <div
                    className={cn(
                      "relative",
                      cinematic
                        ? inverted
                          ? "order-1 col-span-7 order-1 pr-2 xl:pr-10"
                          : "col-span-5 pl-1 xl:pl-4"
                        : "",
                    )}
                  >
                    {cinematic && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 left-0 select-none font-display text-[10rem] leading-none text-outline-ivory opacity-70 xl:text-[12rem]"
                      >
                        {number}
                      </span>
                    )}
                    <div className="relative">
                      <p className="eyebrow mb-4">
                        <span className="h-1 w-1 rounded-full bg-accent" />
                        Look {number} — {look.product.collection}
                      </p>
                      <h3 className="font-display text-[clamp(2.4rem,4.4vw,4.5rem)] font-medium leading-[0.92] tracking-[-0.035em] text-ivory text-balance">
                        {look.product.title}
                      </h3>
                      {look.product.subtitle && (
                        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-brass">
                          {look.product.subtitle}
                        </p>
                      )}
                      <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                        {look.product.description}
                      </p>

                      {specs.length > 0 && (
                        <dl className="mt-6 flex max-w-md flex-wrap gap-x-8 gap-y-3 border-t border-hairline pt-5">
                          {specs.map((spec, specIndex) => (
                            <div key={`${spec.name}-${specIndex}`}>
                              <dt className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-faint">
                                {spec.name}
                              </dt>
                              <dd className="mt-1.5 text-xs font-medium text-ink">
                                {spec.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}

                      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
                        <span className="font-display text-2xl leading-none text-ivory">
                          {formatPrice(look.product.price, {
                            currency: look.product.currency,
                          })}
                        </span>
                        <Link
                          to={`/product/${look.product.slug}`}
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                            className: "group",
                          })}
                        >
                          Discover the piece
                          <span
                            aria-hidden="true"
                            className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

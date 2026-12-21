/* ------------------------------------------------------------------ */
/* Cinematic cursor                                                    */
/* ------------------------------------------------------------------ */
/* A restrained ring that trails the native pointer and swells over   */
/* interactive elements. Purely decorative: never hides the native    */
/* cursor, ignores coarse pointers and reduced-motion visitors.       */
/* ------------------------------------------------------------------ */

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsapSetup";

const INTERACTIVE_SELECTOR =
  "a, button, [role='button'], [role='radio'], [data-cursor], summary, label, select";

export function CinematicCursor(): React.ReactNode {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || typeof window === "undefined") return undefined;
    if (prefersReducedMotion()) return undefined;
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;

    gsap.set(ring, { x: -100, y: -100, opacity: 0 });

    const xTo = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3.out" });
    const yTo = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3.out" });

    let shown = false;

    const onMove = (event: PointerEvent): void => {
      if (!shown) {
        shown = true;
        gsap.set(ring, { opacity: 1 });
        gsap.set(ring, { x: event.clientX, y: event.clientY });
      }
      xTo(event.clientX);
      yTo(event.clientY);
    };

    const onOver = (event: PointerEvent): void => {
      const target = event.target;
      const interactive =
        target instanceof Element && target.closest(INTERACTIVE_SELECTOR);
      ring.dataset["active"] = interactive ? "true" : "false";
    };

    const onLeave = (): void => {
      shown = false;
      gsap.to(ring, { opacity: 0, duration: 0.25 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(ring);
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="cinematic-cursor"
      data-active="false"
    />
  );
}

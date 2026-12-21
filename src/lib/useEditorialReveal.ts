/* ------------------------------------------------------------------ */
/* Editorial scroll reveals                                            */
/* ------------------------------------------------------------------ */
/* Shared choreography for static editorial pages. Each `[data-reveal]` */
/* element gets a motion specific to its declared direction, triggered */
/* once as it enters the viewport. Reduced-motion visitors see content */
/* immediately, untouched.                                             */
/* ------------------------------------------------------------------ */

import { useEffect } from "react";
import {
  createLemaireContext,
  gsap,
  revertLemaireContext,
} from "@/lib/gsapSetup";

type RevealKind = "up" | "left" | "right" | "mask" | "scale" | "fade";

function revealVars(kind: RevealKind): gsap.TweenVars {
  switch (kind) {
    case "left":
      return { x: -56, opacity: 0 };
    case "right":
      return { x: 56, opacity: 0 };
    case "mask":
      return { clipPath: "inset(100% 0% 0% 0%)", y: 24 };
    case "scale":
      return { scale: 1.08, opacity: 0 };
    case "fade":
      return { opacity: 0 };
    case "up":
    default:
      return { y: 42, opacity: 0 };
  }
}

export function useEditorialReveal<T extends HTMLElement>(
  scopeRef: React.RefObject<T | null>,
): void {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return undefined;

    const ctx = createLemaireContext(scope, () => {
      const elements = Array.from(
        scope.querySelectorAll<HTMLElement>("[data-reveal]"),
      );
      elements.forEach((element) => {
        const raw = element.dataset["reveal"] ?? "up";
        const kind: RevealKind =
          raw === "left" ||
          raw === "right" ||
          raw === "mask" ||
          raw === "scale" ||
          raw === "fade"
            ? raw
            : "up";
        const delay = Number(element.dataset["revealDelay"] ?? 0);
        gsap.from(
          element,
          {
            ...revealVars(kind),
            duration: kind === "mask" ? 1.35 : 1,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    });

    return () => {
      revertLemaireContext(ctx);
    };
  }, [scopeRef]);
}

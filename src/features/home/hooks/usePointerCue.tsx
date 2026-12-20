/* ------------------------------------------------------------------ */
/* Pointer-reactive tilt and magnetic cues                            */
/* ------------------------------------------------------------------ */
/* gsap.quickTo-backed hover tracking for lookbook cards and buttons.   */
/* Tilt stays within a few degrees; magnetic travel is capped at 8px.   */
/* Tracking is disabled for coarse (touch) pointers.                    */
/* ------------------------------------------------------------------ */

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsapSetup";
import {
  clampOffset,
  pointerOffset,
  tiltAngle,
} from "@/features/home/lib/pointerMath";

export interface PointerCueOptions {
  tilt?: boolean;
  magnetic?: boolean;
  maxTilt?: number;
  maxMagnet?: number;
}

export function usePointerCue<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  options: PointerCueOptions = {},
): void {
  const { tilt = false, magnetic = false, maxTilt = 5, maxMagnet = 8 } = options;
  const coarse =
    typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

  const rotateX = useRef<((value: number) => void) | null>(null);
  const rotateY = useRef<((value: number) => void) | null>(null);
  const translateX = useRef<((value: number) => void) | null>(null);
  const translateY = useRef<((value: number) => void) | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || coarse) return undefined;

    if (tilt) {
      rotateX.current = gsap.quickTo(element, "rotationX", {
        duration: 0.5,
        ease: "power1.out",
      });
      rotateY.current = gsap.quickTo(element, "rotationY", {
        duration: 0.5,
        ease: "power1.out",
      });
    }
    if (magnetic) {
      translateX.current = gsap.quickTo(element, "x", {
        duration: 0.4,
        ease: "power1.out",
      });
      translateY.current = gsap.quickTo(element, "y", {
        duration: 0.4,
        ease: "power1.out",
      });
    }

    const onPointerMove = (event: PointerEvent): void => {
      const rect = element.getBoundingClientRect();
      const { x, y } = pointerOffset(rect, event.clientX, event.clientY);

      if (rotateX.current) rotateX.current(tiltAngle(-y, maxTilt));
      if (rotateY.current) rotateY.current(tiltAngle(x, maxTilt));
      if (translateX.current)
        translateX.current(clampOffset(x * maxMagnet, maxMagnet));
      if (translateY.current)
        translateY.current(clampOffset(y * maxMagnet, maxMagnet));
    };

    const onPointerLeave = (): void => {
      if (rotateX.current) rotateX.current(0);
      if (rotateY.current) rotateY.current(0);
      if (translateX.current) translateX.current(0);
      if (translateY.current) translateY.current(0);
    };

    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerleave", onPointerLeave);

    return (): void => {
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerleave", onPointerLeave);
      if (rotateX.current) rotateX.current(0);
      if (rotateY.current) rotateY.current(0);
      if (translateX.current) translateX.current(0);
      if (translateY.current) translateY.current(0);
    };
  }, [ref, tilt, magnetic, maxTilt, maxMagnet, coarse]);
}

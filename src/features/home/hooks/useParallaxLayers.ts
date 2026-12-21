/* ------------------------------------------------------------------ */
/* Pointer-driven cinematic depth                                     */
/* ------------------------------------------------------------------ */
/* Moves `[data-depth]` layers around a scene with gsap.quickTo.       */
/* Disabled for coarse pointers and for reduced-motion visitors.      */
/* Each layer should wrap (not be) an element animated on scroll so   */
/* the two transform pipelines never fight over the same node.        */
/* ------------------------------------------------------------------ */

import { useEffect } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsapSetup";

export interface ParallaxLayerOptions {
  /** Selector, relative to the scene, for elements carrying data-depth. */
  selector?: string;
  /** Multiplier applied to the layer's data-depth value. */
  intensity?: number;
  /** Horizontal/vertical travel multiplier so Y can be subtler than X. */
  verticalRatio?: number;
}

export function useParallaxLayers<T extends HTMLElement>(
  sceneRef: React.RefObject<T | null>,
  options: ParallaxLayerOptions = {},
): void {
  const { selector = "[data-depth]", intensity = 1, verticalRatio = 1 } = options;

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || typeof window === "undefined") return undefined;
    if (prefersReducedMotion()) return undefined;
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;

    const layers = Array.from(scene.querySelectorAll<HTMLElement>(selector)).map(
      (element) => ({
        depth: Number(element.dataset["depth"] ?? 0),
        x: gsap.quickTo(element, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(element, "y", { duration: 0.9, ease: "power3.out" }),
      }),
    );
    if (layers.length === 0) return undefined;

    const onPointerMove = (event: PointerEvent): void => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      for (const layer of layers) {
        layer.x(nx * layer.depth * intensity);
        layer.y(ny * layer.depth * intensity * verticalRatio);
      }
    };

    const onPointerLeave = (): void => {
      for (const layer of layers) {
        layer.x(0);
        layer.y(0);
      }
    };

    scene.addEventListener("pointermove", onPointerMove);
    scene.addEventListener("pointerleave", onPointerLeave);
    return () => {
      scene.removeEventListener("pointermove", onPointerMove);
      scene.removeEventListener("pointerleave", onPointerLeave);
      for (const layer of layers) {
        layer.x(0);
        layer.y(0);
      }
    };
  }, [sceneRef, selector, intensity, verticalRatio]);
}

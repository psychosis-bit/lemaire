/* ------------------------------------------------------------------ */
/* Reduced-motion preference hook                                     */
/* ------------------------------------------------------------------ */

import { useMediaQuery } from "./useMediaQuery";

/** Live `prefers-reduced-motion: reduce` media query result. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

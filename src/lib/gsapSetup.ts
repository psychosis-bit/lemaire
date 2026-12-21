import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Honor the user's prefers-reduced-motion setting by default. Evaluated
 * live so a preference change is respected without reloading the bundle.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export type LemaireContext = ReturnType<typeof gsap.context>;

/**
 * Create a GSAP context scoped to a DOM element. All tweens and
 * ScrollTriggers created inside `fn` are bound to the context and can be
 * reverted with `revertLemaireContext`.
 *
 * When the user prefers reduced motion, `fn` is skipped unless
 * `options.force` is true.
 */
export function createLemaireContext(
  scope: Element | undefined,
  fn: () => void,
  options: { force?: boolean } = {}
): LemaireContext {
  const honorReducedMotion = !options.force && prefersReducedMotion();
  return gsap.context(() => {
    if (!honorReducedMotion) {
      fn();
    }
  }, scope);
}

/**
 * Revert (kill) all GSAP animations and ScrollTriggers bound to a context.
 */
export function revertLemaireContext(ctx: LemaireContext | null): void {
  ctx?.revert();
}

/**
 * Create a ScrollTrigger. Use inside a `createLemaireContext` callback so it
 * is cleaned up automatically when the context reverts.
 */
export function createScrollTrigger(
  vars: Parameters<typeof ScrollTrigger.create>[0]
): ReturnType<typeof ScrollTrigger.create> {
  return ScrollTrigger.create(vars);
}

/**
 * Kill every active ScrollTrigger on the page (e.g. on unmount).
 */
export function killAllScrollTriggers(): void {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

export { gsap, ScrollTrigger };

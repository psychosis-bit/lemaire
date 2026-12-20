/* ------------------------------------------------------------------ */
/* Pointer-reactive motion math                                       */
/* ------------------------------------------------------------------ */
/* Pure helpers used by the pointer cue hooks. No DOM or GSAP here so
   the math stays testable without a browser environment.              */
/* ------------------------------------------------------------------ */

export interface PointerOffset {
  x: number;
  y: number;
}

/** Normalize a pointer position against an element rect to a -1..1 range. */
export function pointerOffset(
  rect: DOMRect,
  clientX: number,
  clientY: number,
): PointerOffset {
  const x = (clientX - rect.left) / rect.width - 0.5;
  const y = (clientY - rect.top) / rect.height - 0.5;
  return {
    x: Math.max(-1, Math.min(1, x)),
    y: Math.max(-1, Math.min(1, y)),
  };
}

/** Clamp an offset so pointer cues never travel more than `max` pixels. */
export function clampOffset(value: number, max: number): number {
  return Math.max(-max, Math.min(max, value));
}

/** Convert a normalized offset to a tilt angle, clamped to maxDegrees. */
export function tiltAngle(offset: number, maxDegrees: number): number {
  return clampOffset(offset * maxDegrees, maxDegrees);
}

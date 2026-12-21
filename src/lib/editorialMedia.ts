/* ------------------------------------------------------------------ */
/* Editorial media selection                                          */
/* ------------------------------------------------------------------ */
/* Homepage scenes and exhibition chrome reference only the 18 media  */
/* files registered in the public media manifest. Lookups fall back to */
/* manifest order so a missing reference never renders a broken frame. */
/* ------------------------------------------------------------------ */

import { publicMedia, publicMediaByReference } from "@/data/mediaManifest";
import type { ProductMedia } from "@/contracts/types";

/**
 * Resolve a registered `/media/<file>` reference, falling back to manifest
 * order if the reference is unavailable. Throws only if the manifest
 * itself is empty, which the data layer already guards against.
 */
export function registeredMedia(
  reference: string,
  fallbackIndex = 0,
): ProductMedia {
  const media =
    publicMediaByReference(`/media/${reference}`) ??
    publicMedia[fallbackIndex] ??
    publicMedia[0];
  if (!media) {
    throw new Error(`No registered media available for ${reference}`);
  }
  return media;
}

/** Named editorial frames used across the homepage chapters. */
export const EDITORIAL = {
  /** media-06 — long dark coat among sculptural stones (B&W). */
  longCoat: registeredMedia("M C K E N N A.jpg", 5),
  /** media-09 — grey asymmetric textured coat. */
  asymmetricCoat: registeredMedia("download (34).jpg", 8),
  /** media-07 — dark structured top beside spools of thread. */
  structuredTop: registeredMedia("download (35).jpg", 6),
  /** media-05 — chocolate pleated top, sunglasses, wide black trousers. */
  pleatedTop: registeredMedia("QUA Summer '26.jpg", 4),
  /** media-02 — seated tweed tailoring. */
  seatedTweed: registeredMedia("download (39).jpg", 1),
  /** media-01 — oversized dark blazer, striped tie, wide trousers. */
  blazerTie: registeredMedia("download (40).jpg", 0),
  /** media-03 — brown leather bomber, layered tailoring. */
  leatherBomber: registeredMedia("download (38).jpg", 2),
  /** media-04 — camel tailored jacket, striped tie. */
  camelJacket: registeredMedia("download (37).jpg", 3),
  /** media-10 — oversized camel coat and matching trousers. */
  camelCoat: registeredMedia("download (33).jpg", 9),
  /** media-13 — strong silhouette, oversized blazer with cast shadow. */
  strongShadow: registeredMedia(
    "Minimalist Fashion Editorial — Strong Silhouette.jpg",
    12,
  ),
  /** media-15 — sculptural dark outfit, long pale hair (B&W). */
  sculptural: registeredMedia("download (29).jpg", 14),
  /** media-12 — flowing dark dress against a white wall (B&W). */
  flowingDress: registeredMedia("download (31).jpg", 11),
  /** media-16 — figure in swirling white fabric (B&W, landscape). */
  whiteFabric: registeredMedia("download (28).jpg", 15),
  /** media-11 — motion-blurred crowd in a bright hall (B&W, landscape). */
  crowd: registeredMedia("download (32).jpg", 10),
  /** media-14 — pale tailored pantsuit (B&W). */
  paleSuit: registeredMedia("download (30).jpg", 13),
  /** media-18 — camel coat, raised arm. */
  camelArm: registeredMedia("download (36).jpg", 17),
  /** media-08 — grey hooded leather jacket. */
  hoodedJacket: registeredMedia("Armani.jpg", 7),
  /** media-17 — strapless black dress and sunglasses (B&W, landscape). */
  blackDress: registeredMedia(
    "Black dress editorial _ AI fashion mood.jpg",
    16,
  ),
} as const;

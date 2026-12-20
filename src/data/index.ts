/* ------------------------------------------------------------------ */
/* Data layer public surface                                          */
/* ------------------------------------------------------------------ */

export { createMediaManifestApi } from "./mediaManifest";
export type { MediaManifestApi } from "./mediaManifest";
export type {
  MediaManifest,
  MediaMapping,
  UploadedReference,
  MediaManifestStorage,
} from "./mediaManifest";

export {
  checkVariantStock,
  checkStock,
  reserveStock,
  releaseStock,
} from "./stock";
export type {
  StockCheckInput,
  StockCheckResult,
  Reservation,
} from "./stock";

export { products, productBySlug, productById } from "./fixtures";
export type { Product } from "../contracts/types";

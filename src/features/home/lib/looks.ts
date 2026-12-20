/* ------------------------------------------------------------------ */
/* Lookbook data                                                      */
/* ------------------------------------------------------------------ */
/* Derives lookbook entries from Builder 4's seed fixtures. Only media   */
/* roles, titles, subtitles and prices from the fixtures are used — no   */
/* garment SKUs, specs, or ownership data are invented here.             */
/* ------------------------------------------------------------------ */

import { products } from "../../../data/fixtures";
import type { Product, ProductMedia } from "../../../contracts/types";

export interface Look {
  product: Product;
  media: ProductMedia;
}

export function lookbookLooks(): Look[] {
  return products.map((product) => {
    const media =
      product.media.find((item) => item.role === "primary") ?? product.media[0];
    if (!media) {
      throw new Error(
        `Lookbook: product ${product.id} has no media to display`,
      );
    }
    return { product, media };
  });
}

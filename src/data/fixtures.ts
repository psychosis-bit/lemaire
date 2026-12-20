/* ------------------------------------------------------------------ */
/* Seed fixtures                                                      */
/* ------------------------------------------------------------------ */
/* Reference product data used by the catalog and server routes.       */
/* Variants carry real stock numbers. Product media is wired from the  */
/* registered public/media manifest (mediaManifest.ts) in its exact    */
/* order — no specs or SKUs are invented.                              */
/* ------------------------------------------------------------------ */

import {
  ProductSchema,
  type Product,
  type ProductMedia,
} from "../contracts/types";
import { publicMedia } from "./mediaManifest";

const now = "2026-01-15T00:00:00Z";

/* ------------------------------------------------------------------ */
/* Registered public/media assets (manifest order, media-01–media-18) */
/* ------------------------------------------------------------------ */

if (publicMedia.length !== 18) {
  throw new Error(
    `Expected 18 registered public media assets, found ${publicMedia.length}`,
  );
}

const [
  lookSuit, //           media-01  download (40).jpg — look
  lookTweed, //          media-02  download (39).jpg — look
  lookBomber, //         media-03  download (38).jpg — look
  altTailoring, //       media-04  download (37).jpg — alternate
  detailPleated, //      media-05  QUA Summer '26.jpg — detail
  primaryLongCoat, //    media-06  M C K E N N A.jpg — primary
  lookStructured, //     media-07  download (35).jpg — look
  altHooded, //          media-08  Armani.jpg — alternate
  primaryGreyCoat, //    media-09  download (34).jpg — primary
  primaryCamelCoat, //   media-10  download (33).jpg — primary
  lookCrowd, //          media-11  download (32).jpg — look
  lookFlowing, //        media-12  download (31).jpg — look
  lookShadow, //         media-13  Minimalist Fashion Editorial — Strong Silhouette.jpg — look
  primaryPaleSuit, //    media-14  download (30).jpg — primary
  primarySculptural, //  media-15  download (29).jpg — primary
  lookWhiteFabric, //    media-16  download (28).jpg — look
  lookBlackDress, //     media-17  Black dress editorial _ AI fashion mood.jpg — look
  lookCamelArm, //       media-18  download (36).jpg — look
]: readonly ProductMedia[] = publicMedia;

const rawProducts: Array<Omit<Product, "createdAt" | "updatedAt"> & { createdAt?: string; updatedAt?: string }> = [
  {
    id: "lm-001",
    slug: "double-breasted-gabardine-coat",
    title: "Double-breasted gabardine coat",
    subtitle: "Noir",
    description:
      "Mid-weight gabardine double-breasted coat with notched lapels and a concealed front closure.",
    category: "Outerwear",
    collection: "Archive",
    price: 890,
    currency: "EUR",
    variants: [
      { id: "lm-001-v1", sku: "LM-COT-36-NOIR", name: "36 / Noir", priceAdjustment: 0, stock: 4, active: true, mediaIds: [] },
      { id: "lm-001-v2", sku: "LM-COT-38-NOIR", name: "38 / Noir", priceAdjustment: 0, stock: 8, active: true, mediaIds: [] },
      { id: "lm-001-v3", sku: "LM-COT-40-NOIR", name: "40 / Noir", priceAdjustment: 0, stock: 2, active: true, mediaIds: [] },
      { id: "lm-001-v4", sku: "LM-COT-38-BLANC", name: "38 / Blanc", priceAdjustment: 0, stock: 6, active: true, mediaIds: [] },
    ],
    media: [
      lookSuit,
      lookTweed,
      lookBomber,
      altTailoring,
      detailPleated,
      primaryLongCoat,
    ],
    specs: [
      { name: "Composition", value: "100% wool gabardine", group: "Fabric" },
      { name: "Fit", value: "Regular", group: "Fit" },
      { name: "Made in", value: "Italy", group: "Origin" },
    ],
    inStock: true,
    featured: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "lm-002",
    slug: "cashmere-crew-neck-sweater",
    title: "Cashmere crew-neck sweater",
    subtitle: "Noir",
    description: "Fine-gauge cashmere crew-neck with ribbed neck, cuffs and hem.",
    category: "Knitwear",
    collection: "Essentials",
    price: 420,
    currency: "EUR",
    variants: [
      { id: "lm-002-v1", sku: "LM-KNT-36-NOIR", name: "36 / Noir", priceAdjustment: 0, stock: 10, active: true, mediaIds: [] },
      { id: "lm-002-v2", sku: "LM-KNT-38-NOIR", name: "38 / Noir", priceAdjustment: 0, stock: 14, active: true, mediaIds: [] },
      { id: "lm-002-v3", sku: "LM-KNT-38-CHALK", name: "38 / Chalk", priceAdjustment: 0, stock: 3, active: true, mediaIds: [] },
      { id: "lm-002-v4", sku: "LM-KNT-40-NOIR", name: "40 / Noir", priceAdjustment: 0, stock: 5, active: true, mediaIds: [] },
    ],
    media: [
      lookStructured,
      altHooded,
      primaryGreyCoat,
    ],
    specs: [
      { name: "Composition", value: "100% cashmere", group: "Fabric" },
      { name: "Fit", value: "Relaxed", group: "Fit" },
    ],
    inStock: true,
    featured: false,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "lm-003",
    slug: "straight-leg-wool-trousers",
    title: "Straight-leg wool trousers",
    subtitle: "Noir",
    description: "Straight-leg wool trousers with pleated front and slip-hand finish.",
    category: "Trousers",
    collection: "Archive",
    price: 590,
    currency: "EUR",
    variants: [
      { id: "lm-003-v1", sku: "LM-TRO-36-NOIR", name: "36 / Noir", priceAdjustment: 0, stock: 6, active: true, mediaIds: [] },
      { id: "lm-003-v2", sku: "LM-TRO-38-NOIR", name: "38 / Noir", priceAdjustment: 9, stock: 9, active: true, mediaIds: [] },
      { id: "lm-003-v3", sku: "LM-TRO-40-NOIR", name: "40 / Noir", priceAdjustment: 0, stock: 4, active: true, mediaIds: [] },
    ],
    media: [
      primaryCamelCoat,
      lookCrowd,
      lookFlowing,
      lookShadow,
    ],
    specs: [
      { name: "Composition", value: "100% wool", group: "Fabric" },
      { name: "Fit", value: "Straight", group: "Fit" },
    ],
    inStock: true,
    featured: false,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "lm-004",
    slug: "cotton-poplin-shirt",
    title: "Cotton poplin shirt",
    subtitle: "Blanc",
    description: "Oversized cotton poplin shirt with a single chest pocket and mother-of-pearl buttons.",
    category: "Shirts",
    collection: "Essentials",
    price: 320,
    currency: "EUR",
    variants: [
      { id: "lm-004-v1", sku: "LM-SHT-36-BLANC", name: "36 / Blanc", priceAdjustment: 0, stock: 12, active: true, mediaIds: [] },
      { id: "lm-004-v2", sku: "LM-SHT-38-BLANC", name: "38 / Blanc", priceAdjustment: 0, stock: 18, active: true, mediaIds: [] },
      { id: "lm-004-v3", sku: "LM-SHT-38-NOIR", name: "38 / Noir", priceAdjustment: 0, stock: 7, active: true, mediaIds: [] },
      { id: "lm-004-v4", sku: "LM-SHT-40-BLANC", name: "40 / Blanc", priceAdjustment: 0, stock: 5, active: true, mediaIds: [] },
    ],
    media: [
      primaryPaleSuit,
      primarySculptural,
      lookWhiteFabric,
      lookBlackDress,
      lookCamelArm,
    ],
    specs: [
      { name: "Composition", value: "100% cotton", group: "Fabric" },
      { name: "Fit", value: "Oversized", group: "Fit" },
    ],
    inStock: true,
    featured: false,
    createdAt: now,
    updatedAt: now,
  },
];

export const products: Product[] = rawProducts.map((product) =>
  ProductSchema.parse({ ...product, createdAt: now, updatedAt: now }),
);

export function productBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function productById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export default { products, productBySlug, productById };

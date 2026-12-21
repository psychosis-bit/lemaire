import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Primitives                                                         */
/* ------------------------------------------------------------------ */

export const CurrencySchema = z.enum(["EUR", "USD", "GBP", "JPY"]);
export type Currency = z.infer<typeof CurrencySchema>;

export const ProductMediaTypeSchema = z.enum(["image", "video"]);
export type ProductMediaType = z.infer<typeof ProductMediaTypeSchema>;

export const ProductMediaRoleSchema = z.enum([
  "primary",
  "detail",
  "look",
  "alternate",
]);
export type ProductMediaRole = z.infer<typeof ProductMediaRoleSchema>;

export const PaymentModeSchema = z.enum(["sandbox", "live"]);
export type PaymentMode = z.infer<typeof PaymentModeSchema>;

export const OrderStatusSchema = z.enum([
  "pending",
  "paid",
  "fulfilled",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

/* ------------------------------------------------------------------ */
/* Product                                                            */
/* ------------------------------------------------------------------ */

export const ProductMediaSchema = z.object({
  id: z.string(),
  type: ProductMediaTypeSchema,
  // Relative URLs (e.g. /media/foo.jpg) resolve against the current origin
  // at render time; absolute URLs are also accepted.
  url: z.string(),
  alt: z.string().nullable(),
  role: ProductMediaRoleSchema,
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  duration: z.number().positive().optional(), // seconds, video only
});
export type ProductMedia = z.infer<typeof ProductMediaSchema>;

export const ProductVariantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(), // e.g. "38 / Blanc"
  priceAdjustment: z.number().default(0), // relative to base price, same currency
  stock: z.number().int().nonnegative(),
  active: z.boolean().default(true),
  mediaIds: z.array(z.string()).default([]),
});
export type ProductVariant = z.infer<typeof ProductVariantSchema>;

export const ProductSpecSchema = z.object({
  name: z.string(),
  value: z.string(),
  group: z.string().optional(),
});
export type ProductSpec = z.infer<typeof ProductSpecSchema>;

export const ProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().optional(),
  description: z.string(),
  category: z.string(),
  collection: z.string(),
  price: z.number().positive(), // base price in major currency units
  currency: CurrencySchema,
  variants: z.array(ProductVariantSchema).default([]),
  media: z.array(ProductMediaSchema).default([]),
  specs: z.array(ProductSpecSchema).default([]),
  inStock: z.boolean().default(true),
  featured: z.boolean().default(false),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Product = z.infer<typeof ProductSchema>;

export interface ProductFilters {
  category?: string;
  collection?: string;
  featured?: boolean;
  inStock?: boolean;
  query?: string;
  limit?: number;
  offset?: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
}

/* ------------------------------------------------------------------ */
/* Cart                                                               */
/* ------------------------------------------------------------------ */

export const CartItemSchema = z.object({
  productId: z.string(),
  variantId: z.string().optional(),
  quantity: z.number().int().positive(),
  name: z.string(),
  price: z.number(), // unit price at time of add, major units
  currency: CurrencySchema,
  // Relative URLs (e.g. /media/foo.jpg) resolve against current origin
  imageUrl: z.string().optional(),
});
export type CartItem = z.infer<typeof CartItemSchema>;

export const CartStateSchema = z.object({
  id: z.string(),
  items: z.array(CartItemSchema),
  itemCount: z.number().int().nonnegative(),
  subtotal: z.number(), // major units
  currency: CurrencySchema,
  loading: z.boolean().default(false),
  error: z.string().nullable(),
  updatedAt: z.string().datetime().optional(),
});
export type CartState = z.infer<typeof CartStateSchema>;

export const CartEstimateSchema = z.object({
  subtotal: z.number(),
  shipping: z.number(),
  tax: z.number(),
  total: z.number(),
  currency: CurrencySchema,
  breakdown: z.array(
    z.object({ label: z.string(), amount: z.number() })
  ),
});
export type CartEstimate = z.infer<typeof CartEstimateSchema>;

/* ------------------------------------------------------------------ */
/* Checkout & Order                                                   */
/* ------------------------------------------------------------------ */

export const CheckoutPayloadSchema = z.object({
  cartId: z.string(),
  email: z.string().email(),
  paymentMode: PaymentModeSchema,
  shipping: z.object({
    name: z.string(),
    line1: z.string(),
    line2: z.string().optional(),
    city: z.string(),
    postalCode: z.string(),
    country: z.string(),
  }),
  billing: z.object({
    sameAsShipping: z.boolean(),
    name: z.string().optional(),
    line1: z.string().optional(),
    line2: z.string().optional(),
    city: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
  }),
  items: z.array(
    z.object({
      productId: z.string(),
      variantId: z.string().optional(),
      quantity: z.number().int().positive(),
    })
  ),
  total: z.number(),
  currency: CurrencySchema,
  idempotencyKey: z.string().optional(),
});
export type CheckoutPayload = z.infer<typeof CheckoutPayloadSchema>;

export const OrderRecordSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: OrderStatusSchema,
  total: z.number(),
  currency: CurrencySchema,
  paymentMode: PaymentModeSchema,
  createdAt: z.string().datetime(),
  customerEmail: z.string().email(),
  items: z.array(CartItemSchema),
  shipping: z.record(z.string(), z.unknown()),
});
export type OrderRecord = z.infer<typeof OrderRecordSchema>;

export interface CheckoutResult {
  order: OrderRecord;
  clientSecret?: string; // for payment provider confirmation
}

/* ------------------------------------------------------------------ */
/* Exported schema helpers                                            */
/* ------------------------------------------------------------------ */

export const validateProduct = (unknown: unknown): Product =>
  ProductSchema.parse(unknown);

export const validateCheckoutPayload = (unknown: unknown): CheckoutPayload =>
  CheckoutPayloadSchema.parse(unknown);

export const validateOrderRecord = (unknown: unknown): OrderRecord =>
  OrderRecordSchema.parse(unknown);

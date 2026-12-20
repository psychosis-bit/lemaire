/* ------------------------------------------------------------------ */
/* Catalog routes                                                     */
/* ------------------------------------------------------------------ */

import { type IncomingMessage } from "node:http";
import { z } from "zod";
import { type Route, HttpError, ValidationError } from "../router";
import { products, productBySlug, productById } from "../../src/data/fixtures";
import { type ProductFilters } from "../../src/contracts/types";

const FiltersSchema = z.object({
  category: z.string().optional(),
  collection: z.string().optional(),
  featured: z.enum(["true", "false"]).optional(),
  inStock: z.enum(["true", "false"]).optional(),
  query: z.string().optional(),
  limit: z.coerce.number().int().nonnegative().optional(),
  offset: z.coerce.number().int().nonnegative().optional(),
});

export const catalogRoutes: Route[] = [
  {
    method: "GET",
    path: "/api/products",
    handler: async (req: IncomingMessage) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      const filters = FiltersSchema.safeParse(Object.fromEntries(url.searchParams));
      if (!filters.success) {
        throw new ValidationError("Invalid filters");
      }
      const params = filters.data as ProductFilters;

      let items = products;
      if (params.category) items = items.filter((p) => p.category === params.category);
      if (params.collection) items = items.filter((p) => p.collection === params.collection);
      if (params.featured !== undefined) items = items.filter((p) => p.featured === params.featured);
      if (params.inStock !== undefined) items = items.filter((p) => p.inStock === params.inStock);
      if (params.query) {
        const q = params.query.toLowerCase();
        items = items.filter(
          (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
        );
      }

      const total = items.length;
      const offset = params.offset ?? 0;
      const limit = params.limit ?? items.length;
      const page = items.slice(offset, offset + limit);

      return { items: page, total };
    },
  },
  {
    method: "GET",
    path: /^\/api\/products\/([^\/]+)$/,
    paramNames: ["slug"],
    handler: async (_req: IncomingMessage, _res, params) => {
      const product = productBySlug(params["slug"]);
      if (!product) {
        throw new HttpError("Product not found", { status: 404, code: "not_found" });
      }
      return product;
    },
  },
  {
    method: "GET",
    path: /^\/api\/products\/([^\/]+)\/variants$/,
    paramNames: ["id"],
    handler: async (_req: IncomingMessage, _res, params) => {
      const product = productById(params["id"]);
      if (!product) {
        throw new HttpError("Product not found", { status: 404, code: "not_found" });
      }
      return product.variants;
    },
  },
];

/* ------------------------------------------------------------------ */
/* Order routes                                                       */
/* ------------------------------------------------------------------ */

import { type IncomingMessage } from "node:http";
import { type Route, HttpError } from "../router";
import { createOrderRepository } from "../persistence";

export const orderRoutes: Route[] = [
  {
    method: "GET",
    path: /^\/api\/orders\/([^\/]+)$/,
    paramNames: ["id"],
    handler: async (_req: IncomingMessage, _res, params) => {
      const order = await createOrderRepository().get(params["id"]);
      if (!order) {
        throw new HttpError("Order not found", { status: 404, code: "not_found" });
      }
      return order;
    },
  },
];

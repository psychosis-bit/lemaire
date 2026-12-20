/* ------------------------------------------------------------------ */
/* LEMAIRE API server                                                 */
/* ------------------------------------------------------------------ */
/* Standalone Node HTTP server mounting the catalog, cart, checkout     */
/* and order routes. Run with:                                          */
/*   node --experimental-strip-types server/index.ts                    */
/* ------------------------------------------------------------------ */

import { createServer } from "node:http";
import { createApp } from "./router";
import { catalogRoutes } from "./routes/catalog";
import { cartRoutes } from "./routes/cart";
import { checkoutRoutes } from "./routes/checkout";
import { orderRoutes } from "./routes/orders";

export const routes = [
  ...catalogRoutes,
  ...cartRoutes,
  ...checkoutRoutes,
  ...orderRoutes,
];

export const app = createApp(routes);

export function start(port = Number(process.env?.["PORT"] ?? 3000)): void {
  createServer(app).listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`[lemaire] api listening on :${port}`);
  });
}

if (import.meta.main) {
  start();
}

import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import RootLayout from "./RootLayout";

/* ------------------------------------------------------------------ */
/* Route placeholders                                                 */
/* Mount points for feature builders. Each lazy import resolves a       */
/* named export from a feature index; builders implement the features.  */
/* Static string-literal imports are required so Vite/Rollup can resolve */
/* the @/ alias and split chunks correctly.                              */
/* ------------------------------------------------------------------ */

const Home = React.lazy(() =>
  import("@/features/home").then((m) => ({ default: m.Home }))
);
const CatalogList = React.lazy(() =>
  import("@/features/catalog").then((m) => ({ default: m.CatalogList }))
);
const CatalogCategory = React.lazy(() =>
  import("@/features/catalog").then((m) => ({ default: m.CatalogCategory }))
);
const ProductPage = React.lazy(() =>
  import("@/features/catalog").then((m) => ({ default: m.ProductPage }))
);
const CartPage = React.lazy(() =>
  import("@/features/commerce").then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = React.lazy(() =>
  import("@/features/commerce").then((m) => ({ default: m.CheckoutPage }))
);
const OrderPage = React.lazy(() =>
  import("@/features/commerce").then((m) => ({ default: m.OrderPage }))
);
const AboutPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.AboutPage }))
);
const JournalPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.JournalPage }))
);
const ContactPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.ContactPage }))
);
const FAQPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.FAQPage }))
);
const ShippingReturnsPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.ShippingReturnsPage }))
);
const PrivacyPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.TermsPage }))
);
const SearchPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.SearchPage }))
);
const AccountPage = React.lazy(() =>
  import("@/features/pages").then((m) => ({ default: m.AccountPage }))
);

/* ------------------------------------------------------------------ */
/* Route error element                                                */
/* ------------------------------------------------------------------ */

function RouteError(): React.ReactNode {
  return (
    <section className="p-6 sm:p-12 text-center">
      <h2 className="text-5xl font-display mb-2">
        We could not find that page
      </h2>
      <p className="text-ink-muted mb-6">
        Please return to the entrance or use the navigation above.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Router                                                             */
/* ------------------------------------------------------------------ */

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      /* Legacy/alternate catalog paths resolve to the canonical listing. */
      { path: "collection", element: <Navigate to="/collections" replace /> },
      { path: "shop", element: <Navigate to="/collections" replace /> },
      { path: "catalog", element: <Navigate to="/collections" replace /> },
      { path: "archive", element: <Navigate to="/collections" replace /> },
      { path: "collections", element: <CatalogList /> },
      {
        path: "collections/:category",
        element: <CatalogCategory />,
      },
      { path: "product/:slug", element: <ProductPage /> },
      { path: "cart", element: <CartPage /> },
      { path: "checkout", element: <CheckoutPage /> },
      { path: "order/:id", element: <OrderPage /> },
      { path: "about", element: <AboutPage /> },
      { path: "journal", element: <JournalPage /> },
      { path: "contact", element: <ContactPage /> },
      { path: "faq", element: <FAQPage /> },
      { path: "shipping-returns", element: <ShippingReturnsPage /> },
      { path: "legal/privacy", element: <PrivacyPage /> },
      { path: "legal/terms", element: <TermsPage /> },
      { path: "search", element: <SearchPage /> },
      { path: "account", element: <AccountPage /> },
    ],
  },
]);

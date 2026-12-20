import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { SkipLink } from "@/components/ui/SkipLink";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const RouteSuspenseFallback = (): React.ReactNode => (
  <section className="p-6 sm:p-12">
    <p className="text-ink-muted">Loading gallery…</p>
  </section>
);

/**
 * Root layout shell: skip link, header, outlet, footer.
 * All routes render inside this layout.
 */
export default function RootLayout(): React.ReactNode {
  return (
    <div className="flex min-h-screen flex-column">
      <SkipLink href="#content" />
      <header id="header">
        <Header />
      </header>
      <main id="content" className="flex-1">
        <Suspense fallback={<RouteSuspenseFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

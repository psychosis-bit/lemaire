import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SkipLink } from "@/components/ui/SkipLink";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CinematicCursor } from "@/components/layout/CinematicCursor";

const RouteSuspenseFallback = (): React.ReactNode => (
  <section className="flex min-h-[70vh] w-full items-center justify-center px-6">
    <p className="eyebrow mb-0 animate-pulse">Opening the archive…</p>
  </section>
);

function ScrollToTop(): null {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

/**
 * Root layout shell: skip link, minimal overlay header, outlet, footer,
 * film grain and the cinematic pointer ring.
 */
export default function RootLayout(): React.ReactNode {
  return (
    <div className="relative flex min-h-screen w-full flex-col bg-ground-paper text-ink-deep">
      <ScrollToTop />
      <SkipLink href="#content" />
      <Header />
      <main id="content" className="relative w-full min-w-0 flex-1">
        <Suspense fallback={<RouteSuspenseFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <div className="film-grain" aria-hidden="true" />
      <CinematicCursor />
    </div>
  );
}

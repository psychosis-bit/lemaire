import React from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";
import { useCart } from "@/features/commerce/useCart";
import { CartDrawer } from "@/features/commerce/CartDrawer";

const NAVIGATION = [
  { href: "/collections", label: "Collections", index: "01" },
  { href: "/journal", label: "Journal", index: "02" },
  { href: "/about", label: "About", index: "03" },
  { href: "/contact", label: "Contact", index: "04" },
];

const SECONDARY = [
  { href: "/search", label: "Search" },
  { href: "/account", label: "Client account" },
  { href: "/faq", label: "FAQ" },
  { href: "/shipping-returns", label: "Shipping & returns" },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/collections") {
    return pathname === "/collections" || pathname.startsWith("/collections/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header(): React.ReactNode {
  const location = useLocation();
  const { state, isEmpty } = useCart();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const itemCount = state.items.reduce((total, item) => total + item.quantity, 0);
  const isHome = location.pathname === "/";
  const transparent = isHome && !scrolled;

  React.useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    let frame = 0;
    const update = (): void => {
      frame = 0;
      setScrolled(window.scrollY > 28);
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
    };
    const onScroll = (): void => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  React.useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-[300] w-full transition-[background-color,border-color,backdrop-filter] duration-500",
          transparent
            ? "border-b border-transparent bg-gradient-to-b from-noir/85 via-noir/35 to-transparent"
            : "border-b border-hairline bg-ground-paper/80 backdrop-blur-2xl",
        )}
      >
        <div className="relative flex h-16 w-full items-center justify-between px-5 sm:px-8 lg:h-[72px] lg:px-12">
          <Link
            to="/"
            className="group relative z-10 flex items-center gap-3"
            aria-label="LEMAIRE homepage"
          >
            <span className="font-body text-[13px] font-bold uppercase tracking-[0.42em] text-ink-deep transition-colors group-hover:text-accent sm:text-sm">
              LEMAIRE
            </span>
            <span
              aria-hidden="true"
              className="hidden h-1 w-1 rounded-full bg-accent sm:block"
            />
          </Link>

          <nav
            aria-label="Primary"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 md:flex lg:gap-9 xl:gap-11"
          >
            {NAVIGATION.map((item) => {
              const active = isActivePath(location.pathname, item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative py-2 text-[10px] font-semibold uppercase tracking-[0.26em] transition-colors duration-300",
                    active
                      ? "text-ink-deep"
                      : "text-ink-muted hover:text-ink-deep",
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent transition-all duration-300",
                      active ? "opacity-100" : "opacity-0 group-hover:opacity-50",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="relative z-10 flex items-center gap-1.5 sm:gap-4">
            <Link
              to="/search"
              className="hidden items-center gap-2 rounded-full border border-transparent px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-muted transition-colors hover:border-hairline hover:text-ink-deep sm:inline-flex"
              aria-label="Search"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <circle cx="8.7" cy="8.7" r="5.7" stroke="currentColor" strokeWidth="1.2" />
                <path d="M13 13l4.2 4.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="hidden lg:inline">Search</span>
            </Link>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setDrawerOpen((open) => !open);
              }}
              className={cn(
                "group relative flex items-center gap-2.5 rounded-full border border-transparent px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-deep transition-colors hover:border-hairline sm:px-3",
                isEmpty ? "opacity-80" : "opacity-100",
              )}
              aria-label={
                isEmpty
                  ? "Empty cart"
                  : `Cart with ${itemCount} item${itemCount === 1 ? "" : "s"}`
              }
              aria-expanded={drawerOpen}
            >
              <span className="relative">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 22 22"
                  fill="none"
                  className="h-4 w-4"
                >
                  <path
                    d="M4.2 7.4h13.6l-1 11.2H5.2L4.2 7.4Z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M7.7 7.2V5.8a3.3 3.3 0 0 1 6.6 0v1.4"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
                {!isEmpty && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[8px] font-bold leading-none text-noir"
                  >
                    {itemCount > 9 ? "9+" : itemCount}
                  </span>
                )}
              </span>
              <span className="hidden sm:inline">Cart</span>
              <span className="hidden text-ink-muted sm:inline">
                ({itemCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink-deep transition-colors hover:bg-ink-deep hover:text-ground-paper md:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <span aria-hidden="true" className="flex flex-col gap-1">
                <span className="block h-px w-4 bg-current" />
                <span className="block h-px w-4 bg-current" />
              </span>
            </button>
          </div>
        </div>
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-px w-full origin-left bg-accent transition-opacity duration-500"
          style={{ transform: `scaleX(${progress})`, opacity: scrolled ? 1 : 0 }}
        />
      </header>

      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {menuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-0 z-[330] flex flex-col overflow-y-auto bg-ground-paper text-ink-deep animate-fade-in"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 80% 12%, rgba(198,106,73,0.25), transparent 38%), linear-gradient(180deg, #080807 0%, #12110e 100%)",
              }}
            />
            <div className="relative flex h-16 shrink-0 items-center justify-between border-b border-hairline px-5 sm:px-8">
              <span className="font-body text-[13px] font-bold uppercase tracking-[0.42em] text-ink-deep">
                LEMAIRE
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink-deep transition-colors hover:bg-ink-deep hover:text-ground-paper"
                aria-label="Close menu"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  ×
                </span>
              </button>
            </div>
            <div className="relative flex flex-1 flex-col justify-between px-5 py-8 sm:px-8">
              <nav aria-label="Mobile primary" className="flex flex-col">
                {NAVIGATION.map((item) => {
                  const active = isActivePath(location.pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className="group flex items-baseline justify-between border-b border-hairline py-5"
                    >
                      <span className="font-display text-4xl leading-none tracking-tight text-ink-deep transition-colors group-hover:text-accent sm:text-5xl">
                        {item.label}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-ink-muted">
                        {item.index}
                      </span>
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4">
                {SECONDARY.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted transition-colors hover:text-ink-deep"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="mt-10 border-t border-hairline pt-6">
                <p className="eyebrow mb-2">Archive &amp; Atelier</p>
                <a
                  href="mailto:hello@lemaire.example"
                  className="font-display text-xl text-ink-deep"
                >
                  hello@lemaire.example
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";
import { useCart } from "@/features/commerce/useCart";
import { CartDrawer } from "@/features/commerce/CartDrawer";

const NAVIGATION = [
  { href: "/collections", label: "Collections" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header(): React.ReactNode {
  const location = useLocation();
  const { state, isEmpty } = useCart();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const itemCount = state.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <header
      className={cn(
        "sticky top-0 z-sticky border-b border-hairline bg-ground-paper/95 backdrop-blur-sm",
        "backdrop-blur supports-[backdrop-filter]:bg-ground-paper/80"
      )}
    >
      <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-3xl font-display font-semibold tracking-tighter"
          aria-label="LEMAIRE homepage"
        >
          LEMAIRE
        </Link>

        <nav className="hidden sm:flex items-center gap-8">
          {NAVIGATION.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  isActive
                    ? "text-ink-deep"
                    : "text-ink-muted hover:text-ink-deep",
                  "aria-current:text-ink-deep"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/search"
            className="text-ink-muted hover:text-ink-deep"
            aria-label="Search"
          >
            <span className="visually-hidden">Search</span>
            <span aria-hidden="true" className="text-lg">
              🔍
            </span>
          </Link>
          <button
            onClick={(event) => {
              event.stopPropagation();
              setDrawerOpen((open) => !open);
            }}
            className={cn(
              "relative z-[250] text-ink-muted hover:text-ink-deep",
              isEmpty ? "opacity-50" : "",
            )}
            aria-label={isEmpty ? "Empty cart" : `Cart with ${itemCount} item${itemCount === 1 ? "" : "s"}`}
            aria-expanded={drawerOpen}
          >
            <span className="visually-hidden">Cart</span>
            <span aria-hidden="true" className="text-lg">
              🛒
            </span>
            {!isEmpty && (
              <span
                className={cn(
                  "absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-ground-paper text-xs font-medium ring-1 ring-offset-1 ring-ground-paper",
                  itemCount > 9 ? "text-[10px] leading-none" : "",
                )}
                aria-label={`Cart count: ${itemCount}`}
              >
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <CartDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </header>
  );
}

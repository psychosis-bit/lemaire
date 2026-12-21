import React from "react";
import { Link } from "react-router-dom";

const LEGAL = [
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/terms", label: "Terms" },
  { href: "/shipping-returns", label: "Shipping & Returns" },
  { href: "/faq", label: "FAQ" },
];

const ARCHIVE = [
  { href: "/collections", label: "Collections" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Footer(): React.ReactNode {
  return (
    <footer className="border-t border-hairline bg-ground-chalk mt-auto overflow-x-hidden">
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-column lg:flex-row gap-12">
          <div className="flex-1 min-w-0">
            <h2 className="text-3xl font-display font-semibold mb-6">
              LEMAIRE
            </h2>
            <p className="text-ink-muted leading-relaxed max-w-xs">
              Archive & Atelier — an avant-garde fashion exhibition and
              e-commerce platform.
            </p>
          </div>

          <div className="flex flex-column gap-4 min-w-0">
            <h3 className="text-sm font-semibold text-ink-deep uppercase tracking-wider">
              Archive
            </h3>
            {ARCHIVE.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="text-sm text-ink-muted hover:text-ink-deep"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-column gap-4 min-w-0">
            <h3 className="text-sm font-semibold text-ink-deep uppercase tracking-wider">
              Legal
            </h3>
            {LEGAL.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="text-sm text-ink-muted hover:text-ink-deep"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-hairline pt-8 flex flex-column sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-ink-faint">
            LEMAIRE. Built as foundation. &copy; {new Date().getFullYear()}
          </p>
          <div className="flex gap-4">
            <a
              href="mailto:hello@lemaire.example"
              className="text-xs text-ink-muted hover:text-ink-deep"
            >
              hello@lemaire.example
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

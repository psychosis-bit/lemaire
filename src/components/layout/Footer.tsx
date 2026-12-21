import React from "react";
import { Link } from "react-router-dom";

const EXPLORE = [
  { href: "/collections", label: "Collections" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "About" },
  { href: "/search", label: "Search" },
];

const CLIENT_SERVICES = [
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
  { href: "/shipping-returns", label: "Shipping & Returns" },
  { href: "/account", label: "Client Account" },
];

const LEGAL = [
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/terms", label: "Terms" },
];

export function Footer(): React.ReactNode {
  return (
    <footer className="relative mt-auto w-full overflow-hidden border-t border-hairline bg-ground-paper text-ink-deep">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 100%, rgba(198,106,73,0.18), transparent 36%)",
        }}
      />
      <div className="relative px-5 pb-10 pt-16 sm:px-8 lg:px-12 lg:pb-12 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-6">LEMAIRE — Archive &amp; Atelier</p>
            <p className="max-w-md font-display text-3xl leading-[1.05] text-ink-deep sm:text-4xl">
              A wardrobe of quiet companions, kept in motion.
            </p>
            <a
              href="mailto:hello@lemaire.example"
              className="link-underline mt-8"
            >
              hello@lemaire.example
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="flex flex-col items-start gap-3.5">
              <h3 className="mb-2 font-body text-[10px] font-semibold uppercase tracking-[0.28em] text-ink-deep">
                Explore
              </h3>
              {EXPLORE.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="text-sm text-ink-muted transition-colors hover:text-ink-deep"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col items-start gap-3.5">
              <h3 className="mb-2 font-body text-[10px] font-semibold uppercase tracking-[0.28em] text-ink-deep">
                Client Services
              </h3>
              {CLIENT_SERVICES.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="text-sm text-ink-muted transition-colors hover:text-ink-deep"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col items-start gap-3.5">
              <h3 className="mb-2 font-body text-[10px] font-semibold uppercase tracking-[0.28em] text-ink-deep">
                Legal
              </h3>
              {LEGAL.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="text-sm text-ink-muted transition-colors hover:text-ink-deep"
                >
                  {item.label}
                </Link>
              ))}
              <span className="mt-4 text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                Paris · Worldwide delivery
              </span>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none mt-16 select-none overflow-hidden lg:mt-20"
        >
          <p className="whitespace-nowrap text-center font-display text-[19vw] leading-[0.72] tracking-[-0.06em] text-outline-ivory">
            LEMAIRE
          </p>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center">
          <p className="mb-0 text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            &copy; {new Date().getFullYear()} LEMAIRE. An archive in motion.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link
              to="/legal/privacy"
              className="text-[10px] uppercase tracking-[0.22em] text-ink-muted transition-colors hover:text-ink-deep"
            >
              Privacy
            </Link>
            <Link
              to="/legal/terms"
              className="text-[10px] uppercase tracking-[0.22em] text-ink-muted transition-colors hover:text-ink-deep"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

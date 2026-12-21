/* ------------------------------------------------------------------ */
/* Legal chapters — Privacy & Terms                                   */
/* ------------------------------------------------------------------ */
/* Two long-form documents share a quiet reading layout: a dark hero,  */
/* a sticky numbered contents rail and generous warm-dark prose.       */
/* ------------------------------------------------------------------ */

import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { useEditorialReveal } from "@/lib/useEditorialReveal";

interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

interface LegalLayoutProps {
  eyebrow: string;
  title: string;
  standfirst: string;
  sections: LegalSection[];
}

function LegalLayout({
  eyebrow,
  title,
  standfirst,
  sections,
}: LegalLayoutProps): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  useEditorialReveal(rootRef);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-hairline pb-12 pt-24 sm:pt-28 lg:pb-16 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_84%_8%,rgba(198,106,73,0.14),transparent_46%),radial-gradient(ellipse_at_4%_84%,rgba(185,154,107,0.08),transparent_40%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[2vw] left-0 select-none"
        >
          <span className="font-display text-[17vw] leading-[0.7] tracking-[-0.05em] text-outline-ivory">
            {title.toUpperCase()}
          </span>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14 xl:px-20">
          <p data-reveal="up" className="eyebrow mb-6">
            <span className="h-1 w-1 rounded-full bg-accent" />
            {eyebrow}
          </p>
          <h1
            data-reveal="up"
            data-reveal-delay="0.05"
            className="font-display text-[clamp(3.6rem,10vw,8.4rem)] font-medium leading-[0.82] tracking-[-0.05em] text-ivory"
          >
            {title}
            <span className="italic text-accent">.</span>
          </h1>
          <p
            data-reveal="up"
            data-reveal-delay="0.1"
            className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-muted"
          >
            {standfirst}
          </p>
        </div>
      </header>

      {/* Document */}
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-8 lg:px-14 lg:py-20 xl:px-20">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Contents */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <nav aria-label="On this page">
              <p className="eyebrow mb-4">On this page</p>
              <ol className="flex flex-col border-t border-hairline">
                {sections.map((section, index) => {
                  const active = activeId === section.id;
                  return (
                    <li key={section.id} className="border-b border-hairline">
                      <a
                        href={`#${section.id}`}
                        aria-current={active ? "location" : undefined}
                        className={cn(
                          "flex items-baseline gap-4 py-3 text-sm transition-colors duration-300",
                          active
                            ? "text-ivory"
                            : "text-ink-muted hover:text-ivory",
                        )}
                      >
                        <span
                          className={cn(
                            "font-display text-base italic",
                            active ? "text-brass" : "text-ink-faint",
                          )}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {section.title}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="ml-auto h-1 w-1 rounded-full bg-accent"
                          />
                        )}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
            <div className="mt-8 hidden border border-hairline bg-ground-chalk/40 p-5 lg:block">
              <p className="eyebrow mb-2.5">Questions?</p>
              <p className="mb-3.5 text-sm leading-relaxed text-ink-muted">
                Write to client services for any clarification on this
                document.
              </p>
              <Link to="/contact" className="link-underline">
                Contact us
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </aside>

          {/* Sections */}
          <article className="flex min-w-0 flex-col gap-12 lg:col-span-8">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                data-reveal="up"
                className="scroll-mt-28 border-b border-hairline pb-10 last:border-b-0 last:pb-0"
              >
                <div className="mb-4 flex items-baseline gap-4">
                  <span className="font-display text-2xl italic leading-none text-brass">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[1] tracking-[-0.025em] text-ivory">
                    {section.title}
                  </h2>
                </div>
                <div className="legal-prose flex flex-col gap-4 pl-0 text-[15px] leading-relaxed text-ink-muted sm:pl-11">
                  {section.body}
                </div>
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared prose helpers                                               */
/* ------------------------------------------------------------------ */

function P({ children }: { children: React.ReactNode }): React.ReactNode {
  return <p className="mb-0">{children}</p>;
}

function List({ items }: { items: string[] }): React.ReactNode {
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Strong({ children }: { children: React.ReactNode }): React.ReactNode {
  return <strong className="font-semibold text-ivory">{children}</strong>;
}

/* ------------------------------------------------------------------ */
/* Privacy                                                            */
/* ------------------------------------------------------------------ */

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "overview",
    title: "Overview",
    body: (
      <>
        <P>
          This notice explains how the LEMAIRE archive handles information when
          you browse the exhibition, add pieces to your cart, place an order or
          write to the atelier. We keep the data we handle to what is needed to
          run those interactions.
        </P>
        <P>
          By using this site you agree to the practices described here. If you
          do not agree, please do not place an order or submit information
          through checkout.
        </P>
      </>
    ),
  },
  {
    id: "what-we-store",
    title: "Information we handle",
    body: (
      <>
        <List
          items={[
            "Cart contents — the pieces, variants and quantities you select are kept in your own browser’s local storage so your selection survives a refresh.",
            "Order details — at checkout you provide an email address, shipping address, optional separate billing address and a payment mode. These are used to prepare, confirm and service your order.",
            "Order history — the commerce service records the resulting order record, including its items, total, status and payment mode, so it can be looked up later.",
            "Correspondence — if you write to client services, we receive the email address and message you send so we can reply.",
          ]}
        />
      </>
    ),
  },
  {
    id: "browser-storage",
    title: "Local storage & cookies",
    body: (
      <>
        <P>
          We use your browser’s local storage for one purpose: remembering your
          cart between visits on the same device. You can remove it at any time
          by clearing your cart or clearing site data in your browser.
        </P>
        <P>
          The typefaces used on this site are self-hosted, so viewing a page
          does not call out to a third-party font service. We do not run
          advertising trackers or third-party analytics pixels on the archive.
        </P>
      </>
    ),
  },
  {
    id: "checkout-contact",
    title: "Checkout & the contact form",
    body: (
      <>
        <P>
          Checkout sends your order details to the configured commerce service
          so stock can be checked and the order recorded. In Sandbox / test mode
          no real payment is taken. When a live payment provider is configured,
          payment is prepared by that provider and card details are handled by
          them — they are never stored on this site.
        </P>
        <P>
          The contact page does not transmit or store your message on this site.
          It composes an email in your own mail application, which you choose
          whether to send.
        </P>
      </>
    ),
  },
  {
    id: "sharing",
    title: "How information is shared",
    body: (
      <>
        <P>
          We share order information only with the service providers needed to
          fulfil it — the commerce service that records orders, the payment
          provider when live payments are enabled, and delivery partners
          preparing shipment. We may also disclose information where required
          by law or to protect the rights and safety of the house and its
          clients.
        </P>
        <P>
          We do not sell personal information, and we do not share it for
          third-party advertising.
        </P>
      </>
    ),
  },
  {
    id: "retention-rights",
    title: "Retention & your choices",
    body: (
      <>
        <P>
          Order records are kept for as long as needed to service the order and
          meet accounting or legal obligations. Cart data remains in your
          browser until you clear it.
        </P>
        <P>
          You may ask for access to, correction of, or deletion of the personal
          information associated with your order, or object to its handling, by
          writing to client services from the email address used for the order.
          We will respond within a reasonable period and may need to verify the
          request first.
        </P>
      </>
    ),
  },
  {
    id: "privacy-contact",
    title: "Contact",
    body: (
      <>
        <P>
          Questions about this notice or the way your information is handled
          can be sent to{" "}
          <a href="mailto:hello@lemaire.example" className="link-underline">
            hello@lemaire.example
          </a>{" "}
          or through the{" "}
          <Link to="/contact" className="link-underline">
            contact page
          </Link>
          .
        </P>
      </>
    ),
  },
];

export function PrivacyPage(): React.ReactNode {
  return (
    <LegalLayout
      eyebrow="Legal — Privacy notice"
      title="Privacy"
      standfirst="What the archive keeps, why it is kept and the choices you have. Written in plain language for the way this site actually works."
      sections={PRIVACY_SECTIONS}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Terms                                                              */
/* ------------------------------------------------------------------ */

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "using-the-site",
    title: "Using this site",
    body: (
      <>
        <P>
          This site presents the LEMAIRE archive as an editorial exhibition and
          allows you to browse pieces, select variants and place orders. By
          using it you agree to these terms together with our Privacy notice.
        </P>
        <P>
          You agree not to interfere with the operation or security of the
          site, attempt to access restricted systems, scrape it at scale or use
          its content for unlawful purposes.
        </P>
      </>
    ),
  },
  {
    id: "pieces-pricing",
    title: "Pieces & pricing",
    body: (
      <>
        <P>
          Pieces are shown with their price, available variants and live stock
          status. All prices in the current archive are displayed in euros
          (EUR). Delivery is shown in your cart and again at checkout before an
          order is placed.
        </P>
        <P>
          We take care to present each piece accurately. Colours may appear
          slightly differently depending on your screen, and an item’s
          availability is not reserved until checkout succeeds.
        </P>
      </>
    ),
  },
  {
    id: "orders-payment",
    title: "Orders & payment",
    body: (
      <>
        <P>
          Placing an order is an offer to purchase the selected pieces. Stock
          is checked before the order is recorded, and an order is only
          confirmed once payment has been prepared successfully by the
          configured payment mode.
        </P>
        <P>
          <Strong>Sandbox / test mode</Strong> lets you complete the full order
          flow without a real charge. <Strong>Live mode</Strong> is offered
          only when a payment provider has been configured, and its own terms
          may apply to the payment itself.
        </P>
        <P>
          If a piece becomes unavailable after you place an order, we will
          contact you using the email address supplied at checkout and arrange
          an appropriate remedy, including a refund where payment was taken.
        </P>
      </>
    ),
  },
  {
    id: "delivery-returns",
    title: "Delivery & returns",
    body: (
      <>
        <P>
          Standard delivery is a flat €12 and is complimentary on orders of €150
          or more. Orders are prepared in Paris and dispatched on a tracked
          standard service. Delivery timelines depend on the destination.
        </P>
        <P>
          Returns are accepted within 14 days of delivery for unworn pieces
          returned with tags and original wrapping intact. The full process is
          set out on the{" "}
          <Link to="/shipping-returns" className="link-underline">
            Shipping &amp; Returns
          </Link>{" "}
          page.
        </P>
      </>
    ),
  },
  {
    id: "content-ip",
    title: "Editorial content",
    body: (
      <>
        <P>
          Photographs, editorial text, the LEMAIRE name and the design of this
          site are provided for the site’s editorial presentation and remain
          the property of their respective rights holders. You may share links
          to pages freely, but you may not reproduce, republish or use the
          content commercially without permission.
        </P>
        <P>
          Journal entries and atelier notes reflect the house’s editorial voice
          and are provided for information and inspiration, not as technical,
          legal or care advice beyond the garment information shown with each
          piece.
        </P>
      </>
    ),
  },
  {
    id: "liability-changes",
    title: "Liability & changes",
    body: (
      <>
        <P>
          The site is provided on an “as available” basis. To the extent
          permitted by applicable law, we are not liable for indirect or
          consequential loss arising from use of the site or inability to access
          it. Nothing in these terms excludes liability that cannot lawfully be
          excluded.
        </P>
        <P>
          We may update these terms as the archive evolves. The edition
          published on this page applies from the moment you use the site.
        </P>
      </>
    ),
  },
  {
    id: "terms-contact",
    title: "Contact",
    body: (
      <>
        <P>
          Questions about these terms can be sent to{" "}
          <a href="mailto:hello@lemaire.example" className="link-underline">
            hello@lemaire.example
          </a>{" "}
          or through the{" "}
          <Link to="/contact" className="link-underline">
            contact page
          </Link>
          .
        </P>
      </>
    ),
  },
];

export function TermsPage(): React.ReactNode {
  return (
    <LegalLayout
      eyebrow="Legal — Terms of use"
      title="Terms"
      standfirst="The quiet rules of the house: how orders, pricing, delivery and editorial content work across the archive."
      sections={TERMS_SECTIONS}
    />
  );
}

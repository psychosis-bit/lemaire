import React from "react";

/**
 * Mount points for static pages. Builder 2/3 implement real content here.
 * Each component is a named export so the router can lazy-load it.
 */

function PagePlaceholder({ title }: { title: string }): React.ReactNode {
  return (
    <section className="p-6 sm:p-12">
      <h1 className="text-6xl font-display text-balance mb-6">{title}</h1>
      <p className="text-ink-muted leading-relaxed max-w-2xl">
        This page is not implemented yet. It is a clean mount point in{" "}
        <code className="text-ink">src/features/pages</code> for the next
        builder.
      </p>
    </section>
  );
}

export const AboutPage = () => <PagePlaceholder title="About" />;
export const JournalPage = () => <PagePlaceholder title="Journal" />;
export const ContactPage = () => <PagePlaceholder title="Contact" />;
export const FAQPage = () => <PagePlaceholder title="FAQ" />;
export const ShippingReturnsPage = () =>
  <PagePlaceholder title="Shipping &amp; Returns" />;
export const PrivacyPage = () => <PagePlaceholder title="Privacy" />;
export const TermsPage = () => <PagePlaceholder title="Terms" />;
export const SearchPage = () => <PagePlaceholder title="Search" />;
export const AccountPage = () => <PagePlaceholder title="Account" />;

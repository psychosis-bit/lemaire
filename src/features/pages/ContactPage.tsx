/* ------------------------------------------------------------------ */
/* Contact — client services and the atelier                           */
/* ------------------------------------------------------------------ */
/* An asymmetric correspondence page: a dark editorial welcome on the  */
/* left, a glass enquiry form on the right. The form composes a real   */
/* mailto message so it works on any static host without a backend.    */
/* ------------------------------------------------------------------ */

import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { useEditorialReveal } from "@/lib/useEditorialReveal";
import { useParallaxLayers } from "@/features/home/hooks/useParallaxLayers";
import { EDITORIAL } from "@/lib/editorialMedia";

const CONTACT_EMAIL = "hello@lemaire.example";

const SUBJECTS = [
  "Order enquiry",
  "Sizing & fit",
  "Shipping & returns",
  "Press & collaborations",
  "Something else",
];

const DESKS = [
  {
    index: "01",
    title: "Client services",
    body: "Order updates, delivery questions and returns. We reply within two working days, Monday to Friday.",
    action: "Write to client services",
    href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Client services enquiry")}`,
  },
  {
    index: "02",
    title: "Sizing & fit",
    body: "Questions on a silhouette, a fabric or the right size between two variants — include the piece name and we will advise.",
    action: "Ask about a piece",
    href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Sizing & fit question")}`,
  },
  {
    index: "03",
    title: "Press & atelier",
    body: "Editorial requests, image loans and collaboration notes for the atelier in Paris.",
    action: "Contact the atelier",
    href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Press & atelier")}`,
  },
];

export function ContactPage(): React.ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState("");
  const [composedHref, setComposedHref] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEditorialReveal(rootRef);
  useParallaxLayers(visualRef, { verticalRatio: 0.6 });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus("Please complete your name, email and message before sending.");
      setComposedHref(null);
      return;
    }
    const body = [
      `Name: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      "",
      trimmedMessage,
      "",
      "— Sent from the LEMAIRE contact page",
    ].join("\n");
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `[${subject}] ${trimmedName}`,
    )}&body=${encodeURIComponent(body)}`;
    setComposedHref(href);
    setStatus(
      "Your email app should open with the message ready to send. If nothing happens, use the direct link below.",
    );
    window.location.href = href;
  };

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-noir text-ink-deep"
    >
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-[radial-gradient(ellipse_at_82%_8%,rgba(198,106,73,0.16),transparent_46%),radial-gradient(ellipse_at_2%_70%,rgba(185,154,107,0.09),transparent_42%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-20 pt-24 sm:px-8 sm:pt-28 lg:px-14 lg:pb-28 lg:pt-32 xl:px-20">
        <header className="border-b border-hairline pb-9 lg:pb-12">
          <p data-reveal="up" className="eyebrow mb-6">
            <span className="h-1 w-1 rounded-full bg-accent" />
            Client services — Paris
          </p>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1
              data-reveal="up"
              data-reveal-delay="0.05"
              className="font-display text-[clamp(3.8rem,11vw,9.8rem)] font-medium leading-[0.8] tracking-[-0.055em] text-ivory"
            >
              Contact<span className="italic text-accent">.</span>
            </h1>
            <p
              data-reveal="up"
              data-reveal-delay="0.1"
              className="max-w-sm text-sm leading-relaxed text-ink-muted lg:pb-1 lg:text-right"
            >
              A question about a piece, an order in transit or a note for the
              atelier — write to us and a person will answer.
            </p>
          </div>
        </header>

        <div className="grid items-start gap-12 pt-12 lg:grid-cols-12 lg:gap-14 lg:pt-16">
          {/* Left: welcome + visual */}
          <div className="flex min-w-0 flex-col gap-10 lg:col-span-5">
            <div data-reveal="up">
              <h2 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] leading-[0.98] tracking-[-0.03em] text-ivory">
                The atelier door is open
                <span className="text-accent">.</span>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-muted">
                LEMAIRE is run as an archive and a working atelier. Whether you
                are choosing between two sizes or tracing a delivery, the same
                small team looks after you from Paris.
              </p>
            </div>

            {/* Visual study */}
            <div ref={visualRef} className="relative hidden sm:block">
              <div
                data-depth="12"
                className="relative ml-auto w-[86%] overflow-hidden bg-ground-fossil"
              >
                <div className="aspect-[16/11] w-full overflow-hidden">
                  <img
                    src={EDITORIAL.camelArm.url}
                    alt={EDITORIAL.camelArm.alt ?? "LEMAIRE camel coat editorial"}
                    width={EDITORIAL.camelArm.width ?? 1200}
                    height={EDITORIAL.camelArm.height ?? 1600}
                    className="h-full w-full object-cover object-[50%_24%]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/5 to-noir/20"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-col items-end gap-1.5 p-5 text-right">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-brass">
                    N° 18
                  </span>
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/60">
                      Fig. 18 — Camel coat study
                    </p>
                    <p className="mt-1.5 font-display text-xl leading-tight text-ivory">
                      Atelier, after hours
                    </p>
                  </div>
                </div>
              </div>

              <div
                data-depth="-16"
                aria-hidden="true"
                className="absolute -bottom-6 left-0 hidden w-[42%] max-w-[180px] overflow-hidden border-[5px] border-noir bg-ground-fossil shadow-2xl lg:block"
              >
                <img
                  src={EDITORIAL.pleatedTop.url}
                  alt=""
                  className="aspect-[4/5] w-full object-cover object-[50%_24%]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            {/* Direct details */}
            <dl className="grid gap-5 border-t border-hairline pt-7 text-sm sm:grid-cols-2">
              <div>
                <dt className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                  Write
                </dt>
                <dd>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="link-underline">
                    {CONTACT_EMAIL}
                    <span aria-hidden="true">↗</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                  Atelier
                </dt>
                <dd className="text-ink">Paris — by appointment</dd>
              </div>
              <div>
                <dt className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                  Hours
                </dt>
                <dd className="text-ink">Monday – Friday, 9:00 – 18:00 CET</dd>
              </div>
              <div>
                <dt className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-faint">
                  Response
                </dt>
                <dd className="text-ink">Within two working days</dd>
              </div>
            </dl>
          </div>

          {/* Right: enquiry form */}
          <div className="lg:col-span-7">
            <div
              data-reveal="up"
              data-reveal-delay="0.08"
              className="glass-panel p-6 sm:p-9 lg:p-10"
            >
              <div className="mb-8 flex items-end justify-between gap-6 border-b border-hairline pb-6">
                <div>
                  <p className="eyebrow mb-3">Send a note</p>
                  <h2 className="font-display text-3xl leading-none tracking-[-0.02em] text-ivory sm:text-4xl">
                    Write to the house
                  </h2>
                </div>
                <span className="hidden shrink-0 font-display text-5xl italic leading-none text-outline-ivory sm:block">
                  ↗
                </span>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label className="field-label" htmlFor="contact-name">
                      Full name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Your name"
                      value={name}
                      onChange={(event) => setName(event.currentTarget.value)}
                      className="field-input placeholder:text-ink-faint/70"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="field-label" htmlFor="contact-email">
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.currentTarget.value)}
                      className="field-input placeholder:text-ink-faint/70"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="field-label" htmlFor="contact-subject">
                    Subject
                  </label>
                  <div className="relative">
                    <select
                      id="contact-subject"
                      name="subject"
                      value={subject}
                      onChange={(event) => setSubject(event.currentTarget.value)}
                      className="field-input appearance-none pr-10"
                    >
                      {SUBJECTS.map((option) => (
                        <option
                          key={option}
                          value={option}
                          className="bg-ground-paper text-ink-deep"
                        >
                          {option}
                        </option>
                      ))}
                    </select>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-ink-muted"
                    >
                      ▾
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="field-label" htmlFor="contact-message">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    required
                    placeholder="Tell us which piece or order you have in mind…"
                    value={message}
                    onChange={(event) => setMessage(event.currentTarget.value)}
                    className="field-input min-h-[150px] resize-y placeholder:text-ink-faint/70"
                  />
                </div>

                <div className="flex flex-col gap-5 border-t border-hairline pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="mb-0 max-w-xs text-[11px] leading-relaxed text-ink-faint">
                    Sending opens your own email app with this note prepared.
                    Nothing is stored on this site.
                  </p>
                  <Button type="submit" size="lg" className="group shrink-0">
                    Send message
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-500 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Button>
                </div>

                {status && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="border border-hairline bg-ground-chalk/60 px-4 py-3.5 text-xs leading-relaxed text-ink"
                  >
                    <p className="mb-0">{status}</p>
                    {composedHref && (
                      <a
                        href={composedHref}
                        className="link-underline mt-3 text-ivory"
                      >
                        Open the prepared email
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Desks */}
        <section
          aria-labelledby="contact-desks-heading"
          className="mt-18 border-t border-hairline pt-12 lg:mt-24"
        >
          <div data-reveal="up" className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-4">
                <span className="h-1 w-1 rounded-full bg-accent" />
                Direct lines
              </p>
              <h2
                id="contact-desks-heading"
                className="font-display text-[clamp(2.1rem,4vw,3.4rem)] font-medium leading-[0.94] tracking-[-0.03em] text-ivory"
              >
                Who to write to
              </h2>
            </div>
            <Link to="/faq" className="link-underline hidden sm:inline-flex">
              Read the FAQ
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-3">
            {DESKS.map((desk) => (
              <article
                key={desk.index}
                data-reveal="up"
                className="flex flex-col bg-noir p-6 lg:p-8"
              >
                <span className="font-display text-4xl italic leading-none text-brass">
                  {desk.index}
                </span>
                <h3 className="mt-5 font-display text-2xl leading-none tracking-[-0.015em] text-ivory">
                  {desk.title}
                </h3>
                <p className="mt-3.5 flex-1 text-sm leading-relaxed text-ink-muted">
                  {desk.body}
                </p>
                <a href={desk.href} className="link-underline mt-6 self-start">
                  {desk.action}
                  <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

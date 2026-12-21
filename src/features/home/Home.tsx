/* ------------------------------------------------------------------ */
/* Home — flagship homepage                                           */
/* ------------------------------------------------------------------ */
/* Editorial opening (Entrance), then the choreographed scroll story:   */
/* Hero, ScrollExhibition, Manifesto, LookbookRail.                     */
/* ------------------------------------------------------------------ */

import React from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { uiEvents, pageViewed } from "@/contracts/events";
import { ScrollTrigger } from "@/lib/gsapSetup";
import { Entrance } from "./Entrance";
import { Hero } from "./sections/Hero";
import { ScrollExhibition } from "./sections/ScrollExhibition";
import { Manifesto } from "./sections/Manifesto";
import { LookbookRail } from "./sections/LookbookRail";

export default function Home(): React.ReactNode {
  const navigate = useNavigate();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    uiEvents.publish(pageViewed("/"));
  }, []);

  // Once the exhibition mounts, recalculate trigger positions after the
  // layout, fonts and editorial imagery have settled.
  useEffect(() => {
    if (!entered) return undefined;
    let cancelled = false;
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
    const refresh = (): void => {
      if (!cancelled) ScrollTrigger.refresh();
    };
    window.addEventListener("load", refresh);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => undefined);
    }
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(first);
      if (second) window.cancelAnimationFrame(second);
      window.removeEventListener("load", refresh);
    };
  }, [entered]);

  if (!entered) {
    return (
      <Entrance
        onEnter={() => {
          setEntered(true);
        }}
        onSkip={() => {
          navigate("/collections");
        }}
      />
    );
  }

  return (
    <section
      id="exhibition"
      aria-label="Exhibition"
      className="relative flex min-h-screen w-full min-w-0 flex-1 flex-col overflow-x-clip bg-noir text-ink-deep"
    >
      <Hero />
      <ScrollExhibition />
      <Manifesto />
      <LookbookRail />
    </section>
  );
}

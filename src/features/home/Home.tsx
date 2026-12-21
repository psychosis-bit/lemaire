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
  // layout and editorial imagery have settled.
  useEffect(() => {
    if (!entered) return undefined;
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
    return () => {
      window.cancelAnimationFrame(first);
      if (second) window.cancelAnimationFrame(second);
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
      className="relative flex min-h-screen w-full flex-1 flex-col min-w-0"
    >
      <Hero />
      <ScrollExhibition />
      <Manifesto />
      <LookbookRail />
    </section>
  );
}

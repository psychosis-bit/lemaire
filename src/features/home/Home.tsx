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
    <section id="exhibition" aria-label="Exhibition" className="relative w-full flex-1 min-w-0">
      <Hero />
      <ScrollExhibition />
      <Manifesto />
      <LookbookRail />
    </section>
  );
}

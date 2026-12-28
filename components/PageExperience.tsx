"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

const MechanicalScene = dynamic(() => import("./MechanicalScene"), { ssr: false, loading: () => null });
const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

export default function PageExperience() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".mn-page");
    if (!page || window.matchMedia("(pointer:coarse)").matches || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const cards = page.querySelectorAll<HTMLElement>(".mn-page-track-grid article,.mn-event-rounds article,.mn-event-tool-grid article,.mn-contact-coordinator-grid article,.mn-contact-route-grid a,.mn-event-prizes");
    const tilt = (event: PointerEvent) => {
      const card=event.currentTarget as HTMLElement;
      const rect=card.getBoundingClientRect();
      const px=(event.clientX-rect.left)/rect.width;
      const py=(event.clientY-rect.top)/rect.height;
      card.style.setProperty("--card-tilt-x", `${(0.5-py)*3.5}deg`);
      card.style.setProperty("--card-tilt-y", `${(px-0.5)*3.5}deg`);
    };
    const reset=(event:Event)=>{
      const card=event.currentTarget as HTMLElement;
      card.style.removeProperty("--card-tilt-x");
      card.style.removeProperty("--card-tilt-y");
    };
    cards.forEach(card=>{
      card.addEventListener("pointermove",tilt);
      card.addEventListener("pointerleave",reset);
      card.addEventListener("pointercancel",reset);
    });
    return ()=>cards.forEach(card=>{
      card.removeEventListener("pointermove",tilt);
      card.removeEventListener("pointerleave",reset);
      card.removeEventListener("pointercancel",reset);
      card.style.removeProperty("--card-tilt-x");
      card.style.removeProperty("--card-tilt-y");
    });
  },[]);

  return <div className="mn-page-visual-layer" aria-hidden="true"><ParticleField/><MechanicalScene/></div>;
}

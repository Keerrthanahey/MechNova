"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

const MechanicalScene = dynamic(() => import("./MechanicalScene"), { ssr: false, loading: () => null });
const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

export default function PageExperience() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".mn-page");
    if (!page) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dot = page.querySelector<HTMLElement>(".mn-page-cursor-dot");
    const ring = page.querySelector<HTMLElement>(".mn-page-cursor-ring");
    const progress = page.querySelector<HTMLElement>(".mn-page-scroll-progress");
    let raf = 0;
    let x = -100, y = -100, rx = -100, ry = -100;

    const render = () => {
      rx += (x - rx) * 0.17;
      ry += (y - ry) * 0.17;
      if (dot) dot.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      if (ring) ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.35) raf = requestAnimationFrame(render);
      else raf = 0;
    };

    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (dot) dot.style.opacity = "1";
      if (ring) {
        ring.style.opacity = "1";
        const interactive = (event.target as HTMLElement).closest("a,button,input,textarea,select,[role='button']");
        ring.classList.toggle("is-hover", Boolean(interactive));
      }
      if (!reduced && finePointer && !raf) raf = requestAnimationFrame(render);
    };
    const leave = () => {
      if (dot) dot.style.opacity = "0";
      if (ring) ring.style.opacity = "0";
    };
    const scroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
    };
    const cards = page.querySelectorAll<HTMLElement>(".mn-page-track-grid article,.mn-event-rounds article,.mn-event-tool-grid article,.mn-contact-coordinator-grid article,.mn-contact-route-grid a,.mn-event-prizes");
    const tilt = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--card-tilt-x", `${(0.5 - py) * 3.5}deg`);
      card.style.setProperty("--card-tilt-y", `${(px - 0.5) * 3.5}deg`);
    };
    const reset = (card: HTMLElement) => {
      card.style.removeProperty("--card-tilt-x");
      card.style.removeProperty("--card-tilt-y");
    };
    const onLeave = (event: Event) => reset(event.currentTarget as HTMLElement);

    if (finePointer && !reduced) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerleave", leave);
      cards.forEach(card => {
        card.addEventListener("pointermove", tilt);
        card.addEventListener("pointerleave", onLeave);
      });
    }
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
      cards.forEach(card => {
        card.removeEventListener("pointermove", tilt);
        card.removeEventListener("pointerleave", onLeave);
        reset(card);
      });
    };
  }, []);

  return <>
    <div className="mn-page-visual-layer" aria-hidden="true"><ParticleField /><MechanicalScene /></div>
    <span className="mn-page-cursor-dot" aria-hidden="true" />
    <span className="mn-page-cursor-ring" aria-hidden="true" />
    <span className="mn-page-scroll-progress" aria-hidden="true" />
  </>;
}

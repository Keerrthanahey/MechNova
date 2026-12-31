"use client";

import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// GSAP ScrollTrigger reveals for content blocks. Each element animates once, as it enters the view.
// Skipped entirely when the visitor prefers reduced motion, so content is always visible.
export default function ScrollReveal() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".mn27-track, .mn27-roadmap article, .mn27-register-card").forEach((el) => {
        // fromTo with explicit end values: the site's CSS keeps these blocks at opacity 0 until revealed,
        // so gsap.from() would animate toward that hidden value and leave the content invisible.
        gsap.fromTo(el,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            immediateRender: false,
            clearProps: "transform",
            scrollTrigger: { trigger: el, start: "top 88%", once: true }
          });
      });
    });
    return () => ctx.revert();
  }, []);
  return null;
}

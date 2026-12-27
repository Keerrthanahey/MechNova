"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    const context = gsap.context(() => {
      const page = document.querySelector<HTMLElement>(".mn-page");
      if (!page) return;

      const reveal = [
        ".mn-page-hero > *",
        ".mn-page-section-label",
        ".mn-page-section-heading",
        ".mn-page-split",
        ".mn-page-track-grid > *",
        ".mn-event-rounds > article",
        ".mn-page-event-facts > *",
        ".mn-event-tool-grid > article",
        ".mn-event-guidelines > article",
        ".mn-event-prizes",
        ".mn-registration-layout > *",
        ".mn-contact-coordinator-grid > *",
        ".mn-contact-faculty",
        ".mn-contact-enquiry-layout > *",
        ".mn-contact-route-grid > *",
        ".mn-contact-faq"
      ].join(",");

      gsap.utils.toArray<HTMLElement>(reveal).forEach((element, index) => {
        gsap.fromTo(element,
          { autoAlpha: 0, y: 26 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            delay: element.matches(".mn-page-hero > *") ? Math.min(index * 0.07, 0.28) : 0,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: { trigger: element, start: "top 88%", once: true }
          }
        );
      });

      gsap.fromTo(".mn-page-stats > *",
        { autoAlpha: 0, y: 18 },
        {
          autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.1, ease: "power2.out",
          scrollTrigger: { trigger: ".mn-page-stats", start: "top 86%", once: true }
        }
      );

      gsap.utils.toArray<HTMLElement>(".mn-page-track-grid article,.mn-event-rounds article,.mn-event-tool-grid article,.mn-contact-coordinator-grid article,.mn-contact-route-grid article").forEach(card => {
        const enter = () => gsap.to(card, { y: -5, duration: 0.22, ease: "power2.out" });
        const leave = () => gsap.to(card, { y: 0, duration: 0.3, ease: "power2.out" });
        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointerleave", leave);
        card.addEventListener("focusin", enter);
        card.addEventListener("focusout", leave);
        ScrollTrigger.addEventListener("refresh", () => {});
      });

      const nav = page.querySelector<HTMLElement>(".mn-page-nav");
      if (nav) {
        const updateNav = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
        updateNav();
        window.addEventListener("scroll", updateNav, { passive: true });
        ScrollTrigger.addEventListener("refresh", updateNav);
      }

      gsap.fromTo(".mn-page-hero h1",
        { y: 34, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, delay: 0.12, ease: "power3.out" }
      );
    }, document.body);

    return () => {
      cancelAnimationFrame(frame);
      context.revert();
      lenis.destroy();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return null;
}

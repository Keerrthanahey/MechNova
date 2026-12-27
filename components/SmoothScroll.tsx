"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  const pathname = usePathname();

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

    let removeNavScroll = () => {};
    const context = gsap.context(() => {
      const page = document.querySelector<HTMLElement>(".mn-page");
      if (!page) return;

      const reveal = [
        ".mn-page-hero .mn-page-eyebrow",\n        ".mn-page-hero .mn-page-index",\n        ".mn-page-hero h1",\n        ".mn-page-hero .mn-page-lead",\n        ".mn-page-hero .mn-page-actions",\n        ".mn-page-hero .mn-page-hero-meta",\n        ".mn-page-hero .mn-page-hero-mark",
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

      const nav = page.querySelector<HTMLElement>(".mn-page-nav");
      if (nav) {
        const updateNav = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
        updateNav();
        window.addEventListener("scroll", updateNav, { passive: true });
        removeNavScroll = () => window.removeEventListener("scroll", updateNav);
      }

      gsap.fromTo(".mn-page-hero h1",
        { y: 34, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, delay: 0.12, ease: "power3.out" }
      );
    }, document.body);

    return () => {
      removeNavScroll();
      cancelAnimationFrame(frame);
      context.revert();
      lenis.destroy();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [pathname]);

  return null;
}

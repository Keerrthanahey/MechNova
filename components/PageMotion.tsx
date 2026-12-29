"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".mn27, .mn-page");
    if (!root) return;

    const nav = root.querySelector<HTMLElement>(".mn27-nav, .mn-page-nav");
    const onScroll = () => nav?.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      return () => window.removeEventListener("scroll", onScroll);
    }

    const candidates = root.querySelectorAll<HTMLElement>(
      ".mn27-hero-copy > *, .mn27-hero-model, .mn27-about-grid > *, .mn27-about-copy h3, .mn27-about-copy p, .mn27-overline, .mn27-stage h3, .mn27-stage > p, .mn27-stage-output, .mn27-track-main h3, .mn27-track-main p, .mn27-event-board > *, .mn27-heading-row > *, .mn27-stage, .mn27-proof-layout > *, .mn27-track, .mn27-register-layout > *, .mn27-contact-copy > *, .mn-page-split > *, .mn-page-section-heading > *, .mn-page-track-grid article, .mn-event-rounds article, .mn-event-tool-grid article, .mn-event-guidelines article, .mn-contact-coordinator-grid article, .mn-contact-enquiry-layout > *, .mn-unified-faq-heading > *, .mn-unified-faq-item"
    );

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    candidates.forEach((element, index) => {
      element.classList.add("mn-reveal");
      element.dataset.revealDelay = String(index % 4);
      observer.observe(element);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}

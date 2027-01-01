"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".mn27, .mn-page, .mn-board-shell, .mn-judge-shell, .mn-att");
    if (!root) return;

    const nav = root.querySelector<HTMLElement>(".mn27-nav, .mn-page-nav, .mn-board-header, .mn-judge-header");
    const onScroll = () => nav?.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      return () => window.removeEventListener("scroll", onScroll);
    }

    const candidates = root.querySelectorAll<HTMLElement>(
      ".mn27-hero-copy > *, .mn27-hero-model, .mn27-hero-data > div, .mn27-about-grid > *, .mn27-about-copy > *, .mn27-overline, .mn27-stage, .mn27-stage h3, .mn27-stage > p, .mn27-stage-output, .mn27-track, .mn27-track-main > *, .mn27-event-board > *, .mn27-event-facts > div, .mn27-heading-row > *, .mn27-proof-layout > *, .mn27-register-layout > *, .mn27-register-card > *, .mn27-contact-copy > *, .mn27-stats > div, .mn-page-hero-meta > span, .mn-page-stats > div, .mn-page-split > *, .mn-page-section-label, .mn-page-section-heading > *, .mn-page-track-grid article, .mn-event-rounds article, .mn-event-tool-grid article, .mn-event-guidelines article, .mn-page-event-grid > *, .mn-event-important, .mn-event-prizes, .mn-round-paths > div, .mn-contact-coordinator-grid article, .mn-contact-faculty > div, .mn-contact-support-list > span, .mn-contact-enquiry-layout > *, .mn-registration-form, .mn-contact-form, .mn-unified-faq-heading > *, .mn-unified-faq-item, .mn-page-footer > *, .mn-board-card, .mn-board-final-grid article, .mn-board-table-wrap, .mn-judge-login, .mn-judge-team-list, .mn-judge-score-panel, .mn-judge-table-section, .mn-att-card, .mn-att-kpis > div, .mn-att-table-wrap, .mn-att-scan"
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

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { animate } from "framer-motion";

export default function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".mn27, .mn-page, .mn-board-shell, .mn-judge-shell, .mn-att");
    if (!root) return;

    const nav = root.querySelector<HTMLElement>(".mn27-nav, .mn-page-nav, .mn-board-header, .mn-judge-header");
    const onScroll = () => nav?.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      return () => window.removeEventListener("scroll", onScroll);
    }

    const candidates = root.querySelectorAll<HTMLElement>(
      ".mn27-centered-content > *, .mn27-centered-meta > div, .mn27-countdown > div, .mn27-about-grid > *, .mn27-roadmap-line article, .mn27-track, .mn27-register-layout > *, .mn27-contact-copy > *, .mn-page-hero > :not(.mn-page-visual-layer), .mn-page-section-label, .mn-page-section-heading > *, .mn-page-track-grid article, .mn-event-rounds article, .mn-event-tool-grid article, .mn-event-guidelines article, .mn-page-event-grid > *, .mn-contact-coordinator-grid article, .mn-contact-enquiry-layout > *, .mn-registration-form, .mn-contact-form, .mn-unified-faq-heading > *, .mn-unified-faq-item, .mn-page-footer > *, .mn-board-card, .mn-board-final-grid article, .mn-board-table-wrap, .mn-judge-login, .mn-judge-team-list, .mn-judge-score-panel, .mn-judge-table-section, .mn-att-card, .mn-att-kpis > div, .mn-att-table-wrap, .mn-att-scan"
    );

    const controls: Array<{ stop: () => void }> = [];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target as HTMLElement;
        element.classList.add("is-visible");
        const control = animate(
          element,
          { opacity: [0, 1], y: [16, 0], scale: [0.985, 1] },
          { duration: 0.56, delay: Number(element.dataset.revealDelay || 0) * 0.045, ease: [0.22, 1, 0.36, 1] }
        );
        controls.push(control);
        observer.unobserve(element);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    candidates.forEach((element, index) => {
      element.classList.add("mn-reveal");
      element.dataset.revealDelay = String(index % 3);
      observer.observe(element);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
      controls.forEach((control) => control.stop());
    };
  }, [pathname]);

  return null;
}

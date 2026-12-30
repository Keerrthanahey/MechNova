"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import type { ReactNode } from "react";

type FAQItem = { question: string; answer: string };

export default function MechNovaFAQ({
  items,
  number,
  id,
  eyebrow = "GOOD TO KNOW",
  title = <>QUESTIONS,<br /><em>ANSWERED.</em></>,
  intro = "Clear answers to help you plan your MechNova experience."
}: {
  items: FAQItem[];
  number: string;
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  intro?: string;
}) {
  const [query, setQuery] = useState("");
  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(normalized));
  }, [items, query]);

  return (
    <section id={id} className="mn-unified-faq" aria-labelledby={`mn-faq-title-${number}`}>
      <div className="mn-unified-faq-label"><span>{number}</span><i /> FREQUENTLY ASKED QUESTIONS</div>
      <div className="mn-unified-faq-heading">
        <div>
          <p>{eyebrow}</p>
          <h2 id={`mn-faq-title-${number}`}>{title}</h2>
        </div>
        <p className="mn-unified-faq-intro">{intro}</p>
      </div>
      <div className="mn-faq-search-wrap">
        <Search size={17} aria-hidden="true" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search questions, rounds, registration..." aria-label="Search frequently asked questions" />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear FAQ search"><X size={16}/></button>}
        <span>{filteredItems.length} / {items.length}</span>
      </div>
      <div className="mn-unified-faq-list">
        {filteredItems.length ? filteredItems.map((item, index) => (
          <details className="mn-unified-faq-item" key={item.question}>
            <summary>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <b>{item.question}</b>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className="mn-unified-faq-answer"><p>{item.answer}</p></div>
          </details>
        )) : <p className="mn-faq-empty">No matching questions. Try another search term or contact the organising team.</p>}
      </div>
    </section>
  );
}

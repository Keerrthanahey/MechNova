"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

type Card = { id: number; name: string; team: string | null; unstopId: string | null; complete: boolean; token: string };

// Printable QR cards for participants. The QR encodes only a signed token, never personal details.
// Admin-only: the token list comes from an admin-authenticated API.
export default function AttendanceQrCards() {
  const [cards, setCards] = useState<Card[]>([]);
  const [images, setImages] = useState<Record<number, string>>({});
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/attendance/qr", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(response.status === 401 ? "Sign in as an administrator on the Attendance Desk first." : data.error || "Could not load QR cards.");
        setCards(data.participants);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load QR cards.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next: Record<number, string> = {};
      for (const c of cards) next[c.id] = await QRCode.toDataURL(c.token, { margin: 1, width: 180, errorCorrectionLevel: "M" });
      if (!cancelled) setImages(next);
    })();
    return () => { cancelled = true; };
  }, [cards]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter((c) => [c.name, c.team || "", c.unstopId || "", String(c.id)].some((v) => v.toLowerCase().includes(q)));
  }, [cards, query]);

  return (
    <main className="mn-judge-shell mn-att">
      <header className="mn-judge-header">
        <Link href="/attendance" className="mn-judge-brand">MN<span>/</span>27 <small>QR CARDS</small></Link>
        <div><Link href="/attendance">BACK TO ATTENDANCE</Link></div>
      </header>
      <section className="mn-judge-title">
        <div>
          <span>ASME VIT CHENNAI · ADMIN</span>
          <h1>PARTICIPANT <em>QR CARDS.</em></h1>
          <p>Print one card per participant for check-in. Each code holds only an opaque token.</p>
        </div>
      </section>
      <div className="mn-att-toolbar">
        <label className="mn-att-search">SEARCH
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, team or Unstop ID" />
        </label>
        <button type="button" className="mn-att-export" onClick={() => window.print()}>PRINT</button>
      </div>
      {loading && <p className="mn-att-note">Generating cards…</p>}
      {error && <p className="mn-judge-error" role="alert">{error}</p>}
      <div className="mn-att-cards">
        {shown.map((c) => (
          <article key={c.id} className="mn-att-card">
            {images[c.id] ? <img src={images[c.id]} alt={`QR code for registration ${c.id}`} width={180} height={180} /> : <div className="mn-att-qr-placeholder" />}
            <strong>{c.name}</strong>
            <small>{c.team || "Individual"}</small>
            <small>ID {c.id}{c.unstopId ? ` · ${c.unstopId}` : ""}{c.complete ? "" : " · INCOMPLETE"}</small>
          </article>
        ))}
      </div>
    </main>
  );
}

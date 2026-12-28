"use client";

import { useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import MechNovaFAQ from "@/components/MechNovaFAQ";
import {
  ArrowDown, ArrowDownRight, ArrowUpRight, Activity, CalendarDays,
  CheckCircle2, Clock3, Cog, ExternalLink, MapPin, Menu, Send,
  Users, Waves, Bot, CarFront, CircleDot, X, Zap, Cpu, Layers3,
  Gauge, ChevronDown
} from "lucide-react";

const MechanicalScene = dynamic(() => import("../components/MechanicalScene"), { ssr: false, loading: () => <div className="mn27-mechanical-loading" aria-label="Loading mechanical assembly" /> });

const asmeUrl = "https://asme-vit-chennai-student-chapter.vercel.app/";

function RegistrationLink({ className, children }: { className: string; children: ReactNode }) {
  return <a className={className} href="/register">{children}</a>;
}

const tracks = [
  { n: "01", title: "Machine Design & Mechanisms", short: "DESIGN", desc: "Reimagine mechanisms, machine elements and practical product design.", detail: "Motion, mechanisms, components, structures and product thinking.", icon: Cog },
  { n: "02", title: "Thermal & Energy Systems", short: "THERMAL", desc: "Explore heat transfer, energy conversion and system efficiency.", detail: "Thermodynamics, fluid flow and energy systems.", icon: CircleDot },
  { n: "03", title: "Sustainable Energy & Materials", short: "SUSTAINABILITY", desc: "Develop cleaner energy ideas and rethink how materials are used.", detail: "Resource efficiency, responsible materials and lower-impact solutions.", icon: Waves },
  { n: "04", title: "Robotics & Automation", short: "ROBOTICS", desc: "Create systems that sense, decide and act in the physical world.", detail: "Mechanisms, electronics, control and intelligent automation.", icon: Bot },
  { n: "05", title: "Automobile Innovation", short: "MOBILITY", desc: "Engineer better mobility through performance, safety and usability.", detail: "Vehicle systems, performance, safety and user experience.", icon: CarFront }
];

const stages = [
  { n: "01", title: "Break it down.", label: "UNDERSTAND", desc: "Read the brief, identify the real need and define what a successful solution must achieve.", output: "PROBLEM DEFINITION", icon: Layers3 },
  { n: "02", title: "Work through it.", label: "ENGINEER", desc: "Explore concepts, compare approaches and account for technical and practical constraints.", output: "CONCEPT + CONSTRAINT ANALYSIS", icon: Cpu },
  { n: "03", title: "Make the case.", label: "PRESENT", desc: "Communicate your solution, explain the engineering decisions and respond to the review panel.", output: "FINAL PRESENTATION", icon: Gauge }
];

function Countdown() {
  const [left, setLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const target = new Date("2027-01-08T09:00:00+05:30").getTime();
    const tick = () => {
      const remaining = Math.max(0, target - Date.now());
      setLeft({
        days: Math.floor(remaining / 86400000),
        hours: Math.floor(remaining / 3600000) % 24,
        minutes: Math.floor(remaining / 60000) % 60,
        seconds: Math.floor(remaining / 1000) % 60
      });
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);
  return <div className="mn27-countdown" aria-label="Countdown to MechNova">
    {Object.entries(left).map(([unit, value]) => <div key={unit}><strong>{String(value).padStart(2, "0")}</strong><span>{unit}</span></div>)}
  </div>;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);

  useEffect(() => {
    const root = document.querySelector(".mn27");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("motion-ready");
    const targets = root.querySelectorAll(".mn27-section-tag,.mn27-heading-row,.mn27-stage,.mn27-track,.mn27-event-board,.mn27-console,.mn27-reasons article,.mn27-faq-item,.mn27-register-card,.mn27-archive-grid .archive-card,.mn27-archive-note,.mn27-status-row,.mn27-build-caption,.mn27-contact-form");
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("mn27-revealed"); observer.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    targets.forEach((target) => observer.observe(target));
    return () => { observer.disconnect(); root.classList.remove("motion-ready"); };
  }, []);

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".mn27-nav");
    const onScroll = () => nav?.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".mn27");
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!root || !finePointer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dot = root.querySelector<HTMLElement>(".mn27-cursor-dot");
    const ring = root.querySelector<HTMLElement>(".mn27-cursor-ring");
    const hint = root.querySelector<HTMLElement>(".mn27-cursor-hint");
    if (!dot || !ring) return;

    let pointerX = -100, pointerY = -100;
    let ringX = -100, ringY = -100;
    let raf = 0;
    let activeMagnet: HTMLElement | null = null;

    const render = () => {
      ringX += (pointerX - ringX) * 0.16;
      ringY += (pointerY - ringY) * 0.16;
      dot.style.transform = `translate3d(${pointerX}px,${pointerY}px,0) translate(-50%,-50%)`;
      ring.style.transform = `translate3d(${ringX}px,${ringY}px,0) translate(-50%,-50%)`;
      raf = requestAnimationFrame(render);
    };
    const move = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(render);

      const target = (event.target as HTMLElement).closest<HTMLElement>(".mn27-btn,.mn27-register");
      if (activeMagnet && activeMagnet !== target) {
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
      }
      activeMagnet = target;
      if (activeMagnet) {
        const rect = activeMagnet.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.10;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.10;
        activeMagnet.style.setProperty("--magnet-x", `${dx}px`);
        activeMagnet.style.setProperty("--magnet-y", `${dy}px`);
      }
    };
    const setHover = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      const interactive = target.closest("a,button,[role='button'],input,textarea,select,.mn27-wheel");
      ring.classList.toggle("is-hover", Boolean(interactive));
      ring.classList.toggle("is-drag", Boolean(target.closest(".mn27-wheel.is-dragging")));
      if (hint) hint.textContent = target.closest(".mn27-wheel") ? "DRAG TO ROTATE" : "MOVE TO EXPLORE";
    };
    const down = () => ring.classList.add("is-press");
    const up = () => ring.classList.remove("is-press");
    const leave = () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
      if (activeMagnet) {
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
        activeMagnet = null;
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    root.addEventListener("pointerover", setHover);
    root.addEventListener("pointerout", setHover);
    root.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      root.removeEventListener("pointerover", setHover);
      root.removeEventListener("pointerout", setHover);
      root.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
      if (activeMagnet) {
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
      }
    };
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".mn27");
    if (!root || window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = root.querySelectorAll<HTMLElement>(".mn27-track,.archive-card,.mn27-stage");
    const onMove = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--tilt-x", `${(x - 0.5) * 5}deg`);
      card.style.setProperty("--tilt-y", `${(0.5 - y) * 5}deg`);
    };
    const reset = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement;
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    };
    cards.forEach(card => {
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", reset);
      card.addEventListener("pointercancel", reset);
    });
    return () => cards.forEach(card => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", reset);
      card.removeEventListener("pointercancel", reset);
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  }, []);

  const nav = <>
    <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
    <a href="#build" onClick={() => setMenuOpen(false)}>THE BUILD</a>
    <a href="#tracks" onClick={() => setMenuOpen(false)}>PROBLEMS</a>
    
    <a href="#event" onClick={() => setMenuOpen(false)}>EVENT</a>
    <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
    <a href="/register" onClick={() => setMenuOpen(false)}>PARTICIPANTS</a>
    <a href="/contact" onClick={() => setMenuOpen(false)}>CONTACT</a>
  </>;

  return <main className="mn27" id="top" data-theme="dark">
    <span className="mn27-cursor-dot" aria-hidden="true" /><span className="mn27-cursor-ring" aria-hidden="true" />
    <span className="mn27-cursor-hint" aria-hidden="true">MOVE TO EXPLORE</span>
    <a className="mn27-skip" href="#registration">SKIP TO REGISTRATION <ArrowUpRight size={13} /></a>
    <div className="mn27-ticker">
      <div>08—09 JAN 2027 · VIT CHENNAI <b>·</b> ENGINEERING HACKATHON <b>·</b> FIVE TECHNICAL TRACKS <b>·</b> OPEN TO ALL COLLEGES <b>·</b> PARTNER ENQUIRIES OPEN <b>·</b> 08—09 JAN 2027 <b>·</b> ENGINEERING HACKATHON <b>·</b> FIVE TECHNICAL TRACKS <b>·</b> OPEN TO ALL COLLEGES <b>·</b></div>
    </div>

    <header className="mn27-nav">
      <a className="mn27-brand" href="#top" aria-label="MechNova home">
        <img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" />
      </a>
      <nav className="mn27-navlinks">{nav}</nav>
      <div className="mn27-navactions">
        <a className="mn27-chapter" href={asmeUrl} target="_blank" rel="noreferrer">ASME CHAPTER <ExternalLink size={12} /></a>
        <RegistrationLink className="mn27-register">PARTICIPANT REGISTRATION <ArrowUpRight size={15} /></RegistrationLink>
      </div>
      <button className="mn27-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
    </header>
    {menuOpen && <nav className="mn27-mobile">{nav}<RegistrationLink className="mn27-mobile-register">REGISTER AS A PARTICIPANT <ArrowUpRight size={14} /></RegistrationLink><a href={asmeUrl} target="_blank" rel="noreferrer">ASME CHAPTER <ExternalLink size={12} /></a></nav>}

    <section className="mn27-hero">
      <div className="mn27-hero-grid" />
      
      <div className="mn27-hero-copy">
        <div className="mn27-kicker"><i /> ASME VIT CHENNAI PRESENTS <span>· NEW YEAR EDITION / 2027</span></div>
        <p className="mn27-hero-label">14-HOUR HYBRID ENGINEERING HACKATHON · 9 AM—4 PM BOTH DAYS</p>
        <h1>THINK IT.<br /><em>ENGINEER</em> IT.<br />MAKE IT <span>WORK.</span></h1>
        <p className="mn27-hero-desc">A 14-hour hybrid mechanical, robotics and smart-systems hackathon, with seven scheduled hours each day from 9:00 AM to 4:00 PM. Choose a track, define a real-world problem, build your solution and present it to the jury.</p>
        <div className="mn27-hero-ctas">
          <RegistrationLink className="mn27-btn mn27-btn-lime">REGISTER AS A PARTICIPANT <ArrowUpRight size={16} /></RegistrationLink>
          <a className="mn27-btn mn27-btn-quiet" href="#build">EXPLORE THE BUILD <ArrowDownRight size={16} /></a>
        </div>
        <div className="mn27-hero-count"><span>COUNTDOWN TO LAUNCH / IST</span><Countdown /></div>
      <div className="mn27-hero-data">
          <div><CalendarDays /><span><b>08—09 JAN 2027</b><small>DATES</small></span></div>
          <div><MapPin /><span><b>VIT CHENNAI</b><small>VENUE</small></span></div>
          <div><Clock3 /><span><b>9 AM—4 PM</b><small>ON-CAMPUS HOURS</small></span></div>
        </div>
      </div>
      <div className="mn27-hero-model mn27-hero-editorial">
        <div className="mn27-hero-visual mn27-hero-animation-only">
          <MechanicalScene />
        </div>
      </div>
      <div className="mn27-hero-bottom"><span>VIT CHENNAI · TAMIL NADU</span><a href="#about">SCROLL TO EXPLORE <ArrowDown size={14} /></a><span>MN / 2027</span></div>
    </section>

    <section className="mn27-stats" aria-label="Event facts">
      <div><strong>05</strong><span>ENGINEERING TRACKS</span></div>
      <div><strong>01—05</strong><span>MEMBERS PER TEAM</span></div>
      <div><strong>02</strong><span>EVENT DAYS</span></div>
      <div><strong>ALL</strong><span>COLLEGES WELCOME</span></div>
      
    </section>

    <section className="mn27-about mn27-wrap" id="about">
      <div className="mn27-section-tag"><span>01</span> ABOUT MECHNOVA <i /></div>
      <div className="mn27-about-grid">
        <div><p className="mn27-overline">REAL PROBLEMS. ENGINEERING THINKING.</p><h2>IDEAS ARE<br />ONLY THE <em>START.</em></h2></div>
        <div className="mn27-about-copy">
          <h3>Engineering is what happens after the idea.</h3>
          <p>MechNova: New Year Edition is a 14-hour hybrid mechanical, robotics and smart-systems hackathon organised by the American Society of Mechanical Engineers – VIT Chennai Student Section (ASME VITC), on 8 and 9 January 2027 at Vellore Institute of Technology, Chennai.</p>
          <p>There are no fixed problem statements. Teams choose one of five tracks, identify a real-world problem and develop their own solution. The event moves from mandatory online PPT/PDF shortlisting to a hybrid build phase and a strictly offline final evaluation.</p>
          <a className="mn27-textlink" href="#build">SEE HOW THE CHALLENGE WORKS <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>

    <section className="mn27-build" id="build">
      <div className="mn27-wrap">
        <div className="mn27-section-tag"><span>02</span> THE BUILD <i /></div>
        <div className="mn27-heading-row"><div><p className="mn27-overline">FROM BRIEF TO ENGINEERING DECISION</p><h2>EVERY BUILD<br />STARTS IN <em>PIECES.</em></h2></div><p>MechNova is open innovation: choose one track, define your own problem, document the work and explain why your solution makes sense.</p></div>
        <div className="mn27-stage-grid">
          {stages.map((s, i) => <article className="mn27-stage" key={s.n}>
            <div className="mn27-stage-top"><span>{s.n} / 03</span><span>{s.label}</span></div>
            <div className="mn27-stage-art"><div className={"mn27-stage-shape shape-" + (i + 1)}><s.icon strokeWidth={1.2} /><b>{s.n}</b></div><span className="mn27-art-coordinate">MECHNOVA · PROCESS STUDY</span></div>
            <h3>{s.title}</h3><p>{s.desc}</p>
            <div className="mn27-stage-output"><small>PROCESS OUTPUT</small><b>{s.output}</b></div>
          </article>)}
        </div>
        <div className="mn27-build-caption"><span>THE ENGINEERING LOOP</span><p>DEFINE <b>→</b> EXPLORE <b>→</b> EVALUATE <b>→</b> PRESENT</p></div>
      </div>
    </section>

    <section className="mn27-works mn27-wrap" id="works">
      <div className="mn27-section-tag"><span>04</span> THE STANDARD <i /></div>
      <div className="mn27-works-layout">
        <div><p className="mn27-overline">NOT JUST A PRESENTATION</p><h2>IT HAS TO<br /><em>WORK.</em></h2><p>A strong solution goes beyond a good-looking slide. It should answer the brief, respect the constraints and explain how the idea can work in practice.</p></div>
        <div className="mn27-prototype">
          <div className="mn27-prototype-head"><span><i /> SYSTEM CHECK / MN-27</span><span>LIVE CONCEPT</span></div>
          <div className="mn27-prototype-visual"><div className="mn27-prototype-orbit orbit-a" /><div className="mn27-prototype-orbit orbit-b" /><div className="mn27-prototype-core"><Cog /><small>MECHANISM<br />01</small></div><div className="mn27-prototype-node node-a">INPUT</div><div className="mn27-prototype-node node-b">CONTROL</div><div className="mn27-prototype-node node-c">OUTPUT</div></div>
          <div className="mn27-prototype-foot"><span>CONCEPT → ANALYSIS → VALIDATION</span><b><i /> SYSTEM READY</b></div>
        </div>
      </div>
    </section>

    <section className="mn27-proof" id="event">
      <div className="mn27-wrap mn27-proof-layout">
        <div className="mn27-proof-copy"><div className="mn27-section-tag"><span>03</span> EVENT / 2027 <i /></div><p className="mn27-overline">THE NEXT CHALLENGE IS HERE</p><h2>TWO DAYS.<br /><em>ONE SHARED</em><br />CHALLENGE.</h2><p>A 14-hour hybrid mechanical, robotics and smart-systems hackathon, ending with a mandatory in-person final review and live demo at Kamaraj Auditorium.</p></div>
        <div className="mn27-event-board">
          <div className="mn27-board-head"><span>MECHNOVA / EVENT SPECIFICATION</span><span>CHENNAI · 2027</span></div>
          <div className="mn27-date"><small>JANUARY</small><strong>08<span>—</span>09</strong><b>2027</b></div>
          <div className="mn27-event-facts">
            <div><CalendarDays /><span><small>DATES</small><b>8—9 JANUARY 2027</b></span></div>
            <div><Clock3 /><span><small>TIME</small><b>14 HOURS · 9 AM—4 PM BOTH DAYS</b></span></div>
            <div><MapPin /><span><small>DAY 1 VENUE</small><b>AB3 · ROOMS 201, 301 &amp; 401</b></span></div>
            <div><MapPin /><span><small>DAY 2 VENUE</small><b>KAMARAJ AUDITORIUM</b></span></div>
            <div><Users /><span><small>ELIGIBILITY</small><b>ALL COLLEGES · TEAMS OF 1—5</b></span></div>
            <div><Zap /><span><small>FORMAT</small><b>HYBRID BUILD · OFFLINE FINALE</b></span></div>
          </div>
          <div className="mn27-board-foot"><span>HOSTED BY ASME VIT CHENNAI STUDENT SECTION</span><span>MN / 027</span></div>
        </div>
      </div>
    </section>

    <section className="mn27-tracks mn27-wrap" id="tracks">
      <div className="mn27-section-tag"><span>04</span> TECHNICAL DOMAINS <i /></div>
      <div className="mn27-heading-row"><div><p className="mn27-overline">PICK YOUR STARTING POINT</p><h2>FIVE TRACKS.<br /><em>ONE MINDSET.</em></h2></div><p>Choose the engineering field that interests you. Bring your perspective, then follow the problem wherever it leads.</p></div>
      <div className="mn27-track-list">
        {tracks.map(t => <article className="mn27-track" key={t.n} role="button" tabIndex={0} onClick={() => setSelectedTrack(t.n)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedTrack(t.n); } }}><span className="mn27-track-no">{t.n}</span><div className="mn27-track-icon"><t.icon size={24} strokeWidth={1.4} /></div><div className="mn27-track-main"><h3>{t.title}</h3><p>{t.desc}</p></div><div className="mn27-track-detail"><small>{t.short}</small><p>{t.detail}</p></div><ArrowUpRight className="mn27-track-arrow" size={18} /></article>)}
      </div>
    </section>


    <section className="mn27-why mn27-wrap" id="why">
      <div className="mn27-section-tag"><span>08</span> WHY MECHNOVA <i /></div>
      <div className="mn27-heading-row"><div><p className="mn27-overline">MAKE THE TIME COUNT</p><h2>LEARN BY<br /><em>WORKING THROUGH IT.</em></h2></div><p>Not just a place to share an idea. A place to question it, test the reasoning and communicate what you have learned.</p></div>
      <div className="mn27-reasons">{reasons.map(([n, title, desc]) => <article key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>)}</div>
    </section>

    <section className="mn27-register-panel" id="registration">
      <div className="mn27-wrap mn27-register-layout">
        <div><div className="mn27-section-tag"><span>05</span> PARTICIPATION <i /></div><p className="mn27-overline">YOUR IDEA HAS A PLACE HERE</p><h2>READY TO<br /><em>GET TO WORK?</em></h2><p>Register individually on this website. Teams of 1–5 are welcome; registration is free.</p><RegistrationLink className="mn27-btn mn27-btn-dark">PARTICIPANT REGISTRATION <ArrowUpRight size={15} /></RegistrationLink></div>
        <div className="mn27-register-card"><div className="mn27-register-card-head"><Users /><span>PARTICIPANT INFORMATION</span></div><h3>Make your next idea count.</h3><p>Submit your own participant details here. Shortlisted teams must attend the offline finale at Kamaraj Auditorium on 9 January.</p><div className="mn27-register-state"><i className="is-live" />WEBSITE REGISTRATION REQUIRED</div><div className="mn27-register-foot"><Activity size={15} /><span><b>TEAM SIZE</b><small>1–5 MEMBERS · OPEN TO ALL COLLEGES</small></span></div></div>
      </div>
    </section>

    <MechNovaFAQ number="06" eyebrow="GOOD TO KNOW" intro="The practical details, in one place." items={[
      { question: "What is MechNova?", answer: "MechNova is an engineering hackathon organised by ASME VIT Chennai Student Section on 8–9 January 2027." },
      { question: "Are fixed problem statements provided?", answer: "No. Choose one of the five technical tracks, identify a real-world problem and define your own solution." },
      { question: "Who can participate?", answer: "Undergraduate and postgraduate students from all colleges and universities are welcome. You can participate individually or in a team of up to five." },
      { question: "How does shortlisting work?", answer: "Round 0 is a mandatory online PPT/PDF submission. Shortlisted teams receive the next-stage instructions by email." },
      { question: "Can we work remotely on Day 1?", answer: "Yes. The build phase on 8 January is hybrid. You may work remotely or optionally use the designated AB3 classrooms at VIT Chennai." },
      { question: "Is the final day online?", answer: "No. The final review and live demonstration on 9 January at Kamaraj Auditorium are in person and compulsory for shortlisted teams." },
      { question: "Do organisers provide equipment or software?", answer: "No. Bring the hardware, components, fabrication tools and software licences your project requires." },
      { question: "Is accommodation available?", answer: "No. Overnight campus stay, accommodation and meals are not provided. Participants must arrange their own travel and stay." },
      { question: "Are prizes announced?", answer: "Prize and certificate details will be shared through official event updates." },
      { question: "Where can I ask for help?", answer: "For participant support or event-related questions, use the Contact page to reach the organising team." }
    ]} />

    <section className="mn27-contact" id="contact">
      <div className="mn27-wrap mn27-contact-copy">
        <div className="mn27-section-tag"><span>07</span> GET IN TOUCH <i /></div>
        <p className="mn27-overline">PARTICIPANT SUPPORT · PARTNERSHIPS · JUDGING</p>
        <h2>NEED A HAND?<br /><em>CONTACT THE TEAM.</em></h2>
        <p>For registration questions, event guidance or ways to support MechNova, reach the organising team through the contact page.</p>
        <a className="mn27-textlink" href="/contact">CONTACT THE ORGANISING TEAM <ArrowUpRight size={14} /></a>
      </div>
    </section>


    {selectedTrack && <div className="mn27-track-modal" role="dialog" aria-modal="true" aria-label="Track details" onClick={() => setSelectedTrack(null)}>
      <div className="mn27-track-modal-card" onClick={e => e.stopPropagation()}>
        <button className="mn27-modal-close" onClick={() => setSelectedTrack(null)} aria-label="Close track details"><X /></button>
        {tracks.filter(t => t.n === selectedTrack).map(t => <div key={t.n}><p className="mn27-overline">MECHNOVA / TRACK {t.n}</p><t.icon size={38} strokeWidth={1.2} /><h2>{t.title}</h2><p>{t.detail}</p><RegistrationLink className="mn27-btn mn27-btn-lime">PARTICIPANT REGISTRATION <ArrowUpRight size={15} /></RegistrationLink></div>)}
      </div>
    </div>}

    <footer className="mn27-footer">
      <a className="mn27-brand" href="#top" aria-label="MechNova home"><img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" /></a>
      <p>THINK IT. ENGINEER IT. MAKE IT WORK.</p>
      <div><a href="/register">PARTICIPANT REGISTRATION <ArrowUpRight size={12} /></a><a href="/contact">CONTACT THE TEAM <ArrowUpRight size={12} /></a><a href={asmeUrl} target="_blank" rel="noreferrer">ASME VIT CHENNAI <ExternalLink size={12} /></a><a href="#top">BACK TO TOP <ArrowUpRight size={12} /></a></div>
      <small>© 2027 MECHNOVA · VIT CHENNAI</small>
    </footer>
  </main>;
}
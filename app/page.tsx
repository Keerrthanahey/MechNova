"use client";

import { useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import MechNovaFAQ from "@/components/MechNovaFAQ";
import AnimatedStat from "@/components/AnimatedStat";
import {
  ArrowDown, ArrowDownRight, ArrowUpRight, Activity, CalendarDays,
  Clock3, Cog, ExternalLink, MapPin, Menu,
  Users, Waves, Bot, CarFront, CircleDot, X, Zap, Cpu, Layers3,
  Gauge
} from "lucide-react";
import { REGISTRATION_URL } from "@/lib/site";
import TiltCard from "@/components/TiltCard";
import ScrollReveal from "@/components/ScrollReveal";

const MechanicalScene = dynamic(() => import("../components/MechanicalScene"), { ssr: false, loading: () => <div className="mn27-mechanical-loading" aria-label="Loading mechanical assembly" /> });

const asmeUrl = "https://asme-vit-chennai-student-chapter.vercel.app/";

function RegistrationLink({ className, children }: { className: string; children: ReactNode }) {
  return <a className={className} href={REGISTRATION_URL}>{children}</a>;
}

const tracks = [
  { n: "01", title: "Machine Design & Mechanisms", short: "DESIGN", desc: "Improve how products, components and mechanisms work.", detail: "Scope: machine elements, mechanisms, structures and product design. Deliverable: a design concept supported by calculations, drawings, CAD or a physical demonstration.", icon: Cog },
  { n: "02", title: "Thermal & Energy Systems", short: "THERMAL", desc: "Work on heat, fluid flow, energy conversion and efficiency.", detail: "Scope: thermodynamics, heat transfer, fluid systems and energy conversion. Deliverable: a system concept with calculations, simulation, software or test evidence.", icon: CircleDot },
  { n: "03", title: "Sustainable Energy & Materials", short: "SUSTAINABILITY", desc: "Explore cleaner energy, resource efficiency and material choices.", detail: "Scope: renewable energy, circular use of materials and lower-impact processes. Deliverable: a feasible concept supported by performance, cost or impact estimates.", icon: Waves },
  { n: "04", title: "Robotics & Automation", short: "ROBOTICS", desc: "Develop systems that sense, control and act in the physical world.", detail: "Scope: mechanisms, sensors, control, embedded systems and automation. Deliverable: a system architecture, working software/simulation or hardware demonstration.", icon: Bot },
  { n: "05", title: "Automobile Innovation", short: "MOBILITY", desc: "Improve vehicle performance, safety, efficiency and usability.", detail: "Scope: vehicle systems, mobility, ergonomics, safety and powertrain concepts. Deliverable: a technical concept supported by analysis, simulation, software or a prototype.", icon: CarFront }
];

const stages = [
  { n: "00", title: "Start with an idea.", label: "ROUND 0 · PPT", desc: "Identify a problem, explain your concept and show why your proposed engineering direction matters. PPT submission only.", output: "20 MARKS · IDEA PRESENTATION", icon: Layers3 },
  { n: "01", title: "Engineer and simulate.", label: "ROUND 1 · DAY 1", desc: "Develop the concept through CAD, simulation, calculations or software. Submit the technical work at the end of Day 1.", output: "30 MARKS · SIMULATION & SOFTWARE", icon: Cpu },
  { n: "02", title: "Build or make the case.", label: "ROUND 2 · DAY 2", desc: "Demonstrate a physical hardware model, or present a technically grounded business model when hardware is not feasible.", output: "50 MARKS · HARDWARE / BUSINESS MODEL", icon: Gauge }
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
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pointerPosition, setPointerPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0);
      });
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const onPointerMove = (event: PointerEvent) => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        setPointerPosition({ x: Math.round(event.clientX), y: Math.round(event.clientY) });
      });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll(".mn27-roadmap-line article");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-visible", entry.isIntersecting));
    }, { threshold: 0.35 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const nav = <>
    <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
    <a href="#roadmap" onClick={() => setMenuOpen(false)}>EVENT FLOW</a>
    <a href="#tracks" onClick={() => setMenuOpen(false)}>TRACKS</a>
    <a href="#prizes" onClick={() => setMenuOpen(false)}>RECOGNITION</a>
    <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
    <a href={REGISTRATION_URL} onClick={() => setMenuOpen(false)}>PARTICIPANTS</a>
    <a href="/leaderboard" onClick={() => setMenuOpen(false)}>LEADERBOARD</a>
    <a href="/rubrics" onClick={() => setMenuOpen(false)}>JUDGING RUBRICS</a>
    <a href="/contact" onClick={() => setMenuOpen(false)}>CONTACT</a>
  </>;

  return <main className="mn27" id="top" data-theme="dark">
    <ScrollReveal />
    <MechanicalScene />
    <div className="mn27-scroll-gauge" aria-hidden="true"><span style={{ height: `${scrollProgress}%` }} /></div>
    <div className="mn27-coordinate-readout" aria-hidden="true">X: {String(pointerPosition.x).padStart(3, "0")} &nbsp; Y: {String(pointerPosition.y).padStart(3, "0")}</div>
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
        <span className="mn27-system-status"><i /> SYSTEM: ONLINE</span>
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
        <p className="mn27-hero-desc">Choose an engineering track, define a real-world problem, develop your solution and present it to the jury. Seven scheduled hours are available each day, from 9:00 AM to 4:00 PM.</p>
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
        <div className="mn27-hero-model-head"><span><i /> MECHANICAL SYSTEM STUDY</span><span>MN / TURBINE-01 · 3D</span></div>
        <div className="mn27-hero-visual mn27-hero-animation-only">
          <div className="mn27-hero-visual-grid" />
          <div className="mn27-hero-visual-copy"><small>MECHANICAL SYSTEMS / 2027</small><strong>DESIGN.<br/><em>ASSEMBLE.</em><br/>MAKE IT MOVE.</strong><span>INTERACTIVE 3D ASSEMBLY · MOVE POINTER / SCROLL</span></div>
          <div className="mn27-hero-visual-index"><span>01</span><span>12 TURBINE BLADES</span><span>360° STUDY</span></div>
          <div className="mn27-hero-visual-rule"><span>FIG. 01 — MECHNOVA ENGINEERING STUDY</span><span>SCROLL TO DISASSEMBLE ↓</span></div>
        </div>
        <div className="mn27-model-foot"><span>POINTER-RESPONSIVE · SCROLL-LINKED MOTION</span><span>ASME VIT CHENNAI</span></div>
      </div>
      <div className="mn27-hero-bottom"><span>VIT CHENNAI · TAMIL NADU</span><a href="#about">SCROLL TO EXPLORE <ArrowDown size={14} /></a><span>MN / 2027</span></div>
    </section>

    <section className="mn27-stats" aria-label="Event facts">
      <div><strong><AnimatedStat value="05" /></strong><span>ENGINEERING TRACKS</span></div>
      <div><strong><AnimatedStat value="01—05" /></strong><span>MEMBERS PER TEAM</span></div>
      <div><strong><AnimatedStat value="02" /></strong><span>EVENT DAYS</span></div>
      <div><strong>ALL</strong><span>COLLEGES WELCOME</span></div>
      
    </section>

    <section className="mn27-about mn27-wrap" id="about">
      <div className="mn27-section-tag"><span>01</span> ABOUT MECHNOVA <i /></div>
      <div className="mn27-about-grid">
        <div><p className="mn27-overline">REAL PROBLEMS. ENGINEERING THINKING.</p><h2>IDEAS ARE<br />ONLY THE <em>START.</em></h2></div>
        <div className="mn27-about-copy">
          <h3>Engineering is what happens after the idea.</h3>
          <p>MechNova brings students together to work on practical engineering challenges across mechanical systems, energy, materials, robotics and mobility.</p>
          <p>There are no pre-assigned problem statements. Participants choose a domain, identify a need and shape an approach that can be explained, evaluated and developed with the tools available to them.</p>
          <a className="mn27-textlink" href="#tracks">EXPLORE THE FIVE TRACKS <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>

    <section className="mn27-roadmap" id="roadmap">
      <div className="mn27-wrap">
        <div className="mn27-section-tag"><span>02</span> EVENT FLOW & SCHEDULE <i /></div>
        <div className="mn27-heading-row">
          <div><p className="mn27-overline">08—09 JANUARY 2027 · 9 AM—4 PM</p><h2>THE EVENT<br /><em>AT A GLANCE.</em></h2></div>
          <p>Day 1 is a hybrid working day at AB3 for teams who choose to report to campus. Day 2 is the in-person finale at Kamaraj Auditorium for shortlisted teams.</p>
        </div>
        <div className="mn27-roadmap-line">
          <article><span className="mn27-roadmap-index">01</span><div><small>08 JAN · ROUND 0</small><h3>Submit your PPT</h3><p>Present the problem, your concept and the engineering reasoning behind your proposed direction. This is a presentation-only submission.</p><b>20 MARKS · SHORTLISTING ROUND</b></div></article>
          <article><span className="mn27-roadmap-index">02</span><div><small>08 JAN · ROUND 1 · END OF DAY</small><h3>Develop the concept</h3><p>Shortlisted teams submit technical work such as calculations, CAD, simulation, software, circuit design or supporting analysis.</p><b>30 MARKS · NO PROTOTYPE REQUIRED</b></div></article>
          <article><span className="mn27-roadmap-index">03</span><div><small>09 JAN · ROUND 2 · KAMARAJ AUDITORIUM</small><h3>Present your outcome</h3><p>Choose a hardware demonstration or a technically grounded business model. Explain feasibility, evidence and practical use to the jury.</p><b>50 MARKS · IN-PERSON FINALE</b></div></article>
          <article><span className="mn27-roadmap-index">04</span><div><small>09 JAN · AFTER EVALUATION</small><h3>Results and recognition</h3><p>Final scores are consolidated across the three rounds. Published results will be available on the event leaderboard.</p><b>100 MARKS · COMBINED SCORE</b></div></article>
        </div>
      </div>
    </section>

    <section className="mn27-tracks mn27-wrap" id="tracks">
      <div className="mn27-section-tag"><span>03</span> TECHNICAL DOMAINS <i /></div>
      <div className="mn27-heading-row"><div><p className="mn27-overline">PICK YOUR STARTING POINT</p><h2>FIVE TRACKS.<br /><em>ONE MINDSET.</em></h2></div><p>Each track is open-ended. Select a domain, define your own problem and choose a practical way to show your work. Full evaluation criteria are available in the judging rubrics.</p></div>
      <div className="mn27-track-list">
        {tracks.map(t => <TiltCard key={t.n}><article className="mn27-track" key={t.n} role="button" tabIndex={0} onClick={() => setSelectedTrack(t.n)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedTrack(t.n); } }}><span className="mn27-track-no">{t.n}</span><div className="mn27-track-icon"><t.icon size={24} strokeWidth={1.4} /></div><div className="mn27-track-main"><h3>{t.title}</h3><p>{t.desc}</p></div><div className="mn27-track-detail"><small>{t.short}</small><p>{t.detail}</p></div><ArrowUpRight className="mn27-track-arrow" size={18} /></article></TiltCard>)}
      </div>
    </section>



    <section className="mn27-recognition mn27-wrap" id="prizes">
      <div className="mn27-section-tag"><span>06</span> RECOGNITION & PARTNERS <i /></div>
      <div className="mn27-recognition-grid">
        <div>
          <p className="mn27-overline">ENGINEERING DESERVES TO BE SEEN</p>
          <h2>BUILD IT.<br /><em>SHOW WHAT IS POSSIBLE.</em></h2>
          <p>Prize and certificate details will be announced through official MechNova updates once confirmed. We will publish verified information here rather than display unconfirmed amounts.</p>
        </div>
        <div className="mn27-partner-panel">
          <div className="mn27-partner-panel-head"><span>MECHNOVA / PARTNER NETWORK</span><span>2027</span></div>
          <div className="mn27-partner-placeholder"><span className="mn27-partner-cross">+</span><b>INDUSTRY PARTNERS</b><small>PARTNER ANNOUNCEMENTS WILL APPEAR HERE</small></div>
          <a className="mn27-textlink" href="/contact">SPONSORSHIP & PARTNERSHIP ENQUIRIES <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>

    <section className="mn27-register-panel" id="registration">
      <div className="mn27-wrap mn27-register-layout">
        <div><div className="mn27-section-tag"><span>04</span> PARTICIPATION <i /></div><p className="mn27-overline">YOUR IDEA HAS A PLACE HERE</p><h2>READY TO<br /><em>GET TO WORK?</em></h2><p>Register your team on Unstop using the button below. Each team member is registered on the Unstop listing.</p><RegistrationLink className="mn27-btn mn27-btn-dark">PARTICIPANT REGISTRATION <ArrowUpRight size={15} /></RegistrationLink></div>
        <div className="mn27-register-card"><div className="mn27-register-card-head"><Users /><span>BEFORE YOU SUBMIT</span></div><h3>One entry per participant.</h3><p>Team members should use the same team name and team size so the organising team can match their registrations.</p><div className="mn27-register-state"><i className="is-live" />NO REGISTRATION FEE</div><div className="mn27-register-foot"><Activity size={15} /><span><b>NEED HELP?</b><small>CONTACT THE ORGANISING TEAM</small></span></div></div>
      </div>
    </section>

    <MechNovaFAQ id="faq" number="05" eyebrow="GOOD TO KNOW" intro="A few details that are useful before you take part." items={[
      { question: "Are fixed problem statements provided?", answer: "No. Choose one of the five tracks, identify a real-world problem and define your own solution." },
      { question: "Do I need licensed software or a physical prototype?", answer: "No specific software is prescribed. Use accessible tools, calculations, open-source software, CAD or simulation where useful. A physical prototype is not required for Round 1." },
      { question: "What should we bring for a hardware demonstration?", answer: "Teams choosing the hardware path must arrange their own components, tools and equipment. The organisers do not provide project hardware or fabrication resources." },
      { question: "Is accommodation or food provided?", answer: "No. Overnight campus stay, accommodation and meals are not provided. Participants must arrange their own travel and stay." },
      { question: "Are prizes announced?", answer: "Prize and certificate details will be announced through official event updates. No prize amounts are being published until they are confirmed." },
      { question: "Where can I ask for help?", answer: "Use the Contact page for participant support, event questions and collaboration enquiries." }
    ]} />

    <section className="mn27-contact" id="contact">
      <div className="mn27-wrap mn27-contact-copy">
        <div className="mn27-section-tag"><span>05</span> GET IN TOUCH <i /></div>
        <p className="mn27-overline">PARTICIPANT SUPPORT · PARTNERSHIPS · JUDGING</p>
        <h2>NEED A HAND?<br /><em>CONTACT THE TEAM.</em></h2>
        <p>For registration questions, event guidance or ways to support MechNova, reach the organising team through the contact page.</p>
        <a className="mn27-textlink" href="/contact">CONTACT THE ORGANISING TEAM <ArrowUpRight size={14} /></a>
      </div>
    </section>


    {selectedTrack && <div className="mn27-track-modal" role="dialog" aria-modal="true" aria-label="Track details" onClick={() => setSelectedTrack(null)}>
      <div className="mn27-track-modal-card" onClick={e => e.stopPropagation()}>
        <button className="mn27-modal-close" onClick={() => setSelectedTrack(null)} aria-label="Close track details"><X /></button>
        {tracks.filter(t => t.n === selectedTrack).map(t => <div key={t.n}><p className="mn27-overline">MECHNOVA / TRACK {t.n}</p><t.icon size={38} strokeWidth={1.2} /><h2>{t.title}</h2><p>{t.detail}</p><p>Judging focuses on engineering clarity, feasibility, evidence, practical impact and how clearly you communicate the work. Software choice alone does not determine the score.</p><a className="mn27-textlink" href="/rubrics">VIEW THE JUDGING RUBRICS <ArrowUpRight size={14}/></a><RegistrationLink className="mn27-btn mn27-btn-lime">PARTICIPANT REGISTRATION <ArrowUpRight size={15} /></RegistrationLink></div>)}
      </div>
    </div>}

    <footer className="mn27-footer">
      <a className="mn27-brand" href="#top" aria-label="MechNova home"><img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" /></a>
      <p>THINK IT. ENGINEER IT. MAKE IT WORK.</p>
      <div><a href={REGISTRATION_URL}>PARTICIPANT REGISTRATION <ArrowUpRight size={12} /></a><a href="/contact">CONTACT THE TEAM <ArrowUpRight size={12} /></a><a href={asmeUrl} target="_blank" rel="noreferrer">ASME VIT CHENNAI <ExternalLink size={12} /></a><a href="#top">BACK TO TOP <ArrowUpRight size={12} /></a></div>
      <small>© 2027 MECHNOVA · VIT CHENNAI</small>
    </footer>
  </main>;
}
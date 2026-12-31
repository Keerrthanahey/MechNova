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
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);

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
    <a href="#build" onClick={() => setMenuOpen(false)}>THE BUILD</a>
    <a href="#tracks" onClick={() => setMenuOpen(false)}>PROBLEMS</a>
    
    <a href="#roadmap" onClick={() => setMenuOpen(false)}>ROADMAP</a>
    <a href="#prizes" onClick={() => setMenuOpen(false)}>RECOGNITION</a>
    <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
    <a href="/register" onClick={() => setMenuOpen(false)}>PARTICIPANTS</a>
    <a href="/leaderboard" onClick={() => setMenuOpen(false)}>LEADERBOARD</a>
    <a href="/contact" onClick={() => setMenuOpen(false)}>CONTACT</a>
  </>;

  return <main className="mn27" id="top" data-theme="dark">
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
        <div className="mn27-hero-model-head"><span><i /> LIVE ENGINEERING VISUALISATION</span><span>MN / ROTOR-01 · 3D</span></div>
        <div className="mn27-hero-visual mn27-hero-animation-only">
          <div className="mn27-hero-visual-grid" />
          <div className="mn27-hero-visual-copy"><small>MECHANICAL SYSTEMS / 2027</small><strong>DESIGN.<br/><em>ASSEMBLE.</em><br/>MAKE IT MOVE.</strong><span>INTERACTIVE 3D ASSEMBLY · MOVE POINTER / SCROLL</span></div>
          <div className="mn27-hero-visual-index"><span>01</span><span>12 ROTOR ELEMENTS</span><span>360° STUDY</span></div>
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
          <p>MechNova: New Year Edition is a 14-hour hybrid mechanical, robotics and smart-systems hackathon organised by the American Society of Mechanical Engineers – VIT Chennai Student Section (ASME VITC), on 8 and 9 January 2027 at Vellore Institute of Technology, Chennai.</p>
          <p>Teams choose one of five tracks, identify a real-world problem and develop their own solution. The event moves from PPT-only idea submission to simulation/software development and a final hardware or business-model presentation.</p>
          <a className="mn27-textlink" href="#build">SEE HOW THE CHALLENGE WORKS <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>

    <section className="mn27-build" id="build">
      <div className="mn27-wrap">
        <div className="mn27-section-tag"><span>02</span> THE BUILD <i /></div>
        <div className="mn27-heading-row"><div><p className="mn27-overline">IDEA → SIMULATION & SOFTWARE → FINAL PRESENTATION</p><h2>IDEAS BECOME<br /><em>ENGINEERED OUTCOMES.</em></h2></div><p>Move through three scored rounds: a PPT-only idea submission, simulation/software development, and a final hardware demonstration or business-model presentation.</p></div>
        <div className="mn27-stage-grid">
          {stages.map((s, i) => <article className="mn27-stage" key={s.n}>
            <div className="mn27-stage-top"><span>{s.n} / 03</span><span>{s.label}</span></div>
            <div className="mn27-stage-art"><div className={"mn27-stage-shape shape-" + (i + 1)}><s.icon strokeWidth={1.2} /><b>{s.n}</b></div><span className="mn27-art-coordinate">MECHNOVA · PROCESS STUDY</span></div>
            <h3>{s.title}</h3><p>{s.desc}</p>
            <div className="mn27-stage-output"><small>PROCESS OUTPUT</small><b>{s.output}</b></div>
          </article>)}
        </div>
        <div className="mn27-build-caption"><span>THE MECHNOVA JOURNEY</span><p>IDEA <b>→</b> SIMULATION & SOFTWARE <b>→</b> HARDWARE / BUSINESS MODEL</p></div>
      </div>
    </section>

    <section className="mn27-proof" id="event">
      <div className="mn27-wrap mn27-proof-layout">
        <div className="mn27-proof-copy"><div className="mn27-section-tag"><span>03</span> EVENT / 2027 <i /></div><p className="mn27-overline">THE NEXT CHALLENGE IS HERE</p><h2>TWO DAYS.<br /><em>ONE SHARED</em><br />CHALLENGE.</h2><p>The first day supports remote or optional campus work. Shortlisted teams return for the mandatory in-person final review and live demonstration at Kamaraj Auditorium.</p></div>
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

    <section className="mn27-roadmap" id="roadmap">
      <div className="mn27-wrap">
        <div className="mn27-section-tag"><span>04</span> EVENT ROADMAP <i /></div>
        <div className="mn27-heading-row">
          <div><p className="mn27-overline">TWO DAYS · THREE ROUNDS</p><h2>KNOW THE<br /><em>JOURNEY.</em></h2></div>
          <p>From your first presentation to the final jury review, here is how the MechNova experience progresses across 8 and 9 January.</p>
        </div>
        <div className="mn27-roadmap-line">
          <article><span className="mn27-roadmap-index">01</span><div><small>08 JAN · DAY 1</small><h3>Present the idea</h3><p>Begin with Round 0. Submit a PPT explaining your chosen problem, concept and proposed engineering direction.</p><b>ROUND 0 · 20 MARKS</b></div></article>
          <article><span className="mn27-roadmap-index">02</span><div><small>08 JAN · END OF DAY 1</small><h3>Develop and submit</h3><p>Work on CAD, simulation, calculations or software implementation and submit your Round 1 technical work.</p><b>ROUND 1 · 30 MARKS</b></div></article>
          <article><span className="mn27-roadmap-index">03</span><div><small>09 JAN · DAY 2 · KAMARAJ AUDITORIUM</small><h3>Show the outcome</h3><p>Present a hardware model and its demonstration, or a technically grounded business model when hardware is not feasible.</p><b>ROUND 2 · 50 MARKS</b></div></article>
          <article><span className="mn27-roadmap-index">04</span><div><small>09 JAN · FINAL REVIEW</small><h3>Present to the jury</h3><p>Explain your engineering decisions, demonstrate the work or business case, and respond to the judges&apos; questions.</p><b>FINAL EVALUATION · 100 MARKS TOTAL</b></div></article>
        </div>
      </div>
    </section>

    <section className="mn27-tracks mn27-wrap" id="tracks">
      <div className="mn27-section-tag"><span>05</span> TECHNICAL DOMAINS <i /></div>
      <div className="mn27-heading-row"><div><p className="mn27-overline">PICK YOUR STARTING POINT</p><h2>FIVE TRACKS.<br /><em>ONE MINDSET.</em></h2></div><p>Choose the engineering field that interests you. Bring your perspective, then follow the problem wherever it leads.</p></div>
      <div className="mn27-track-list">
        {tracks.map(t => <article className="mn27-track" key={t.n} role="button" tabIndex={0} onClick={() => setSelectedTrack(t.n)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedTrack(t.n); } }}><span className="mn27-track-no">{t.n}</span><div className="mn27-track-icon"><t.icon size={24} strokeWidth={1.4} /></div><div className="mn27-track-main"><h3>{t.title}</h3><p>{t.desc}</p></div><div className="mn27-track-detail"><small>{t.short}</small><p>{t.detail}</p></div><ArrowUpRight className="mn27-track-arrow" size={18} /></article>)}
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
        <div><div className="mn27-section-tag"><span>06</span> PARTICIPATION <i /></div><p className="mn27-overline">YOUR IDEA HAS A PLACE HERE</p><h2>READY TO<br /><em>GET TO WORK?</em></h2><p>Register individually on this website. Teams of 1–5 are welcome; registration is free.</p><RegistrationLink className="mn27-btn mn27-btn-dark">PARTICIPANT REGISTRATION <ArrowUpRight size={15} /></RegistrationLink></div>
        <div className="mn27-register-card"><div className="mn27-register-card-head"><Users /><span>PARTICIPANT INFORMATION</span></div><h3>Make your next idea count.</h3><p>Submit your own participant details here. Shortlisted teams must attend the offline finale at Kamaraj Auditorium on 9 January.</p><div className="mn27-register-state"><i className="is-live" />WEBSITE REGISTRATION REQUIRED</div><div className="mn27-register-foot"><Activity size={15} /><span><b>TEAM SIZE</b><small>1–5 MEMBERS · OPEN TO ALL COLLEGES</small></span></div></div>
      </div>
    </section>

    <MechNovaFAQ id="faq" number="06" eyebrow="GOOD TO KNOW" intro="The practical details, in one place." items={[
      { question: "What is MechNova?", answer: "MechNova is an engineering hackathon organised by ASME VIT Chennai Student Section on 8–9 January 2027." },
      { question: "Are fixed problem statements provided?", answer: "No. Choose one of the five technical tracks, identify a real-world problem and define your own solution." },
      { question: "Who can participate?", answer: "Undergraduate and postgraduate students from all colleges and universities are welcome. You can participate individually or in a team of up to five." },
      { question: "How does shortlisting work?", answer: "Round 0 is PPT-only (20 marks), Round 1 is simulation/software (30 marks), and Round 2 is a final hardware or business-model presentation (50 marks)." },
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
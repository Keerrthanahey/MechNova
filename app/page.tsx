"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import {
  ArrowDown, ArrowDownRight, ArrowUpRight, Activity, CalendarDays,
  CheckCircle2, Clock3, Cog, ExternalLink, MapPin, Menu, Send,
  Users, Waves, Bot, CarFront, CircleDot, X, Zap, Cpu, Layers3,
  Gauge, ChevronDown, CircuitBoard, Radio, Cable, Lightbulb, Sun, Moon
} from "lucide-react";

const MechanicalScene = dynamic(() => import("../components/MechanicalScene"), { ssr: false, loading: () => <div className="mn27-mechanical-loading" aria-label="Loading mechanical assembly" /> });
const ParticleField = dynamic(() => import("../components/ParticleField"), { ssr: false });

const unstopUrl = process.env.NEXT_PUBLIC_UNSTOP_URL || "https://unstop.com/hackathons/mechnova-new-year-edition-vellore-institute-of-technology-vit-chennai-1894842";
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

const reasons = [
  ["01", "A real engineering brief", "Start with a challenge and learn to turn an open-ended problem into a clear direction."],
  ["02", "Different minds, one solution", "Work with people who bring different skills, disciplines and ways of looking at a problem."],
  ["03", "Decisions with constraints", "Think about feasibility, trade-offs, materials, performance and the details that make ideas work."],
  ["04", "Explain your engineering", "Build confidence in presenting your process, defending your choices and communicating clearly."]
];

const faqs = [
  ["What is MechNova?", "MechNova: New Year Edition is a 24-hour hybrid mechanical, robotics and smart-systems hackathon organised by the American Society of Mechanical Engineers – VIT Chennai Student Section (ASME VITC), on 8–9 January 2027."],
  ["Who can participate and what is the fee?", "Undergraduate and postgraduate students from all colleges and universities may participate. Teams can have 1–5 members, and registration is free (₹0). Individual participation is also allowed."],
  ["Are fixed problem statements provided?", "No. This is open innovation within your chosen track. Select one of the five tracks, identify a real-world problem and define your own solution."],
  ["What are the five tracks?", "Machine Design & Mechanism; Thermal & Energy Systems; Sustainable Energy and Materials; Robotics & Automation; and Automobile Innovation."],
  ["What is Round 0?", "Round 0 is mandatory online PPT/PDF shortlisting through Unstop. Every team must describe its chosen track, identified problem, concept and proposed methodology. Only shortlisted teams advance."],
  ["Is Day 1 attendance on campus compulsory?", "No. The 8 January build phase is hybrid. Teams may work remotely from anywhere or optionally report to AB3 – 201 (Gallery Classroom), VIT Chennai."],
  ["What must teams submit during the build phase?", "Every team must maintain a public GitHub repository for project files, CAD models, simulations, code and progress, then submit the repository link on Unstop at scheduled checkpoints. Exact timings and judging criteria will be emailed to shortlisted teams."],
  ["Is the Day 2 finale compulsory?", "Yes. The 9 January final review and live demonstration at Kamaraj Auditorium, VIT Chennai is strictly offline. Every shortlisted team must attend in person; absence results in disqualification."],
  ["What software and hardware can we use?", "Use any software or simulation tools you choose, including SolidWorks, ANSYS, Fusion 360, MATLAB, Python or AI-based tools. Bring your own hardware, microcontrollers, fabrication tools and licensed software. Organisers do not provide these."],
  ["Is overnight stay or accommodation provided?", "No. Overnight stay on the VIT Chennai campus is strictly prohibited. On-campus sessions conclude by evening. Participants arrange their own travel and accommodation; organisers do not provide accommodation or meals."],
  ["Will VIT students receive OD?", "No. VIT participants will not be provided On Duty (OD). Please check your attendance and academic schedule before registering."],
  ["Are prizes announced?", "Exciting prizes and certificates will be announced soon. Follow official updates for details."],
  ["How do I register?", "Every participant must submit an individual registration on this website and complete their own official Unstop registration. Use the same email address on both platforms."],
  ["How can an organisation support MechNova?", "We welcome sponsorship, industry partnerships, technical resources, mentoring, judging and other support. Use the Contact page to reach the organising team."]
];

function Countdown() {
  const [left, setLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const target = new Date("2027-01-08T09:00:00+05:30").getTime();
    const tick = () => {
      const d = Math.max(0, target - Date.now());
      setLeft({
        days: Math.floor(d / 86400000),
        hours: Math.floor(d / 3600000) % 24,
        minutes: Math.floor(d / 60000) % 60,
        seconds: Math.floor(d / 1000) % 60
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="mn27-countdown" aria-label="Countdown to MechNova">
    {Object.entries(left).map(([k, v]) => <div key={k}><strong>{String(v).padStart(2, "0")}</strong><span>{k}</span></div>)}
  </div>;
}

function AnimatedStat({ value, pad = 2 }: { value: number; pad?: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      setCount(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.95,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: latest => setCount(Math.round(latest))
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value]);

  return <strong ref={ref}>{String(count).padStart(pad, "0")}</strong>;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [formState, setFormState] = useState({ loading: false, message: "", error: false });
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("mechnova-theme");
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    setTheme(saved === "light" || saved === "dark" ? saved : preferred);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("mechnova-theme", theme);
  }, [theme]);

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
    const magneticTargets = root.querySelectorAll<HTMLElement>(".mn27-btn,.mn27-register,.mn27-navlinks a,.mn27-track");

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

  async function submitEnquiry(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormState({ loading: true, message: "", error: false });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send your enquiry.");
      setForm({ name: "", email: "", message: "" });
      setFormState({ loading: false, message: data.message || "Enquiry sent.", error: false });
    } catch (error) {
      setFormState({ loading: false, message: error instanceof Error ? error.message : "Something went wrong.", error: true });
    }
  }

  const nav = <>
    <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
    <a href="#build" onClick={() => setMenuOpen(false)}>THE BUILD</a>
    <a href="#tracks" onClick={() => setMenuOpen(false)}>PROBLEMS</a>
    
    <a href="#event" onClick={() => setMenuOpen(false)}>EVENT</a>
    <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
    <a href="/register" onClick={() => setMenuOpen(false)}>PARTICIPANTS</a>
    <a href="/contact" onClick={() => setMenuOpen(false)}>CONTACT</a>
  </>;

  return <main className="mn27" id="top" data-theme={theme}>
    <span className="mn27-cursor-dot" aria-hidden="true" /><span className="mn27-cursor-ring" aria-hidden="true" />
    <span className="mn27-cursor-hint" aria-hidden="true">MOVE TO EXPLORE</span>
    <a className="mn27-skip" href="#registration">SKIP TO REGISTRATION <ArrowUpRight size={13} /></a>
    <div className="mn27-ticker">
      <div>08—09 JAN 2027 · VIT CHENNAI <b>✳</b> ENGINEERING HACKATHON <b>✳</b> FIVE TECHNICAL TRACKS <b>✳</b> OPEN TO ALL COLLEGES <b>✳</b> PARTNER ENQUIRIES OPEN <b>✳</b> 08—09 JAN 2027 <b>✳</b> ENGINEERING HACKATHON <b>✳</b> FIVE TECHNICAL TRACKS <b>✳</b> OPEN TO ALL COLLEGES <b>✳</b></div>
    </div>

    <header className="mn27-nav">
      <a className="mn27-brand" href="#top" aria-label="MechNova home">
        <img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" />
      </a>
      <nav className="mn27-navlinks">{nav}</nav>
      <div className="mn27-navactions">
        <a className="mn27-chapter" href={asmeUrl} target="_blank" rel="noreferrer">ASME CHAPTER <ExternalLink size={12} /></a>
        <button className="mn27-theme-toggle" type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}<span>{theme === "dark" ? "LIGHT" : "DARK"}</span></button>
        <RegistrationLink className="mn27-register">{unstopUrl ? "REGISTER" : "REGISTRATION SOON"} <ArrowUpRight size={15} /></RegistrationLink>
      </div>
      <button className="mn27-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
    </header>
    {menuOpen && <nav className="mn27-mobile">{nav}<button className="mn27-theme-toggle" type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "LIGHT MODE" : "DARK MODE"}</button><RegistrationLink className="mn27-mobile-register">{unstopUrl ? "REGISTER NOW" : "REGISTRATION SOON"} <ArrowUpRight size={14} /></RegistrationLink><a href={asmeUrl} target="_blank" rel="noreferrer">ASME CHAPTER <ExternalLink size={12} /></a></nav>}

    <section className="mn27-hero">
      <div className="mn27-hero-grid" />
      <ParticleField />
      <div className="mn27-hero-copy">
        <div className="mn27-kicker"><i /> ASME VIT CHENNAI PRESENTS <span>· NEW YEAR EDITION / 2027</span></div>
        <p className="mn27-hero-label">24-HOUR HYBRID ENGINEERING HACKATHON</p>
        <h1>THINK IT.<br /><em>ENGINEER</em> IT.<br />MAKE IT <span>WORK.</span></h1>
        <p className="mn27-hero-desc">A 24-hour hybrid mechanical, robotics and smart-systems hackathon. Choose a track, define a real-world problem, build your solution and present it to the jury.</p>
        <div className="mn27-hero-ctas">
          <RegistrationLink className="mn27-btn mn27-btn-lime">{unstopUrl ? "REGISTER YOUR TEAM" : "REGISTRATION LINK TO BE ANNOUNCED"} <ArrowUpRight size={16} /></RegistrationLink>
          <a className="mn27-btn mn27-btn-quiet" href="#build">EXPLORE THE BUILD <ArrowDownRight size={16} /></a>
        </div>
        <div className="mn27-hero-data">
          <div><CalendarDays /><span><b>08—09 JAN 2027</b><small>DATES</small></span></div>
          <div><MapPin /><span><b>VIT CHENNAI</b><small>VENUE</small></span></div>
          <div><Clock3 /><span><b>9 AM—4 PM</b><small>BOTH DAYS</small></span></div>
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
      <div><AnimatedStat value={5} /><span>ENGINEERING TRACKS</span></div>
      <div><strong>01—05</strong><span>MEMBERS PER TEAM</span></div>
      <div><AnimatedStat value={2} /><span>EVENT DAYS</span></div>
      <div><strong>ALL</strong><span>COLLEGES WELCOME</span></div>
      <div className="mn27-count-cell"><Countdown /></div>
    </section>

    <section className="mn27-about mn27-wrap" id="about">
      <div className="mn27-section-tag"><span>01</span> ABOUT MECHNOVA <i /></div>
      <div className="mn27-about-grid">
        <div><p className="mn27-overline">REAL PROBLEMS. ENGINEERING THINKING.</p><h2>IDEAS ARE<br />ONLY THE <em>START.</em></h2></div>
        <div className="mn27-about-copy">
          <h3>Engineering is what happens after the idea.</h3>
          <p>MechNova: New Year Edition is a 24-hour hybrid mechanical, robotics and smart-systems hackathon organised by the American Society of Mechanical Engineers – VIT Chennai Student Section (ASME VITC), on 8 and 9 January 2027 at Vellore Institute of Technology, Chennai.</p>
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

    <section className="mn27-code-section">
      <div className="mn27-wrap mn27-code-layout">
        <div className="mn27-code-copy"><div className="mn27-section-tag"><span>03</span> THE METHOD <i /></div><p className="mn27-overline">THINK BEYOND THE FIRST ANSWER</p><h2>THEN,<br /><em>THE THINKING.</em></h2><p>Every design choice has a reason. What does the system need to do? What limits the design? Which trade-off is worth making? MechNova is a place to work through those questions.</p><a className="mn27-textlink" href="#tracks">FIND YOUR ENGINEERING DOMAIN <ArrowUpRight size={14} /></a></div>
        <div className="mn27-console">
          <div className="mn27-console-top"><span><i /> MECHNOVA.ENGINEERING / NOTES</span><span>FIELD LOG 001</span></div>
          <div className="mn27-console-tabs"><span>PROBLEM.MD</span><span>ANALYSIS</span><span>DESIGN REVIEW</span></div>
          <div className="mn27-console-code">
            <div><i>01</i><code><b>01</b>  DEFINE the problem</code></div>
            <div><i>02</i><code><b>02</b>  Identify constraints</code></div>
            <div><i>03</i><code><b>03</b>  Explore possible concepts</code></div>
            <div><i>04</i><code><b>04</b>  Evaluate trade-offs</code></div>
            <div><i>05</i><code><b>05</b>  Refine the solution</code></div>
            <div><i>06</i><code><b>06</b>  Explain the decisions</code></div>
          </div>
          <div className="mn27-console-result"><span><Activity size={14} /> ENGINEERING CHECKLIST</span><b>READY FOR REVIEW <i /></b></div>
        </div>
      </div>
    </section>


    <section className="mn27-works mn27-wrap" id="works">
      <div className="mn27-section-tag"><span>03</span> THE STANDARD <i /></div>
      <div className="mn27-works-layout">
        <div><p className="mn27-overline">NOT JUST A PRESENTATION</p><h2>IT HAS TO<br /><em>WORK.</em></h2><p>A strong solution goes beyond a good-looking slide. It should answer the brief, respect the constraints and explain how the idea can work in practice.</p></div>
        <div className="mn27-prototype">
          <div className="mn27-prototype-head"><span><i /> SYSTEM CHECK / MN-27</span><span>LIVE CONCEPT</span></div>
          <div className="mn27-prototype-visual"><div className="mn27-prototype-orbit orbit-a" /><div className="mn27-prototype-orbit orbit-b" /><div className="mn27-prototype-core"><Cog /><small>MECHANISM<br />01</small></div><div className="mn27-prototype-node node-a">INPUT</div><div className="mn27-prototype-node node-b">CONTROL</div><div className="mn27-prototype-node node-c">OUTPUT</div></div>
          <div className="mn27-prototype-foot"><span>CONCEPT → ANALYSIS → VALIDATION</span><b><i /> SYSTEM READY</b></div>
        </div>
      </div>
    </section>

    <section className="mn27-archive mn27-wrap" id="archive">
      <div className="mn27-section-tag"><span>04</span> ENGINEERING IN FRAME <i /></div>
      <div className="mn27-heading-row"><div><p className="mn27-overline">THE WORK IS THE STORY</p><h2>IDEAS ON<br /><em>THE BENCH.</em></h2></div><p>A look at the kinds of thinking MechNova brings together: mechanisms, thermal systems, sustainable materials, robotics and mobility.</p></div>
      <div className="mn27-archive-grid">
        <article className="archive-card archive-wide"><div className="archive-art archive-art-one"><div className="archive-blueprint"><Cog /><span>MECHANICAL<br />ASSEMBLY / 01</span></div><i /></div><div><small>01 / MACHINE DESIGN</small><b>THE MECHANISM STUDY</b></div></article>
        <article className="archive-card"><div className="archive-art archive-art-two"><Waves /><span>THERMAL<br />FLOW / 02</span></div><div><small>02 / THERMAL SYSTEMS</small><b>FOLLOW THE ENERGY</b></div></article>
        <article className="archive-card"><div className="archive-art archive-art-three"><Bot /><span>AUTOMATION<br />CONTROL / 03</span></div><div><small>03 / ROBOTICS</small><b>DESIGN THE RESPONSE</b></div></article>
        <article className="archive-card"><div className="archive-art archive-art-four"><CarFront /><span>MOBILITY<br />SYSTEM / 04</span></div><div><small>04 / AUTOMOTIVE</small><b>ENGINEER THE MOVE</b></div></article>
      </div>
      <div className="mn27-archive-note"><span>MECHNOVA / 2027</span><b>FIVE DOMAINS. ONE ENGINEERING MINDSET.</b><span>VIT CHENNAI</span></div>
    </section>

    <section className="mn27-proof" id="event">
      <div className="mn27-wrap mn27-proof-layout">
        <div className="mn27-proof-copy"><div className="mn27-section-tag"><span>05</span> EVENT / 2027 <i /></div><p className="mn27-overline">THE NEXT CHALLENGE IS HERE</p><h2>TWO DAYS.<br /><em>ONE SHARED</em><br />CHALLENGE.</h2><p>A 24-hour hybrid mechanical, robotics and smart-systems hackathon, ending with a mandatory in-person final review and live demo at Kamaraj Auditorium.</p><RegistrationLink className="mn27-btn mn27-btn-lime">{unstopUrl ? "PARTICIPATION DETAILS" : "REGISTRATION LINK TO BE ANNOUNCED"} <ArrowUpRight size={15} /></RegistrationLink></div>
        <div className="mn27-event-board">
          <div className="mn27-board-head"><span>MECHNOVA / EVENT SPECIFICATION</span><span>CHENNAI · 2027</span></div>
          <div className="mn27-date"><small>JANUARY</small><strong>08<span>—</span>09</strong><b>2027</b></div>
          <div className="mn27-event-facts">
            <div><CalendarDays /><span><small>DATES</small><b>8—9 JANUARY 2027</b></span></div>
            <div><Clock3 /><span><small>TIME</small><b>ON-CAMPUS HOURS · 9 AM—4 PM</b></span></div>
            <div><MapPin /><span><small>DAY 1 VENUE</small><b>AB3 · ROOMS 201, 301 &amp; 401</b></span></div>
            <div><MapPin /><span><small>DAY 2 VENUE</small><b>KAMARAJ AUDITORIUM</b></span></div>
            <div><Users /><span><small>ELIGIBILITY</small><b>ALL COLLEGES · TEAMS OF 1—5</b></span></div>
            <div><Zap /><span><small>FORMAT</small><b>HYBRID BUILD · OFFLINE FINALE</b></span></div>
          </div>
          <div className="mn27-board-foot"><span>HOSTED BY ASME VIT CHENNAI STUDENT SECTION</span><span>MN / 027</span></div>
        </div>
      </div>
    </section>

    <section className="mn27-next mn27-wrap">
      <div className="mn27-section-tag"><span>06</span> REGISTRATION STATUS <i /></div>
      <div className="mn27-next-grid"><div><p className="mn27-overline">MECHNOVA / NEW YEAR EDITION</p><h2>THE NEXT<br />EDITION IS<br /><em>BEING BUILT.</em></h2><p>Open to undergraduate and postgraduate students from all colleges. Teams of 1–5. Registration fee: ₹0. Every participant registers individually on this website and on Unstop.</p><RegistrationLink className="mn27-btn mn27-btn-lime">{unstopUrl ? "REGISTER ON UNSTOP" : "REGISTRATION LINK TO BE ANNOUNCED"} <ArrowUpRight size={15} /></RegistrationLink></div>
        <div className="mn27-status-board"><div className="mn27-board-head"><span>EVENT STATUS</span><span>MN / 2027</span></div>
          {[["EDITION","NEW YEAR 2027"],["ORGANISER","ASME VIT CHENNAI"],["VENUE","VIT CHENNAI"],["TRACKS","05 TECHNICAL DOMAINS"],["TEAM SIZE","01—05 MEMBERS"],["PARTNER ENQUIRIES","OPEN"]].map(([k,v])=><div className="mn27-status-row" key={k}><span>{k}</span><b>{v}</b><i /></div>)}
          <div className="mn27-status-note"><span>PARTICIPANT INFORMATION</span><p>Every participant must register on this website and Unstop. Round 0 PPT/PDF shortlisting and checkpoint submissions are managed through Unstop.</p></div>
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
      <div className="mn27-section-tag"><span>07</span> WHY MECHNOVA <i /></div>
      <div className="mn27-heading-row"><div><p className="mn27-overline">MAKE THE TIME COUNT</p><h2>LEARN BY<br /><em>WORKING THROUGH IT.</em></h2></div><p>Not just a place to share an idea. A place to question it, test the reasoning and communicate what you have learned.</p></div>
      <div className="mn27-reasons">{reasons.map(([n, title, desc]) => <article key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>)}</div>
    </section>

    <section className="mn27-register-panel" id="registration">
      <div className="mn27-wrap mn27-register-layout">
        <div><div className="mn27-section-tag"><span>08</span> PARTICIPATION <i /></div><p className="mn27-overline">YOUR IDEA HAS A PLACE HERE</p><h2>READY TO<br /><em>GET TO WORK?</em></h2><p>Bring your curiosity, build a team and take on the challenge with MechNova.</p><RegistrationLink className="mn27-btn mn27-btn-dark">{unstopUrl ? "REGISTER ON UNSTOP" : "REGISTRATION LINK TO BE ANNOUNCED"} <ArrowUpRight size={15} /></RegistrationLink></div>
        <div className="mn27-register-card"><div className="mn27-register-card-head"><Users /><span>PARTICIPANT INFORMATION</span></div><h3>Make your next idea count.</h3><p>Submit your own participant details here, then complete your own Unstop registration. Shortlisted teams must attend the offline finale at Kamaraj Auditorium on 9 January.</p><div className="mn27-register-state"><i className={unstopUrl ? "is-live" : ""} />{unstopUrl ? "REGISTRATION LINK CONNECTED" : "OFFICIAL LINK TO BE ANNOUNCED"}</div><div className="mn27-register-foot"><Activity size={15} /><span><b>TEAM SIZE</b><small>1–5 MEMBERS · OPEN TO ALL COLLEGES</small></span></div></div>
      </div>
    </section>

    <section className="mn27-faq mn27-wrap" id="faq">
      <div className="mn27-section-tag"><span>09</span> FREQUENTLY ASKED <i /></div>
      <div className="mn27-heading-row"><div><p className="mn27-overline">GOOD TO KNOW</p><h2>QUESTIONS,<br /><em>ANSWERED.</em></h2></div><p>Details to help you plan your participation at MechNova.</p></div>
      <div className="mn27-faq-list">{faqs.map(([q, a], i) => <details className="mn27-faq-item" key={q} open={i === 0}><summary><span>{String(i + 1).padStart(2, "0")}</span><b>{q}</b><ChevronDown size={17} aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
    </section>

    <section className="mn27-contact" id="contact">
      <div className="mn27-wrap mn27-contact-layout">
        <div className="mn27-contact-copy"><div className="mn27-section-tag"><span>10</span> GET IN TOUCH <i /></div><p className="mn27-overline">PARTNER · MENTOR · JUDGE</p><h2>BUILD THE<br /><em>NEXT THING.</em></h2><p>Interested in supporting MechNova through sponsorship, mentoring, judging or technical collaboration? We would like to hear from you.</p><a className="mn27-textlink" href="/contact">CONTACT THE ORGANISING TEAM <ArrowUpRight size={14} /></a><div className="mn27-host-lockup"><span>A</span><b>ASME VIT CHENNAI<small>STUDENT SECTION</small></b></div></div>
        <form className="mn27-contact-form" onSubmit={submitEnquiry}>
          <div className="mn27-form-head"><span>PARTNER ENQUIRY</span><span>MN / CONTACT</span></div>
          <label>Your name<input required maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Name" /></label>
          <label>Email address<input required type="email" maxLength={254} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <label>How would you like to collaborate?<textarea required maxLength={3000} rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Tell us about your organisation or idea..." /></label>
          <button className="mn27-btn mn27-btn-lime" disabled={formState.loading}>{formState.loading ? "SENDING..." : "SEND ENQUIRY"} <Send size={14} /></button>
          {formState.message && <p className={formState.error ? "mn27-form-message error" : "mn27-form-message"}>{formState.error ? null : <CheckCircle2 size={14} />} {formState.message}</p>}
        </form>
      </div>
    </section>


    {selectedTrack && <div className="mn27-track-modal" role="dialog" aria-modal="true" aria-label="Track details" onClick={() => setSelectedTrack(null)}>
      <div className="mn27-track-modal-card" onClick={e => e.stopPropagation()}>
        <button className="mn27-modal-close" onClick={() => setSelectedTrack(null)} aria-label="Close track details"><X /></button>
        {tracks.filter(t => t.n === selectedTrack).map(t => <div key={t.n}><p className="mn27-overline">MECHNOVA / TRACK {t.n}</p><t.icon size={38} strokeWidth={1.2} /><h2>{t.title}</h2><p>{t.detail}</p><RegistrationLink className="mn27-btn mn27-btn-lime">{unstopUrl ? "REGISTER FOR MECHNOVA" : "REGISTRATION LINK TO BE ANNOUNCED"} <ArrowUpRight size={15} /></RegistrationLink></div>)}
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
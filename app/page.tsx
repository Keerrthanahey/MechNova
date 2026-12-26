"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowDownRight, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, MapPin, Menu, Send, Users, X, Zap, Activity, ExternalLink, Cog, CircleDot, Waves, Bot, CarFront, Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
const MechanicalScene = dynamic(() => import("@/components/MechanicalScene"), { ssr: false, loading: () => <div className="mechanical-scene scene-fallback" aria-hidden="true" /> });

const unstopUrl = process.env.NEXT_PUBLIC_UNSTOP_URL || "";
const asmeUrl = "https://asme-vit-chennai-student-chapter.vercel.app/";
const tracks = [
  { n: "01", title: "Machine Design & Mechanisms", desc: "Reimagine mechanisms, machine elements and practical product design.", icon: Cog },
  { n: "02", title: "Thermal & Energy Systems", desc: "Tackle challenges in thermal engineering, energy conversion and efficiency.", icon: CircleDot },
  { n: "03", title: "Sustainable Energy & Materials", desc: "Explore cleaner energy, responsible materials and sustainable solutions.", icon: Waves },
  { n: "04", title: "Robotics & Automation", desc: "Create intelligent systems that sense, decide and act.", icon: Bot },
  { n: "05", title: "Automobile Innovation", desc: "Engineer the next generation of mobility, performance and safety.", icon: CarFront },
];
const rounds = [
  ["01", "Online idea submission", "Submit your team's idea deck through the official Unstop event page."],
  ["02", "Problem statement", "Shortlisted teams take on an engineering problem and define their approach."],
  ["03", "Constraint analysis", "Evaluate feasibility, constraints and the engineering behind your solution."],
  ["04", "Final jury evaluation", "Present your solution and explain your design decisions to the jury."],
];
const faqs = [
  ["When is MechNova happening?", "MechNova takes place on 8 and 9 January 2027."],
  ["Where will it be conducted?", "The event takes place at VIT Chennai in a hybrid format. Day 1: AB3 Gallery Classroom. Day 2: Kamaraj Auditorium."],
  ["How do I register?", "Participant registration and submissions will be handled through the official MechNova Unstop page. The link will appear here once it is published."],
  ["What are the tracks?", "Machine Design & Mechanisms, Thermal & Energy Systems, Sustainable Energy & Materials, Robotics & Automation, and Automobile Innovation."],
  ["Is this an individual or team event?", "MechNova is open to all colleges. Teams can have 1–5 members."],
  ["How can an organisation support the event?", "We welcome sponsorships, goodies, vouchers, technical resources, judging support and other forms of collaboration. Use the enquiry form below."],
];

function Countdown() {
  const [left, setLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const target = new Date("2027-01-08T00:00:00+05:30").getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setLeft({ days: Math.floor(diff / 86400000), hours: Math.floor(diff / 3600000) % 24, minutes: Math.floor(diff / 60000) % 60, seconds: Math.floor(diff / 1000) % 60 });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="countdown" aria-label="Countdown to MechNova">
    {Object.entries(left).map(([label, value]) => <div className="countdown-unit" key={label}><strong>{String(value).padStart(2, "0")}</strong><span>{label}</span></div>)}
  </div>;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [formState, setFormState] = useState({ loading: false, message: "", error: false });
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  async function submitEnquiry(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormState({ loading: true, message: "", error: false });
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send your enquiry.");
      setForm({ name: "", email: "", message: "" });
      setFormState({ loading: false, message: data.message || "Enquiry sent.", error: false });
    } catch (error) {
      setFormState({ loading: false, message: error instanceof Error ? error.message : "Something went wrong.", error: true });
    }
  }

  const nav = <><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#tracks" onClick={() => setMenuOpen(false)}>Tracks</a><a href="#format" onClick={() => setMenuOpen(false)}>Format</a><a href="#faq" onClick={() => setMenuOpen(false)}>FAQs</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a><a href={asmeUrl} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>ASME Chapter <ExternalLink size={12} aria-hidden="true" /></a></>;

  return <main>
    <div className="announcement"><span className="live-dot" /> NEW YEAR EDITION <i /> 08—09 JANUARY 2027 <i /> VIT CHENNAI</div>
    <header className="nav">
      <a className="brand" href="#" aria-label="MechNova home"><span className="brand-mark">M<span>.</span></span><span className="brand-copy">MECHNOVA<small>ASME VIT CHENNAI</small></span></a>
      <nav className="desktop-nav">{nav}</nav>
      <div className="nav-actions"><button className="theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? <Sun size={16}/> : <Moon size={16}/>}</button><a className="nav-cta" href={unstopUrl ? "/register" : "#registration"}>{unstopUrl ? "Register now" : "Registration info"} <ArrowUpRight size={15}/></a></div>
      <button className="theme-toggle mobile-theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? <Sun size={16}/> : <Moon size={16}/>}</button><button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
    </header>
    {menuOpen && <nav className="mobile-nav">{nav}</nav>}

    <section className="hero">
      <div className="hero-noise" /><MechanicalScene />
      <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
      <div className="hero-inner">
        <div className="hero-kicker"><span /> ASME VIT CHENNAI PRESENTS <b>/ 2027</b></div>
        <div className="hero-edition">ENGINEERING HACKATHON · NEW YEAR EDITION</div>
        <h1>IDEAS INTO<br/><em>ENGINEERED</em><br/>REALITY<span>.</span></h1>
        <p className="hero-description">Fourteen hours. Five engineering domains. One challenge: take a real problem, work through the constraints and make your solution stand up to scrutiny.</p>
        <div className="hero-buttons"><a className="button button-primary" href={unstopUrl ? "/register" : "#registration"}>{unstopUrl ? "Enter the challenge" : "Registration details"} <ArrowUpRight size={17}/></a><a className="button button-ghost" href="#tracks">Explore the tracks <ArrowDownRight size={16}/></a></div>
        <div className="hero-bottom"><div className="hero-facts"><div><CalendarDays/><span><b>08—09 JAN 2027</b><small>EVENT DATES</small></span></div><div><MapPin/><span><b>VIT CHENNAI</b><small>AB3 GALLERY · KAMARAJ</small></span></div><div><Clock3/><span><b>14 HOURS</b><small>IDEA TO SOLUTION</small></span></div></div></div>
      </div>
      <aside className="hero-spec-card">
        <div className="spec-card-head"><span>MECHNOVA / FIELD NOTES</span><span className="spec-live"><i/> OPEN BRIEF</span></div>
        <div className="spec-visual"><div className="spec-crosshair">+</div><div className="spec-ring ring-a"/><div className="spec-ring ring-b"/><div className="spec-core">M<span>.</span></div><span className="spec-axis axis-x">X — 01</span><span className="spec-axis axis-y">Y — 02</span></div>
        <div className="spec-readout"><div><small>DOMAINS</small><b>05</b></div><div><small>TEAM SIZE</small><b>01—05</b></div><div><small>FORMAT</small><b>HYBRID</b></div></div>
        <div className="spec-card-foot"><span>DESIGN / ANALYSE / PRESENT</span><span>MN—027</span></div>
      </aside>
      <div className="hero-index">01 <i/> 07</div>
    </section>

    <section className="countdown-section"><div className="countdown-label"><span className="live-dot"/> THE COUNTDOWN IS ON</div><Countdown/><div className="countdown-note">UNTIL THE BUILD BEGINS</div></section>

    <section className="build-process" aria-label="The MechNova engineering process">
      <div className="build-process-heading"><span>THE BUILD / 001—003</span><p>FROM FIRST PRINCIPLES TO FINAL PITCH.</p></div>
      <div className="build-process-grid">
        <article><span>01 — DEFINE THE BRIEF</span><h3>FIND THE<br/>REAL PROBLEM.</h3><p>Read the challenge, identify the user and turn a broad brief into a focused engineering problem.</p><small>OUTPUT / PROBLEM DEFINITION</small></article>
        <article><span>02 — ENGINEER A SOLUTION</span><h3>DESIGN. TEST.<br/>REFINE.</h3><p>Compare concepts, check constraints, estimate feasibility and develop a solution with technical reasoning.</p><small>OUTPUT / CONCEPT + CONSTRAINT ANALYSIS</small></article>
        <article><span>03 — DEFEND THE DESIGN</span><h3>MAKE YOUR<br/>CASE.</h3><p>Present the working logic, explain trade-offs and show the jury why your solution deserves to move forward.</p><small>OUTPUT / FINAL PRESENTATION</small></article>
      </div>
    </section>
    <section className="engineering-console">
      <div className="console-heading"><span>MECHNOVA / ENGINEERING DOMAINS</span><span>ALL SYSTEMS — READY FOR IDEAS</span></div>
      <div className="console-main"><div><small>THE CHALLENGE</small><h2>NOT JUST<br/>ANOTHER<br/><em>HACKATHON.</em></h2><p>Bring mechanical thinking to the table. Combine design judgement, analysis and creativity to solve problems that matter beyond the screen.</p><a className="text-link" href="#format">HOW THE CHALLENGE WORKS <ArrowUpRight size={16}/></a></div>
        <div className="console-diagram"><div className="diagram-top"><span>MN / SYSTEM MAP</span><span>FIG. 01</span></div><div className="diagram-grid"><div className="diagram-node node-main">ENGINEERING<br/>THINKING</div><div className="diagram-node node-a">DESIGN</div><div className="diagram-node node-b">ANALYSIS</div><div className="diagram-node node-c">BUILD</div><div className="diagram-node node-d">IMPACT</div><svg viewBox="0 0 420 280" aria-hidden="true"><path d="M210 140 L85 65 M210 140 L335 65 M210 140 L85 220 M210 140 L335 220"/></svg></div><div className="diagram-foot"><span>CONCEPT → CONSTRAINT → SOLUTION</span><span>08—09 / 01 / 27</span></div></div></div>
    </section>

    <section className="section about-section" id="about">
      <div className="section-tag">01 / THE MISSION</div>
      <div className="about-grid"><div><h2>ENGINEERING<br/>IS A <em>VERB.</em></h2><div className="accent-line"/></div><div className="about-copy"><p className="lead">MechNova is where engineering ideas move off the page and into action.</p><p>Open to students from all colleges, MechNova brings teams of 1–5 together to think critically, collaborate across disciplines and approach practical engineering challenges. It&apos;s not just about having an idea — it&apos;s about understanding the constraints, defending your decisions and building a solution that makes sense.</p><p>Whether you think in mechanisms, energy systems, code or mobility, there&apos;s a place for your perspective.</p><a className="text-link" href="#tracks">FIND YOUR TRACK <ArrowUpRight size={16}/></a></div></div>
      <div className="stats-strip"><div><strong>14<span>H</span></strong><small>HACKATHON</small></div><div><strong>05</strong><small>ENGINEERING TRACKS</small></div><div><strong>02</strong><small>EVENT DAYS</small></div><div><strong>01</strong><small>BIG IDEA</small></div></div>
    </section>

    <section className="section tracks-section" id="tracks">
      <div className="section-top"><div><div className="section-tag">02 / EXPLORE THE DOMAINS</div><h2>FIVE TRACKS.<br/><em>LIMITLESS</em> THINKING.</h2></div><p>Choose a domain. Challenge assumptions. Find a better way to solve the problem.</p></div>
      <div className="track-grid">{tracks.map(t=><motion.article className="track-card" key={t.n} whileHover={{ y: -8, rotateX: 2, rotateY: -2 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}><div className="track-card-top"><span>TRACK / {t.n}</span><b><t.icon size={23} strokeWidth={1.7} aria-hidden="true" /></b></div><div><h3>{t.title}</h3><p>{t.desc}</p></div><div className="track-card-bottom"><span>ENGINEER YOUR IDEA</span><ArrowUpRight size={17}/></div></motion.article>)}</div>
    </section>

    <section className="section format-section" id="format">
      <div className="section-tag">03 / THE JOURNEY</div><div className="section-top"><h2>FROM CONCEPT<br/>TO <em>CREATION.</em></h2><p>A structured challenge designed to take your team from an initial idea to a clear, defensible engineering solution.</p></div>
      <div className="rounds">{rounds.map(([n,title,desc])=><article className="round" key={n}><span className="round-number">{n}</span><div><h3>{title}</h3><p>{desc}</p></div><ArrowUpRight className="round-arrow"/></article>)}</div>
      <p className="fine-print">Final round instructions, evaluation criteria and submission requirements will be shared with registered participants.</p>
    </section>

    <section className="event-section">
      <div className="event-panel"><div className="section-tag">04 / SAVE THE DATE</div><h2>YOUR NEXT<br/><em>CHAPTER</em><br/>STARTS HERE.</h2><div className="event-details"><div><CalendarDays/><span><small>WHEN</small><b>08—09 JANUARY 2027</b></span></div><div><MapPin/><span><small>WHERE</small><b>AB3 GALLERY · KAMARAJ AUDITORIUM</b></span></div><div><Users/><span><small>ELIGIBILITY</small><b>ALL COLLEGES · TEAMS OF 1–5</b></span></div><div><Zap/><span><small>FORMAT</small><b>HYBRID · 14 HOURS</b></span></div></div><a className="button button-primary" href={unstopUrl ? "/register" : "#registration"}>{unstopUrl ? "Secure your spot" : "Registration link pending"} <ArrowUpRight size={17}/></a></div>
      <div className="event-aside"><div className="aside-symbol">M<span>.</span></div><p>BRING YOUR<br/>CURIOSITY.<br/><em>BUILD WHAT&apos;S NEXT.</em></p><span>MECHNOVA 2027</span></div>
    </section>

    <section className="section registration-section" id="registration">
      <div className="section-tag">05 / JOIN THE CHALLENGE</div><div className="registration-grid"><div><h2>READY TO<br/><em>MAKE IT REAL?</em></h2><p>Participant registration will be managed through Unstop. The official link will be activated here as soon as the event listing is published.</p><a className="button button-primary" href={unstopUrl || "#registration"}>{unstopUrl ? "Continue to Unstop" : "Unstop link coming soon"} <ArrowUpRight size={17}/></a></div><div className="registration-note"><Users/><h3>For participants</h3><p>Check the Unstop page for eligibility, team size, deadlines, problem statements and submission instructions. All official registration details will be maintained there.</p><div className="note-status"><span className={unstopUrl ? "status-ready" : ""}/>{unstopUrl ? "REGISTRATION LINK CONNECTED" : "AWAITING OFFICIAL UNSTOP LINK"}</div><div className="participant-data-note"><Activity size={16}/><span><b>PARTICIPANT DATA</b><small>Registration totals will be displayed after the Unstop organiser data connection is configured. The full participant roster will be restricted to authorised event organisers.</small></span></div></div></div>
    </section>

    <section className="section faq-section" id="faq"><div className="section-tag">06 / NEED TO KNOW</div><div className="section-top"><h2>QUESTIONS?<br/><em>WE&apos;VE GOT YOU.</em></h2><p>Some quick answers before you get started.</p></div><div className="faq-list">{faqs.map(([q,a],i)=><article className={openFaq===i ? "faq-item active" : "faq-item"} key={q}><button onClick={()=>setOpenFaq(openFaq===i?null:i)}><span>{String(i+1).padStart(2,"0")}</span><b>{q}</b><i>{openFaq===i ? "−" : "+"}</i></button>{openFaq===i && <p>{a}</p>}</article>)}</div></section>

    <section className="contact-section" id="contact"><div className="contact-copy"><div className="section-tag">07 / CONNECT WITH US</div><h2>LET&apos;S BUILD<br/><em>SOMETHING.</em></h2><p>Interested in sponsoring, judging, mentoring or collaborating with MechNova? Tell us how you&apos;d like to be part of it.</p><div className="contact-asme"><span className="asme-monogram">A</span><span><b>ASME VIT CHENNAI</b><small>STUDENT SECTION</small></span></div></div><form className="contact-form" onSubmit={submitEnquiry}><label>Your name<input required maxLength={100} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name"/></label><label>Email address<input required type="email" maxLength={254} value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>How can we collaborate?<textarea required maxLength={3000} rows={4} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us a little about your idea..."/></label><button className="button button-primary" disabled={formState.loading}>{formState.loading ? "Sending..." : "Send enquiry"} <Send size={16}/></button>{formState.message && <p className={formState.error ? "form-message error" : "form-message"}>{formState.error ? null : <CheckCircle2 size={15}/>} {formState.message}</p>}</form></section>

    <footer className="footer"><a className="brand" href="#"><span className="brand-mark">M<span>.</span></span><span className="brand-copy">MECHNOVA<small>ASME VIT CHENNAI</small></span></a><p>BUILD. SOLVE. ENGINEER.</p><span>© 2027 MECHNOVA · VIT CHENNAI</span><a className="footer-asme" href={asmeUrl} target="_blank" rel="noreferrer">ASME VIT CHENNAI <ExternalLink size={12}/></a><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});}} >BACK TO TOP <ArrowUpRight size={12} aria-hidden="true" /></a></footer>
  </main>;
}

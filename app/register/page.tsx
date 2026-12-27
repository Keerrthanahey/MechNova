import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, MapPin, Users, Wrench, Layers3, ClipboardCheck, Presentation } from "lucide-react";

const registrationUrl = process.env.NEXT_PUBLIC_UNSTOP_URL || "https://unstop.com/hackathons/mechnova-new-year-edition-vellore-institute-of-technology-vit-chennai-1894842";
const tracks = [
  "Machine Design & Mechanisms",
  "Thermal & Energy Systems",
  "Sustainable Energy & Materials",
  "Robotics & Automation",
  "Automobile Innovation"
];

export const metadata = {
  title: "Participant Registration | MechNova 2027",
  description: "Participant information, eligibility, event schedule and registration for MechNova 2027 at VIT Chennai."
};

export default function RegisterPage() {
  return <main className="mn-page">
    <div className="mn-page-ticker">MECHNOVA 2027 <span>·</span> PARTICIPANT INFORMATION <span>·</span> 08—09 JANUARY <span>·</span> VIT CHENNAI</div>
    <header className="mn-page-nav">
      <Link href="/" className="mn-page-brand"><img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" /></Link>
      <nav><Link href="/">HOME</Link><Link href="/contact">CONTACT</Link><a href="#eligibility">ELIGIBILITY</a><a href="#tracks">TRACKS</a></nav>
      <Link className="mn-page-nav-cta" href="#apply">REGISTER <ArrowUpRight size={15}/></Link>
    </header>

    <section className="mn-page-hero mn-register-hero">
      <div className="mn-page-eyebrow"><i/> PARTICIPANT DESK / 2027</div>
      <p className="mn-page-index">ASME VIT CHENNAI STUDENT SECTION PRESENTS</p>
      <h1>YOUR NEXT<br/><em>ENGINEERING</em><br/>CHALLENGE.</h1>
      <p className="mn-page-lead">Bring a question, a team or a fresh perspective. Work through a real engineering challenge at MechNova 2027.</p>
      <div className="mn-page-actions">
        {registrationUrl ? <a className="mn-page-primary" href={registrationUrl} target="_blank" rel="noreferrer">REGISTER ON UNSTOP <ArrowUpRight size={16}/></a> : <span className="mn-page-primary is-disabled" aria-disabled="true">OFFICIAL REGISTRATION LINK TO BE ANNOUNCED</span>}
        <a className="mn-page-secondary" href="#event-details">VIEW EVENT DETAILS <ArrowUpRight size={15}/></a>
      </div>
      <div className="mn-page-hero-meta"><span><CalendarDays/> 08—09 JAN 2027</span><span><MapPin/> VIT CHENNAI</span><span><Clock3/> 9 AM—4 PM BOTH DAYS</span></div>
      <div className="mn-page-hero-mark">MN<span>/</span>27</div>
    </section>

    <section className="mn-page-stats" id="eligibility">
      <div><strong>01—05</strong><span>MEMBERS PER TEAM</span></div>
      <div><strong>ALL</strong><span>COLLEGES WELCOME</span></div>
      <div><strong>05</strong><span>ENGINEERING TRACKS</span></div>
      <div><strong>02</strong><span>EVENT DAYS</span></div>
    </section>

    <section className="mn-page-section">
      <div className="mn-page-section-label"><span>01</span> WHO CAN PARTICIPATE <i/></div>
      <div className="mn-page-split">
        <h2>GOOD IDEAS<br/>DON’T NEED<br/><em>ONE BRANCH.</em></h2>
        <div><p className="mn-page-overline">OPEN TO ALL COLLEGES</p><h3>Come as you are. Build as a team.</h3><p>MechNova welcomes students from all colleges and academic disciplines. You can participate individually or form a team of up to five members.</p><ul className="mn-page-checks"><li><Users/> Individual participants and teams are welcome.</li><li><Wrench/> Students from all colleges can participate.</li><li><Layers3/> Choose the engineering track that interests your team.</li></ul></div>
      </div>
    </section>

    <section className="mn-page-section mn-page-section-alt" id="tracks">
      <div className="mn-page-section-label"><span>02</span> PROBLEM TRACKS <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">FIVE WAYS INTO ENGINEERING</p><h2>FIND YOUR<br/><em>DOMAIN.</em></h2></div><p>Choose a field that interests you. The challenge is to understand the brief, consider constraints and explain the decisions behind your solution.</p></div>
      <div className="mn-page-track-grid">{tracks.map((track,index)=><article key={track}><span>0{index+1}</span><h3>{track}</h3><ArrowUpRight size={17}/></article>)}</div>
    </section>

    <section className="mn-page-section" id="event-details">
      <div className="mn-page-section-label"><span>03</span> EVENT SPECIFICATION <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">SAVE THE DATES</p><h2>TWO DAYS.<br/><em>VIT CHENNAI.</em></h2></div><p>Plan your travel and participation around the confirmed schedule and venues below.</p></div>
      <div className="mn-page-event-grid">
        <article><small>DAY 01 · 08 JANUARY 2027</small><h3>AB3</h3><p>Classrooms 201, 301 and 401</p><span>VIT Chennai</span></article>
        <article><small>DAY 02 · 09 JANUARY 2027</small><h3>KAMARAJ</h3><p>Kamaraj Auditorium</p><span>VIT Chennai</span></article>
        <div className="mn-page-event-facts"><p><Clock3/> <b>9:00 AM–4:00 PM</b> on both days</p><p><CalendarDays/> <b>8–9 January 2027</b></p><p><Users/> <b>Teams of 1–5 members</b></p><p><ClipboardCheck/> No overnight stay at the venue</p></div>
      </div>
    </section>

    <section className="mn-page-section mn-page-section-alt">
      <div className="mn-page-section-label"><span>04</span> HOW IT WORKS <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">FROM PROBLEM TO PRESENTATION</p><h2>THINK IT<br/><em>THROUGH.</em></h2></div><p>Use the process to make your reasoning clear, not just your final idea.</p></div>
      <div className="mn-page-process">
        <article><span>01</span><Layers3/><h3>Understand the problem</h3><p>Read the brief and identify the need your solution must address.</p></article>
        <article><span>02</span><Wrench/><h3>Analyse constraints</h3><p>Explore concepts, compare approaches and consider practical limitations.</p></article>
        <article><span>03</span><Presentation/><h3>Present your solution</h3><p>Explain your engineering decisions and respond to the review panel.</p></article>
      </div>
    </section>

    <section className="mn-page-apply" id="apply">
      <div><p className="mn-page-overline">PARTICIPANT REGISTRATION</p><h2>READY TO<br/><em>TAKE IT ON?</em></h2><p>Use the official MechNova listing for registration and the latest participation instructions.</p></div>
      <div className="mn-page-apply-card"><span className="mn-page-live-dot"/><b>{registrationUrl ? "OFFICIAL REGISTRATION LINK CONNECTED" : "REGISTRATION LINK TO BE ANNOUNCED"}</b><p>Participant entries are managed through Unstop. This website does not collect duplicate participant registration data.</p>{registrationUrl ? <a className="mn-page-primary" href={registrationUrl} target="_blank" rel="noreferrer">CONTINUE TO UNSTOP <ArrowUpRight size={16}/></a> : <span className="mn-page-primary is-disabled">UNSTOP LINK PENDING</span>}<small>Questions? <Link href="/contact">Contact the organising team</Link>.</small></div>
    </section>

    <footer className="mn-page-footer"><Link href="/"><ArrowLeft size={14}/> BACK TO MECHNOVA</Link><span>ASME VIT CHENNAI STUDENT SECTION · 2027</span><Link href="/contact">CONTACT THE TEAM <ArrowUpRight size={14}/></Link></footer>
  </main>;
}

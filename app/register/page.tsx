import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, MapPin, Wrench, ClipboardCheck, Presentation, Github, Laptop, ShieldAlert, Trophy, FileText, Monitor, Code2 } from "lucide-react";
import RegistrationForm from "@/components/RegistrationForm";
import PageExperience from "@/components/PageExperience";
import MobilePageMenu from "@/components/MobilePageMenu";
import MechNovaFAQ from "@/components/MechNovaFAQ";
import AnimatedStat from "@/components/AnimatedStat";

const tracks = [
  "Machine Design & Mechanisms",
  "Thermal & Energy Systems",
  "Sustainable Energy & Materials",
  "Robotics & Automation",
  "Automobile Innovation"
];

export const metadata = {
  title: "Participant Registration | MechNova 2027",
  description: "Official participant registration, 14-hour hybrid hackathon format, rounds, tracks and guidelines for MechNova 2027 at VIT Chennai."
};

const rounds = [
  { number: "00", title: "Online PPT shortlisting", mode: "ONLINE · MANDATORY", icon: FileText, description: "Every team must submit an initial PPT or PDF outlining its chosen track, identified problem, concept and proposed methodology. Submission instructions will be sent to participants through their registered email. Only shortlisted teams advance to the hackathon." },
  { number: "01", title: "Hybrid build phase", mode: "DAY 1 · 08 JANUARY 2027", icon: Laptop, description: "Work remotely from anywhere or optionally report to AB3 – Rooms 201, 301 and 401, VIT Chennai. Build and document your solution. Document your design decisions, development and progress as you work." },
  { number: "02", title: "Checkpoint submissions", mode: "ONLINE · SUBMISSION DETAILS BY EMAIL", icon: Github, description: "Submit your public GitHub repository link at the scheduled evaluation checkpoints. The submission method, checkpoint timings and judging criteria will be emailed to shortlisted teams." },
  { number: "03", title: "Final review & live demo", mode: "DAY 2 · 09 JANUARY 2027 · OFFLINE", icon: Presentation, description: "All shortlisted teams must report in person to Kamaraj Auditorium, VIT Chennai, for the final review and live demonstration. Missing the in-person finale results in disqualification." }
];

export default function RegisterPage() {
  return <main className="mn-page">
    <div className="mn-page-ticker">MECHNOVA 2027 <span>·</span> 14-HOUR HYBRID HACKATHON · 9 AM—4 PM BOTH DAYS <span>·</span> 08—09 JANUARY <span>·</span> VIT CHENNAI</div>
    <header className="mn-page-nav">
      <Link href="/" className="mn-page-brand"><img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" /></Link>
      <nav><Link href="/">HOME</Link><Link href="/contact">CONTACT</Link><a href="#eligibility">ELIGIBILITY</a><a href="#tracks">TRACKS</a><a href="#format">FORMAT</a><a href="#guidelines">GUIDELINES</a></nav>
      <Link className="mn-page-nav-cta" href="#apply">REGISTER <ArrowUpRight size={15}/></Link>
      <MobilePageMenu/>
    </header>

    <section className="mn-page-hero mn-register-hero">
      <PageExperience/>
      <div className="mn-page-eyebrow"><i/> PARTICIPANT DESK / 2027</div>
      <p className="mn-page-index">ASME VIT CHENNAI STUDENT SECTION PRESENTS · NEW YEAR EDITION</p>
      <h1>14 HOURS.<br/><em>ENGINEER</em><br/>WHAT’S NEXT.</h1>
      <p className="mn-page-lead">Choose an engineering domain, identify a problem worth solving and develop a practical solution. The event moves from online shortlisting to a hybrid build and an in-person final review.</p>
      <div className="mn-page-actions">
        <a className="mn-page-primary" href="#apply">REGISTER ON MECHNOVA <ArrowUpRight size={16}/></a>
        
      </div>
      <div className="mn-page-hero-meta"><span><CalendarDays/> 08—09 JAN 2027</span><span><MapPin/> VIT CHENNAI</span><span><Clock3/> HYBRID + OFFLINE FINALE</span></div>
      <div className="mn-page-hero-mark">MN<span>/</span>27</div>
    </section>

    <section className="mn-page-stats" id="eligibility">
      <div><strong><AnimatedStat value="01—05" /></strong><span>MEMBERS PER TEAM</span></div>
      <div><strong>ALL</strong><span>COLLEGES & UNIVERSITIES</span></div>
      <div><strong>₹<AnimatedStat value="0" /></strong><span>REGISTRATION FEE</span></div>
      <div><strong><AnimatedStat value="05" /></strong><span>OPEN INNOVATION TRACKS</span></div>
    </section>

    <section className="mn-page-section">
      <div className="mn-page-section-label"><span>01</span> THE CHALLENGE <i/></div>
      <div className="mn-page-split">
        <h2>NO FIXED<br/>PROBLEM.<br/><em>YOUR IDEA.</em></h2>
        <div><p className="mn-page-overline">OPEN INNOVATION WITHIN YOUR CHOSEN TRACK</p><h3>Choose a domain. Define the problem. Engineer a solution.</h3><p>Organised by ASME VIT Chennai Student Section, MechNova is open innovation within five engineering domains. There are no fixed problem statements: each participant or team identifies a real-world need and develops an approach within one chosen track.</p><p className="mn-page-challenge-note">Start with a clear problem, show your engineering reasoning and explain the trade-offs behind your solution.</p></div>
      </div>
    </section>

    <section className="mn-page-section mn-page-section-alt" id="tracks">
      <div className="mn-page-section-label"><span>02</span> OPEN INNOVATION TRACKS <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">CHOOSE ONE DOMAIN</p><h2>FIND YOUR<br/><em>ENGINEERING.</em></h2></div><p>There are no prescribed problem statements. Choose one track, identify a problem worth solving and define your own approach.</p></div>
      <div className="mn-page-track-grid">{tracks.map((track,index)=><article key={track}><span>0{index+1}</span><h3>{track}</h3><ArrowUpRight size={17}/></article>)}</div>
    </section>

    <section className="mn-page-section" id="format">
      <div className="mn-page-section-label"><span>03</span> EVENT FORMAT & ROUNDS <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">FROM SHORTLISTING TO LIVE DEMO</p><h2>FOUR STEPS.<br/><em>ONE BUILD.</em></h2></div><p>The 14-hour hackathon combines an online shortlisting round, a hybrid build phase, online progress checkpoints and a mandatory in-person finale.</p></div>
      <div className="mn-event-rounds">{rounds.map(round=><article key={round.number}><div className="mn-event-round-top"><span>{round.number === "00" ? "ROUND 0" : round.number === "01" ? "DAY 1" : round.number === "02" ? "CHECKPOINTS" : "DAY 2"}</span><small>{round.mode}</small></div><round.icon size={24}/><h3>{round.title}</h3><p>{round.description}</p></article>)}</div>
      <div className="mn-page-event-grid mn-event-venues">
        <article><small>DAY 01 · 08 JANUARY 2027</small><h3>AB3 · ROOMS 201, 301 &amp; 401</h3><p>VIT Chennai</p><span>Optional physical reporting · Hybrid build phase</span></article>
        <article><small>DAY 02 · 09 JANUARY 2027</small><h3>KAMARAJ</h3><p>Kamaraj Auditorium, VIT Chennai</p><span>Mandatory offline final review and live demonstration</span></article>
        <div className="mn-page-event-facts"><p><Clock3/> <b>9:00 AM–4:00 PM</b> scheduled campus hours on both days</p><p><MapPin/> <b>VIT Chennai</b> · Chennai, Tamil Nadu</p><p><ClipboardCheck/> Day 1 campus reporting is optional; Day 2 finale attendance is compulsory for shortlisted teams.</p></div>
      </div>
      <p className="mn-event-important"><ShieldAlert size={17}/> On-campus sessions conclude by evening. Overnight campus stay is not permitted; participants must arrange their own travel and off-campus accommodation.</p>
    </section>

    <section className="mn-page-section mn-page-section-alt">
      <div className="mn-page-section-label"><span>04</span> TOOLS & PROTOTYPING <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">YOUR WORKFLOW. YOUR TOOLKIT.</p><h2>BUILD WITH<br/><em>YOUR STACK.</em></h2></div><p>Use the engineering tools and software that best support your proposed solution. There is no prescribed software stack.</p></div>
      <div className="mn-event-tool-grid">
        <article><Monitor/><h3>Any software</h3><p>SolidWorks, ANSYS, Fusion 360, MATLAB, Python, AI-based design and simulation tools, or any other engineering software of your choice.</p></article>
        <article><Code2/><h3>Public GitHub repository</h3><p>Maintain a public repository for project files, CAD models, simulation results, code and build progress. Submit its link at the scheduled evaluation checkpoints.</p></article>
        <article><Wrench/><h3>Bring your own hardware</h3><p>If you choose to build a physical prototype, bring every required component, microcontroller, fabrication tool and other equipment yourself.</p></article>
      </div>
      <p className="mn-event-important"><ShieldAlert size={17}/> VIT Chennai and ASME VITC will not provide hardware components, microcontrollers, fabrication tools or licensed software.</p>
    </section>

    <section className="mn-page-section" id="guidelines">
      <div className="mn-page-section-label"><span>05</span> IMPORTANT GUIDELINES <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">PLEASE PLAN AHEAD</p><h2>KNOW BEFORE<br/><em>YOU ARRIVE.</em></h2></div><p>All participants and teams are responsible for following campus rules and arranging their own travel and accommodation.</p></div>
      <div className="mn-event-guidelines">
        <article><span>01</span><div><h3>No overnight stay</h3><p>Overnight stay on the VIT Chennai campus is strictly prohibited. On-campus sessions conclude by evening on both days.</p></div></article>
        <article><span>02</span><div><h3>Travel and accommodation</h3><p>Outstation participants must arrange their own travel and accommodation. Organisers will not provide accommodation or meals.</p></div></article>
        <article><span>03</span><div><h3>VIT student attendance / OD</h3><p>VIT participants will not be provided On Duty (OD). Please check your attendance requirements and academic schedule before registering.</p></div></article>
        <article><span>04</span><div><h3>Mandatory offline finale</h3><p>All shortlisted teams must attend the final evaluation and live demonstration at Kamaraj Auditorium on 9 January. Absence results in immediate disqualification.</p></div></article>
        <article><span>05</span><div><h3>Follow official instructions</h3><p>Round timings, checkpoint deadlines and judging criteria will be communicated to shortlisted teams by email. Monitor the email address used for your website registration.</p></div></article>
      </div>
      <div className="mn-event-prizes"><Trophy size={27}/><div><small>RECOGNITION</small><h3>Prizes & certificates</h3><p>Exciting prizes and certificates will be announced soon. Stay tuned to the official event updates.</p></div></div>
    </section>

    <section className="mn-page-section mn-page-section-alt" id="apply">
      <div className="mn-page-section-label"><span>06</span> PARTICIPANT REGISTRATION <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">FREE ENTRY · WEBSITE REGISTRATION</p><h2>YOUR ENTRY.<br/><em>ON RECORD.</em></h2></div><p>Complete one entry per participant. If you are registering as a team, use the same team name and team size for every member.</p></div>
      <RegistrationForm/>
    </section>

    <MechNovaFAQ id="faq" number="07" eyebrow="BEFORE YOU SUBMIT" intro="A few useful answers about entering and taking part." items={[
      { question: "Can I register individually?", answer: "Yes. Individual entries are welcome. If you are part of a team, each member must submit their own registration." },
      { question: "How many members can be in a team?", answer: "Teams can have one to five members. Every member should enter the same team name and team size." },
      { question: "Is registration free?", answer: "Yes. There is no registration fee." },
      { question: "What happens after I register?", answer: "Keep an eye on the email address you submitted. Shortlisting results and further instructions will be sent there." },
      { question: "Is Round 0 compulsory?", answer: "Yes. Every entry must complete the online PPT or PDF shortlisting submission to be considered for the hackathon." },
      { question: "Do I need to attend the final day in person?", answer: "Yes. Shortlisted teams must attend the final review and live demonstration at Kamaraj Auditorium on 9 January." },
      { question: "Will equipment or accommodation be provided?", answer: "No. Participants must bring their own project equipment and arrange their own travel, meals and accommodation." }
    ]} />

    <footer className="mn-page-footer"><img className="mn-footer-event-logo" src="/mechnova-logo.svg" alt="MechNova event logo" /><Link href="/"><ArrowLeft size={14}/> BACK TO MECHNOVA</Link><span>ASME VIT CHENNAI STUDENT SECTION · 2027</span><Link href="/contact">CONTACT THE TEAM <ArrowUpRight size={14}/></Link></footer>
  </main>;
}

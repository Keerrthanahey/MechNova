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
  { number: "00", title: "Idea submission", mode: "ROUND 0 · PPT ONLY", icon: FileText, score: 20, description: "Submit a PowerPoint presentation describing the problem you want to solve, your concept and how you plan to approach it. No CAD model, simulation or physical prototype is required in this round.", rubric: [["Problem identification & understanding",5],["Originality & innovation",5],["Proposed solution & technical concept",5],["Clarity of idea & PPT presentation",5]] },
  { number: "01", title: "Simulation & software", mode: "ROUND 1 · END OF DAY 1 · 08 JAN", icon: Laptop, score: 30, description: "Develop your concept using relevant CAD, simulation, engineering calculations or software. Submit your work at the end of Day 1. A physical hardware prototype is not compulsory.", rubric: [["Simulation/software implementation",10],["Engineering analysis & technical accuracy",8],["Design development & functionality",5],["Results interpretation & validation",4],["Submission & documentation",3]] },
  { number: "02", title: "Final build & presentation", mode: "ROUND 2 · DAY 2 · 09 JAN", icon: Presentation, score: 50, description: "Present a complete final outcome to the jury. Choose a hardware model demonstration or, where hardware is not feasible, a technically grounded business model for your engineering solution.", rubric: [["Solution development & completeness",10],["Technical feasibility & understanding",10],["Demo / business model quality",10],["Testing / market feasibility",8],["Innovation & practical application",7],["Final presentation & jury interaction",5]], paths: true }
];

export default function RegisterPage() {
  return <main className="mn-page">
    <div className="mn-page-ticker">MECHNOVA 2027 <span>·</span> 14-HOUR HYBRID HACKATHON · 9 AM—4 PM BOTH DAYS <span>·</span> 08—09 JANUARY <span>·</span> VIT CHENNAI</div>
    <header className="mn-page-nav">
      <Link href="/" className="mn-page-brand"><img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" /></Link>
      <nav><Link href="/">HOME</Link><Link href="/contact">CONTACT</Link><Link href="/leaderboard">LEADERBOARD</Link><a href="#eligibility">ELIGIBILITY</a><a href="#tracks">TRACKS</a><a href="#format">FORMAT</a><a href="#guidelines">GUIDELINES</a></nav>
      <Link className="mn-page-nav-cta" href="#apply">REGISTER <ArrowUpRight size={15}/></Link>
      <MobilePageMenu/>
    </header>

    <section className="mn-page-hero mn-register-hero">
      <PageExperience/>
      <div className="mn-page-eyebrow"><i/> PARTICIPANT DESK / 2027</div>
      <p className="mn-page-index">ASME VIT CHENNAI STUDENT SECTION PRESENTS · NEW YEAR EDITION</p>
      <h1>14 HOURS.<br/><em>ENGINEER</em><br/>WHAT’S NEXT.</h1>
      <p className="mn-page-lead">Choose an engineering domain, identify a problem worth solving and develop a practical solution. Start with a PPT-only idea submission, move into simulation and software development, then present a hardware model or business model at the offline finale.</p>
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

    <section className="mn-page-section" id="overview">
      <div className="mn-page-section-label"><span>01</span> PROJECT INFORMATION <i/></div>
      <div className="mn-page-split">
        <h2>FOCUS ON<br/>YOUR <em>ENTRY.</em></h2>
        <div><p className="mn-page-overline">TRACKS, ROUNDS & EVALUATION</p><h3>Everything about the challenge is in one place.</h3><p>Explore the five engineering tracks on the homepage and refer to the official judging rubrics for the scoring criteria. This page is kept focused on participant registration and the practical information you need before attending.</p><div className="mn-page-actions"><Link className="mn-page-primary" href="/#tracks">EXPLORE TRACKS <ArrowUpRight size={15}/></Link><Link className="mn-page-secondary" href="/rubrics">VIEW JUDGING RUBRICS <ArrowUpRight size={15}/></Link></div></div>
      </div>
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
      { question: "Does every team member need to register?", answer: "Yes. Each participant submits an individual entry. Use the same team name and team size for every member so entries can be matched." },
      { question: "What happens after I register?", answer: "Keep an eye on the email address you submitted. The organising team will use it for registration updates and further instructions." },
      { question: "Can I correct my details after submitting?", answer: "If you need to correct a name, email, team detail or track selection, contact the organising team with the email address used for registration." },
      { question: "Where can I find the judging criteria?", answer: "The complete scoring framework is published on the Judging Rubrics page. Use the Contact page if you need help with a submission or event instruction." }
    ]} />

    <footer className="mn-page-footer"><img className="mn-footer-event-logo" src="/mechnova-logo.svg" alt="MechNova event logo" /><Link href="/"><ArrowLeft size={14}/> BACK TO MECHNOVA</Link><span>ASME VIT CHENNAI STUDENT SECTION · 2027</span><Link href="/contact">CONTACT THE TEAM <ArrowUpRight size={14}/></Link></footer>
  </main>;
}

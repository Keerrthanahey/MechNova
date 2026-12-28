import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Phone, Users } from "lucide-react";
import ContactForm from "./ContactForm";
import PageExperience from "@/components/PageExperience";
import MobilePageMenu from "@/components/MobilePageMenu";

export const metadata = {
  title: "Contact the Team | MechNova 2027",
  description: "Contact the MechNova organising team for participant support, sponsorship, partnerships, mentoring and judging enquiries."
};

const coordinators = [
  {name:"Pushpavarshini",role:"Student Coordinator",phone:"+91 89401 29962",tel:"+918940129962"},
  {name:"Sai Sathwik",role:"Student Coordinator",phone:"+91 98405 15154",tel:"+919840515154"}
];

export default function ContactPage() {
  return <main className="mn-page mn-contact-page">
    <div className="mn-page-ticker">MECHNOVA 2027 <span>·</span> CONTACT THE TEAM <span>·</span> PARTNERSHIPS <span>·</span> PARTICIPANT SUPPORT</div>
    <header className="mn-page-nav">
      <Link href="/" className="mn-page-brand"><img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai"/></Link>
      <nav><Link href="/">HOME</Link><Link href="/register">PARTICIPANTS</Link><Link href="/register#format">EVENT FORMAT</Link><a href="#coordinators">COORDINATORS</a><a href="#enquiry">ENQUIRY FORM</a></nav>
      <Link className="mn-page-nav-cta" href="/register">REGISTER <ArrowUpRight size={15}/></Link>
      <MobilePageMenu/>
    </header>
    <section className="mn-page-hero mn-contact-hero">
      <PageExperience/>
      <div className="mn-page-eyebrow"><i/> CONTACT / COLLABORATE / CONNECT</div>
      <p className="mn-page-index">ASME VIT CHENNAI STUDENT SECTION</p>
      <h1>LET’S MAKE<br/><em>SOMETHING</em><br/>HAPPEN.</h1>
      <p className="mn-page-lead">Questions about individual registration, Round 0 PPT shortlisting, GitHub checkpoints or the mandatory offline finale? Interested in supporting the event? Reach the MechNova organising team.</p>
      <div className="mn-page-actions"><a className="mn-page-primary" href="#enquiry">SEND AN ENQUIRY <ArrowUpRight size={16}/></a><Link className="mn-page-secondary" href="/register">PARTICIPANT INFORMATION <ArrowUpRight size={15}/></Link></div>
      <div className="mn-page-hero-meta"><span><CalendarDays/> 08—09 JAN 2027</span><span><Users/> ASME VIT CHENNAI</span><span><MapPin/> VIT CHENNAI</span></div>
      <div className="mn-page-hero-mark">MN<span>/</span>27</div>
    </section>

    <section className="mn-page-section" id="coordinators">
      <div className="mn-page-section-label"><span>01</span> THE ORGANISING TEAM <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">GET IN TOUCH</p><h2>PEOPLE<br/><em>BEHIND IT.</em></h2></div><p>For participant support, event coordination or collaboration, contact the student coordinators or send the form below. MechNova is a 14-hour hybrid hackathon, with sessions from 9:00 AM to 4:00 PM on both days on 8–9 January 2027, with a mandatory offline finale at Kamaraj Auditorium on Day 2.</p></div>
      <div className="mn-contact-coordinator-grid">
        {coordinators.map(person=><article key={person.name}><span>{person.role}</span><h3>{person.name}</h3><a href={"tel:"+person.tel}><Phone size={15}/>{person.phone}<ArrowUpRight size={13}/></a></article>)}
      </div>
      <div className="mn-contact-faculty"><div><small>FACULTY COORDINATORS</small><b>Dr. Padmanabhan R</b><b>Dr. Awani Bhushan</b></div><div><small>ORGANISER</small><b>ASME VIT Chennai Student Section</b><Link href="/">MechNova 2027 <ArrowUpRight size={13}/></Link></div></div>
    </section>

    <section className="mn-page-section mn-page-section-alt" id="enquiry">
      <div className="mn-page-section-label"><span>02</span> SEND AN ENQUIRY <i/></div>
      <div className="mn-contact-enquiry-layout">
        <div><p className="mn-page-overline">PARTICIPANT · INDUSTRY · COMMUNITY</p><h2>WE’RE<br/><em>LISTENING.</em></h2><p>Use the form for general questions, participant support, sponsorship, industry partnerships, mentoring, judging or in-kind contributions.</p>
          <div className="mn-contact-support-list"><span>PARTICIPANT REGISTRATION & ROUND 0</span><span>GITHUB CHECKPOINTS & FINALE SUPPORT</span><span>SPONSORSHIP & INDUSTRY PARTNERSHIPS</span><span>TECHNICAL RESOURCES, MENTORING & JUDGING</span></div>
          <div className="mn-contact-venue"><MapPin size={17}/><span><b>VIT Chennai</b><small>8–9 January 2027 · Hybrid build + offline finale</small></span></div>
        </div>
        <ContactForm/>
      </div>
    </section>

    <section className="mn-page-section mn-contact-faq">
      <div className="mn-page-section-label"><span>03</span> BEFORE YOU WRITE <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">QUICK ROUTING</p><h2>THE RIGHT<br/><em>CONVERSATION.</em></h2></div><p>For participant registration, use the MechNova registration page. For all other questions, use the enquiry form.</p></div>
      <div className="mn-contact-route-grid"><Link href="/register"><span>01 / PARTICIPANTS</span><b>Registration and event information</b><ArrowUpRight/></Link><a href="#enquiry"><span>02 / PARTNERS</span><b>Sponsorship, resources and collaboration</b><ArrowUpRight/></a><a href="#coordinators"><span>03 / COORDINATORS</span><b>Speak directly with the student team</b><ArrowUpRight/></a></div>
    </section>
    <footer className="mn-page-footer"><Link href="/"><ArrowLeft size={14}/> BACK TO MECHNOVA</Link><span>ASME VIT CHENNAI STUDENT SECTION · 2027</span><Link href="/register">PARTICIPANT REGISTRATION <ArrowUpRight size={14}/></Link></footer>
  </main>;
}

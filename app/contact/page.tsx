import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Phone, Users } from "lucide-react";
import ContactForm from "./ContactForm";
import PageExperience from "@/components/PageExperience";
import MobilePageMenu from "@/components/MobilePageMenu";
import MechNovaFAQ from "@/components/MechNovaFAQ";
import { REGISTRATION_URL } from "@/lib/site";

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
      <nav aria-label="Main navigation"><Link href="/">HOME</Link><Link href="/#tracks">TRACKS</Link><Link href={REGISTRATION_URL}>PARTICIPANTS</Link><Link href="/rubrics">JUDGING RUBRICS</Link><Link href="/leaderboard">LEADERBOARD</Link><Link href="/contact">CONTACT</Link></nav>
      <Link className="mn-page-nav-cta" href={REGISTRATION_URL}>REGISTER <ArrowUpRight size={15}/></Link>
      <MobilePageMenu/>
    </header>
    <section className="mn-page-hero mn-contact-hero">
      <PageExperience/>
      <div className="mn-page-eyebrow"><i/> CONTACT / COLLABORATE / CONNECT</div>
      <p className="mn-page-index">ASME VIT CHENNAI STUDENT SECTION</p>
      <h1>LET’S MAKE<br/><em>SOMETHING</em><br/>HAPPEN.</h1>
      <p className="mn-page-lead">Questions about individual registration, Round 0 PPT shortlisting, GitHub checkpoints or the mandatory offline finale? Interested in supporting the event? Reach the MechNova organising team.</p>
      <div className="mn-page-actions"><a className="mn-page-primary" href="#enquiry">SEND AN ENQUIRY <ArrowUpRight size={16}/></a><Link className="mn-page-secondary" href={REGISTRATION_URL}>PARTICIPANT INFORMATION <ArrowUpRight size={15}/></Link></div>
      <div className="mn-page-hero-meta"><span><CalendarDays/> 08—09 JAN 2027</span><span><Users/> ASME VIT CHENNAI</span></div>
      <div className="mn-page-hero-mark">MN<span>/</span>27</div>
    </section>

    <section className="mn-page-section" id="coordinators">
      <div className="mn-page-section-label"><span>01</span> THE ORGANISING TEAM <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">GET IN TOUCH</p><h2>PEOPLE<br/><em>BEHIND IT.</em></h2></div><p>For participant support, event coordination or collaboration, contact a student coordinator or send the form below.</p></div>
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
          <div className="mn-contact-venue"><MapPin size={17}/><span><b>VIT Chennai</b><small>Chennai, Tamil Nadu</small></span></div>
        </div>
        <ContactForm/>
      </div>
    </section>

    <MechNovaFAQ id="faq" number="03" eyebrow="BEFORE YOU GET IN TOUCH" intro="Quick answers to help direct your question." items={[
      { question: "Where do I register as a participant?", answer: "Use the Participant Registration page. Each person submits their own entry, including every member of a team." },
      { question: "Who should I contact about Round 0 or checkpoints?", answer: "Send your question through the enquiry form above. Include your team name and the email used for registration where relevant." },
      { question: "How can an organisation support MechNova?", answer: "We welcome enquiries about sponsorship, technical resources, mentoring, judging and other forms of collaboration." },
      { question: "Can I speak directly with a coordinator?", answer: "Yes. The student coordinators&apos; phone numbers are listed in the Organising Team section above." },
      { question: "When will I receive a response?", answer: "The organising team will review your enquiry and respond using the contact details you provide." }
    ]} />
    <footer className="mn-page-footer"><img className="mn-footer-event-logo" src="/mechnova-logo.svg" alt="MechNova event logo" /><Link href="/"><ArrowLeft size={14}/> BACK TO MECHNOVA</Link><span>ASME VIT CHENNAI STUDENT SECTION · 2027</span><Link href={REGISTRATION_URL}>PARTICIPANT REGISTRATION <ArrowUpRight size={14}/></Link></footer>
  </main>;
}

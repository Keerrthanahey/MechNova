import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import MobilePageMenu from "@/components/MobilePageMenu";
import PageExperience from "@/components/PageExperience";
import { REGISTRATION_URL } from "@/lib/site";

export const metadata = {
  title: "Judging Rubrics | MechNova 2027",
  description: "Official evaluation criteria and scoring framework for all three MechNova 2027 rounds.",
};

const rounds = [
  {
    number: "00", title: "Idea · PPT evaluation", marks: 20, timing: "PPT submission · Shortlisting",
    intro: "The opening review is based on the submitted presentation. No prototype, CAD model or simulation is expected at this stage.",
    criteria: [
      ["Problem identification and understanding", 5, "A clear definition of the engineering problem and its context."],
      ["Originality and innovation", 5, "How original the idea is compared with existing solutions."],
      ["Proposed solution and technical concept", 5, "Soundness of the concept and the engineering logic behind it."],
      ["Clarity of idea and PPT presentation", 5, "Structure, clarity and quality of the presentation."]
    ]
  },
  {
    number: "01", title: "Simulation and software", marks: 30, timing: "Day 1 · Submission at end of day",
    intro: "Shortlisted teams develop their concept through CAD, simulation, software, circuit design or engineering analysis. A physical prototype is not compulsory.",
    criteria: [
      ["Quality of simulation or software implementation", 10, "Correct setup, working code or clear CAD implementation."],
      ["Engineering analysis and technical accuracy", 8, "Sound calculations, assumptions and simulation setup."],
      ["Design development and functionality", 5, "How the design evolved and what it does."],
      ["Interpretation of results and validation", 4, "What the results mean and how they were checked."],
      ["Submission quality and technical documentation", 3, "Clear files, screenshots and supporting documentation."]
    ]
  },
  {
    number: "02", title: "Build or business model", marks: 50, timing: "Day 2 · Final evaluation",
    intro: "Choose the path that suits your idea. Path A presents a working hardware model; Path B presents a technically grounded business model. Hardware is not compulsory.",
    criteria: [
      ["Final solution development and completeness", 10, "Working model (Path A) or complete plan (Path B)."],
      ["Technical feasibility and engineering understanding", 10, "Sound engineering and realistic assumptions."],
      ["Demonstration or business model quality", 10, "Live demonstration (A) or business model strength (B)."],
      ["Testing, validation or market feasibility", 8, "Test results (A) or market and cost evidence (B)."],
      ["Innovation and practical application", 7, "Originality and potential for real-world use."],
      ["Final presentation and jury interaction", 5, "Clear presentation and responses to judges' questions."]
    ],
    paths: true
  }
];

export default function RubricsPage() {
  return <main className="mn-page mn-rubrics-page">
    <div className="mn-page-ticker">MECHNOVA 2027 <span>·</span> OFFICIAL JUDGING FRAMEWORK <span>·</span> ASME VIT CHENNAI</div>
    <header className="mn-page-nav">
      <Link href="/" className="mn-page-brand"><img src="/mechnova-logo.svg" alt="MechNova — ASME VIT Chennai" /></Link>
      <nav aria-label="Main navigation">
        <Link href="/">HOME</Link><Link href="/#tracks">TRACKS</Link><Link href={REGISTRATION_URL}>PARTICIPANTS</Link><Link href="/leaderboard">LEADERBOARD</Link><Link href="/contact">CONTACT</Link>
      </nav>
      <Link className="mn-page-nav-cta" href={REGISTRATION_URL}>REGISTER <ArrowUpRight size={15}/></Link>
      <MobilePageMenu/>
    </header>

    <section className="mn-page-hero mn-rubrics-hero">\n      <PageExperience/>
      <div className="mn-page-eyebrow"><i/> OFFICIAL EVALUATION FRAMEWORK</div>
      <p className="mn-page-index">ASME VIT CHENNAI STUDENT SECTION · MECHNOVA 2027</p>
      <h1>JUDGING<br/><em>RUBRICS.</em></h1>
      <p className="mn-page-lead">A transparent 100-mark framework for evaluating the idea, technical development and final outcome. Judges assess engineering quality, reasoning and evidence—not the number of tools used.</p>
      <div className="mn-page-hero-meta"><span>03 EVALUATION ROUNDS</span><span>100 TOTAL MARKS</span><span>CRITERIA PUBLISHED</span></div>
    </section>

    <section className="mn-rubric-summary" aria-label="Marks by round">
      {rounds.map(r=><article key={r.number}><span>ROUND {r.number}</span><strong>{r.marks}</strong><small>MARKS</small></article>)}
      <article className="mn-rubric-total"><span>OVERALL</span><strong>100</strong><small>MARKS</small></article>
    </section>

    <section className="mn-page-section mn-rubric-rounds">
      <div className="mn-page-section-label"><span>01</span> SCORING BREAKDOWN <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">WHAT COUNTS AT EACH STAGE</p><h2>THE MARKS,<br/><em>MADE CLEAR.</em></h2></div><p>Each round has its own purpose and mark allocation. Only teams shortlisted after Round 0 proceed to the later rounds.</p></div>
      {rounds.map(r=><article className="mn-rubric-round" key={r.number}>
        <div className="mn-rubric-round-head">
          <div><span>ROUND {r.number}</span><h3>{r.title}</h3><p>{r.timing}</p></div>
          <strong>{r.marks}<small> / MARKS</small></strong>
        </div>
        <p className="mn-rubric-intro">{r.intro}</p>
        {r.paths&&<div className="mn-rubric-paths">
          <div><span>PATH A</span><h4>Hardware model</h4><p>Working model, component integration, live demonstration, tests, observations and results.</p></div>
          <div><span>PATH B</span><h4>Business model</h4><p>Problem and market, target customers, product or service, revenue model, costs, feasibility and roadmap.</p></div>
        </div>}
        <div className="mn-rubric-table-wrap"><table className="mn-rubric-table">
          <thead><tr><th>CRITERION</th><th>MARKS</th><th>WHAT JUDGES LOOK FOR</th></tr></thead>
          <tbody>{r.criteria.map(([label,marks,detail])=><tr key={String(label)}><td>{label}</td><td>{marks}</td><td>{detail}</td></tr>)}</tbody>
          <tfoot><tr><td>ROUND TOTAL</td><td>{r.marks}</td><td/></tr></tfoot>
        </table></div>
      </article>)}
    </section>

    <section className="mn-page-section mn-rubric-guidance">
      <div className="mn-page-section-label"><span>02</span> EVALUATION GUIDANCE <i/></div>
      <div className="mn-page-section-heading"><div><p className="mn-page-overline">A FAIR, EVIDENCE-LED REVIEW</p><h2>HOW JUDGES<br/><em>ASSESS THE WORK.</em></h2></div></div>
      <div className="mn-rubric-guidance-grid">
        <article><span>01</span><h3>Shortlisting comes first</h3><p>Only teams shortlisted after Round 0 can be scored in Round 1 and Round 2.</p></article>
        <article><span>02</span><h3>Evidence over tool choice</h3><p>CAD, simulation, calculations, software and test evidence are assessed for their quality and relevance.</p></article>
        <article><span>03</span><h3>Two valid final paths</h3><p>Hardware and business-model teams are assessed against the same outcomes, with evidence appropriate to the chosen path.</p></article>
        <article><span>04</span><h3>Record clear feedback</h3><p>Judges should use the available mark range and record concise, evidence-based comments.</p></article>
      </div>
      <div className="mn-rubric-cta"><div><h3>Need the participant details?</h3><p>Registration and event instructions are available on the participant page.</p></div><Link className="mn-page-primary" href={REGISTRATION_URL}>PARTICIPANT INFORMATION <ArrowUpRight size={15}/></Link></div>
    </section>

    <footer className="mn-page-footer"><img className="mn-footer-event-logo" src="/mechnova-logo.svg" alt="MechNova event logo" /><Link href="/"><ArrowLeft size={14}/> BACK TO MECHNOVA</Link><span>ASME VIT CHENNAI STUDENT SECTION · 2027</span><Link href="/contact">CONTACT THE TEAM <ArrowUpRight size={14}/></Link></footer>
  </main>;
}

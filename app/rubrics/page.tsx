import Link from "next/link";

export const metadata = {
  title: "Judging Rubrics | MechNova 2027",
  description: "Official 100-mark judging framework for MechNova 2027.",
};

const rounds = [
  {
    number: "00", title: "Idea · PPT evaluation", marks: 20, timing: "PPT submission",
    intro: "Submit a PowerPoint explaining the engineering problem and your proposed solution. No prototype, CAD model or simulation is required in this round.",
    criteria: [
      ["Problem identification and understanding", 5, "A clear definition of the engineering problem and its context."],
      ["Originality and innovation", 5, "How original the idea is compared with existing solutions."],
      ["Proposed solution and technical concept", 5, "Soundness of the concept and the engineering logic behind it."],
      ["Clarity of idea and PPT presentation", 5, "Structure, clarity and quality of the presentation."]
    ]
  },
  {
    number: "01", title: "Simulation and software", marks: 30, timing: "Due end of Day 1 · 8 January",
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
    number: "02", title: "Build or business model", marks: 50, timing: "Final evaluation · Day 2 · 9 January",
    intro: "Choose the path that suits your idea. Path A presents a working hardware model; Path B presents a technically grounded business model. Hardware is not compulsory.",
    criteria: [
      ["Final solution development and completeness", 10, "Working model (Path A) or complete plan (Path B)."],
      ["Technical feasibility and engineering understanding", 10, "Sound engineering and realistic assumptions."],
      ["Demonstration or business model quality", 10, "Live demonstration (A) or business model strength (B)."],
      ["Testing, validation or market feasibility", 8, "Test results (A) or market and cost evidence (B)."],
      ["Innovation and practical application", 7, "Originality and potential for real-world use."],
      ["Final presentation and jury interaction", 5, "Clear presentation and responses to judges' questions."]
    ]
  }
];

export default function RubricsPage() {
  return <main style={{minHeight:"100vh",background:"#090d12",color:"#edf3f5",fontFamily:"Arial,sans-serif",padding:"32px 6vw 70px"}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:20,flexWrap:"wrap",borderBottom:"1px solid #29343d",paddingBottom:22}}>
      <Link href="/" style={{color:"#eaf4f6",textDecoration:"none",fontWeight:800,letterSpacing:2}}>MN<span style={{color:"#00d8e8"}}>/</span>27 · MECHNOVA</Link>
      <nav style={{display:"flex",gap:20,flexWrap:"wrap",fontSize:12,letterSpacing:1}}>
        <Link href="/" style={{color:"#b9c8ce"}}>HOME</Link><Link href="/leaderboard" style={{color:"#b9c8ce"}}>LEADERBOARD</Link><Link href="/judge" style={{color:"#b9c8ce"}}>JUDGES&apos; DESK</Link>
      </nav>
    </header>
    <section style={{maxWidth:980,margin:"64px auto 44px"}}>
      <p style={{color:"#00d8e8",letterSpacing:3,fontSize:12,fontWeight:700}}>ASME VIT CHENNAI STUDENT SECTION · OFFICIAL EVALUATION FRAMEWORK</p>
      <h1 style={{fontSize:"clamp(38px,7vw,76px)",lineHeight:1.02,margin:"18px 0"}}>JUDGING <span style={{color:"#00d8e8"}}>RUBRICS.</span></h1>
      <p style={{fontSize:18,lineHeight:1.7,color:"#b9c8ce",maxWidth:760}}>All three rounds carry a combined score of 100 marks. Judges evaluate the quality of engineering thinking, evidence and execution—not the number of tools used.</p>
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:30}}>
        {rounds.map(r=><div key={r.number} style={{border:"1px solid #33424b",padding:"18px 22px",minWidth:150,flex:1}}><small style={{color:"#9aabb3"}}>ROUND {r.number}</small><div style={{fontSize:32,fontWeight:800,margin:"6px 0"}}>{r.marks}</div><small style={{color:"#b9c8ce"}}>MARKS</small></div>)}
        <div style={{border:"1px solid #00d8e8",padding:"18px 22px",minWidth:150,flex:1}}><small style={{color:"#00d8e8"}}>GRAND TOTAL</small><div style={{fontSize:32,fontWeight:800,margin:"6px 0"}}>100</div><small style={{color:"#b9c8ce"}}>MARKS</small></div>
      </div>
    </section>
    <section style={{maxWidth:980,margin:"0 auto"}}>
      {rounds.map(r=><article key={r.number} style={{borderTop:"1px solid #33424b",padding:"34px 0"}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:20,flexWrap:"wrap",alignItems:"start"}}>
          <div><small style={{color:"#00d8e8",letterSpacing:2}}>ROUND {r.number}</small><h2 style={{fontSize:30,margin:"8px 0"}}>{r.title}</h2><p style={{color:"#9aabb3",fontSize:13}}>{r.timing}</p></div>
          <strong style={{fontSize:28}}>{r.marks} <small style={{fontSize:12,color:"#9aabb3"}}>MARKS</small></strong>
        </div>
        <p style={{color:"#c0cdd2",lineHeight:1.7,maxWidth:800}}>{r.intro}</p>
        {r.number==="02"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:14,margin:"22px 0"}}>
          <div style={{background:"#111a20",padding:18,border:"1px solid #293b43"}}><b style={{color:"#00d8e8"}}>PATH A · HARDWARE MODEL</b><p style={{color:"#b9c8ce",lineHeight:1.6}}>Working model, component integration, live demonstration, tests, observations and results.</p></div>
          <div style={{background:"#111a20",padding:18,border:"1px solid #293b43"}}><b style={{color:"#00d8e8"}}>PATH B · BUSINESS MODEL</b><p style={{color:"#b9c8ce",lineHeight:1.6}}>Problem and market, target customers, product or service, revenue model, costs, feasibility and roadmap.</p></div>
        </div>}
        <div style={{overflowX:"auto",marginTop:20}}>
          <table style={{width:"100%",borderCollapse:"collapse",textAlign:"left",minWidth:620}}>
            <thead><tr style={{color:"#00d8e8",fontSize:12,letterSpacing:1}}><th style={{padding:"12px 10px",borderBottom:"1px solid #40505a"}}>CRITERION</th><th style={{padding:"12px 10px",borderBottom:"1px solid #40505a",width:90}}>MARKS</th><th style={{padding:"12px 10px",borderBottom:"1px solid #40505a"}}>WHAT JUDGES LOOK FOR</th></tr></thead>
            <tbody>{r.criteria.map(([label,marks,detail])=><tr key={String(label)}><td style={{padding:"15px 10px",borderBottom:"1px solid #26343b",fontWeight:700}}>{label}</td><td style={{padding:"15px 10px",borderBottom:"1px solid #26343b"}}>{marks}</td><td style={{padding:"15px 10px",borderBottom:"1px solid #26343b",color:"#b9c8ce",lineHeight:1.5}}>{detail}</td></tr>)}</tbody>
            <tfoot><tr><td style={{padding:"15px 10px",fontWeight:800}}>TOTAL</td><td style={{padding:"15px 10px",fontWeight:800}}>{r.marks}</td><td/></tr></tfoot>
          </table>
        </div>
      </article>)}
    </section>
    <section style={{maxWidth:980,margin:"28px auto",padding:"26px",background:"#111a20",border:"1px solid #33424b"}}>
      <h2 style={{marginTop:0}}>How judges apply the framework</h2>
      <ul style={{color:"#c0cdd2",lineHeight:1.9,paddingLeft:22}}>
        <li>Only teams shortlisted after Round 0 proceed to Round 1 and Round 2.</li>
        <li>Round 1 requires no physical prototype; CAD, simulation, software and engineering analysis are valid submissions.</li>
        <li>Round 2 uses one common rubric for both hardware and business-model paths. Business-model teams are assessed on market, cost and commercial feasibility—not penalised for not having hardware.</li>
        <li>Judges assess engineering quality, reasoning, evidence and relevance to the selected track.</li>
        <li>Use the full mark range for each criterion and record concise evidence-based feedback.</li>
      </ul>
    </section>
    <footer style={{maxWidth:980,margin:"48px auto 0",borderTop:"1px solid #29343d",paddingTop:20,color:"#899ba4",fontSize:12,letterSpacing:1}}>MECHNOVA 2027 · ASME VIT CHENNAI STUDENT SECTION</footer>
  </main>;
}

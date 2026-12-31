"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LockKeyhole, RefreshCw, Save, Search, Trophy, Users, CheckCircle2, LogOut, Eye, EyeOff, ClipboardCheck } from "lucide-react";

type Team = { team_id:string; team_name:string; college:string; track:string; registered_members:number; declared_team_size:number };
type Criterion = { key:string; label:string; max:number };
type Score = { team_id:string; round_no:number; criteria:Record<string,number>; total:number; feedback:string|null; judge_name:string|null };
type Rubrics = Record<string,Criterion[]>;
type ReviewStatus = "Pending" | "Shortlisted" | "Rejected" | "Needs Review";
type TeamStatus = { team_id:string; is_finalist:boolean; shortlist_status:ReviewStatus; shortlist_note:string|null; is_public:boolean };

export default function JudgingDashboard() {
  const [accessKey,setAccessKey]=useState("");
  const [role,setRole]=useState<"admin"|"judge"|null>(null);
  const [authenticated,setAuthenticated]=useState(false);
  const [teams,setTeams]=useState<Team[]>([]);
  const [scores,setScores]=useState<Score[]>([]);
  const [statuses,setStatuses]=useState<Record<string,TeamStatus>>({});
  const [rubrics,setRubrics]=useState<Rubrics>({});
  const [selected,setSelected]=useState("");
  const [round,setRound]=useState(0);
  const [marks,setMarks]=useState<Record<string,string>>({});
  const [feedback,setFeedback]=useState("");
  const [judgeName,setJudgeName]=useState("");
  const [reviewNote,setReviewNote]=useState("");
  const [query,setQuery]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");

  const load=useCallback(async ()=>{
    setBusy(true);setError("");
    try{
      const response=await fetch("/api/judging",{cache:"no-store"});
      const data=await response.json();
      if(!response.ok){if(response.status!==401)throw new Error(data.error||"Unable to load judging data.");setAuthenticated(false);return;}
      setTeams(data.teams||[]);setScores(data.scores||[]);setRubrics(data.rubrics||{});
      const next:Record<string,TeamStatus>={};
      ((data.statuses||[]) as TeamStatus[]).forEach(s=>{next[s.team_id]=s;});
      setStatuses(next);setAuthenticated(true);const nextRole=data.role||"admin";setRole(nextRole);if(nextRole==="judge")setRound(r=>r===0?1:r);setSelected(current=>current||data.teams?.[0]?.team_id||"");
      setMessage("Judging data loaded.");
    }catch(e){setAuthenticated(false);setError(e instanceof Error?e.message:"Unable to connect.");}
    finally{setBusy(false);}
  },[]);

  useEffect(()=>{void load();},[load]);
  const currentTeam=teams.find(t=>t.team_id===selected);
  const currentStatus=statuses[selected];
  const currentScore=scores.find(s=>s.team_id===selected&&s.round_no===round);
  const criteria=useMemo(()=>rubrics[String(round)]||[],[rubrics,round]);
  const filtered=useMemo(()=>teams.filter(t=>(t.team_name+" "+t.college+" "+t.track).toLowerCase().includes(query.toLowerCase())),[teams,query]);
  const shortlisted=teams.filter(t=>statuses[t.team_id]?.shortlist_status==="Shortlisted").length;
  const published=teams.filter(t=>statuses[t.team_id]?.is_public).length;

  useEffect(()=>{
    const next:Record<string,string>={};
    criteria.forEach(c=>next[c.key]=String(currentScore?.criteria?.[c.key]??""));
    setMarks(next);setFeedback(currentScore?.feedback||"");
  },[selected,round,scores,rubrics,criteria,currentScore?.criteria,currentScore?.feedback]);
  useEffect(()=>{setReviewNote(currentStatus?.shortlist_note||"");},[selected,currentStatus?.shortlist_note]);

  async function post(payload:Record<string,unknown>,success:string){
    setBusy(true);setError("");setMessage("");
    try{
      const response=await fetch("/api/judging",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not save changes.");
      setMessage(success);await load();
    }catch(e){setError(e instanceof Error?e.message:"Could not save changes.");}
    finally{setBusy(false);}
  }
  async function saveScore(){
    if(!currentTeam)return;
    const criteriaValues:Record<string,number>={};
    for(const c of criteria){const v=marks[c.key];if(v===""||!Number.isFinite(Number(v))) {setError("Enter a mark for every criterion.");return;}criteriaValues[c.key]=Number(v);}
    await post({action:"score",teamId:selected,round,criteria:criteriaValues,feedback,judgeName},"Round "+round+" marks saved.");
  }
  async function signIn(){setBusy(true);setError("");try{const response=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({accessKey})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to sign in.");setRole(data.role);setAccessKey("");await load();}catch(e){setError(e instanceof Error?e.message:"Unable to sign in.");}finally{setBusy(false);}}
  async function logout(){try{await fetch("/api/auth/logout",{method:"POST"});}finally{setAuthenticated(false);setRole(null);setTeams([]);setScores([]);setStatuses({});setMessage("");setError("");}}

  if(!authenticated)return <main className="mn-judge-shell"><section className="mn-judge-login"><div className="mn-judge-brand">MN<span>/</span>27 <small>MECHNOVA JUDGING DESK</small></div><LockKeyhole size={30}/><h1>JUDGING<br/><em>ACCESS.</em></h1><p>Sign in with your administrator or judge access key. Permissions depend on your assigned role.</p><form onSubmit={e=>{e.preventDefault();void signIn();}}><label>ADMIN OR JUDGE ACCESS KEY</label><input type="password" value={accessKey} onChange={e=>setAccessKey(e.target.value)} required autoComplete="current-password"/><button disabled={busy||!accessKey}>{busy?"VERIFYING...":"OPEN JUDGING DESK"}</button></form>{error&&<p className="mn-judge-error">{error}</p>}</section></main>;

  const totals=teams.map(team=>({team,r0:scores.find(s=>s.team_id===team.team_id&&s.round_no===0)?.total??null,r1:scores.find(s=>s.team_id===team.team_id&&s.round_no===1)?.total??null,r2:scores.find(s=>s.team_id===team.team_id&&s.round_no===2)?.total??null}));
  return <main className="mn-judge-shell">
    <header className="mn-judge-header"><Link href="/" className="mn-judge-brand">MN<span>/</span>27 <small>JUDGING & RESULTS</small></Link><div>{role==="admin"&&<a href="/attendance">ATTENDANCE</a>}<a href="/leaderboard" target="_blank" rel="noreferrer">PUBLIC LEADERBOARD ↗</a><a href="/rubrics" target="_blank" rel="noreferrer">JUDGING RUBRICS ↗</a><span className="mn-judge-role">{role==="admin"?"ADMINISTRATOR":"JUDGE"} ACCESS</span><button onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> REFRESH</button><button onClick={logout}><LogOut size={15}/> LOG OUT</button></div></header>
    <section className="mn-judge-title"><div><span>ASME VIT CHENNAI · PRIVATE CONSOLE</span><h1>SCORING <em>CONTROL.</em></h1><p>Review Round 0 PPTs manually, score the technical rounds and publish approved results.</p></div><div className="mn-judge-kpis"><div><b>{teams.length}</b><span>REGISTERED TEAMS</span></div><div><b>{shortlisted}</b><span>SHORTLISTED</span></div><div><b>{published}</b><span>PUBLISHED</span></div></div></section>
    {message&&<p className="mn-judge-success"><CheckCircle2 size={16}/>{message}</p>}{error&&<p className="mn-judge-error">{error}</p>}
    <section className="mn-judge-workspace">
      <aside className="mn-judge-team-list"><div className="mn-judge-subhead"><Users size={17}/> TEAMS <span>{filtered.length}</span></div><label className="mn-judge-search"><Search size={15}/><input placeholder="Search team, college, track" value={query} onChange={e=>setQuery(e.target.value)}/></label>{filtered.map(team=><button key={team.team_id} className={selected===team.team_id?"active":""} onClick={()=>setSelected(team.team_id)}><b>{team.team_name}</b><small>{team.college}</small><span>{team.track}</span><i>{statuses[team.team_id]?.shortlist_status||"Pending"}</i>{statuses[team.team_id]?.is_public&&<i>PUBLIC</i>}</button>)}</aside>
      <section className="mn-judge-score-panel">
        <div className="mn-judge-subhead"><ClipboardCheck size={16}/> ROUND 0 · PPT EVALUATION <span>20 MARKS</span></div>
        {currentTeam?<><div className="mn-judge-selected"><div><small>SELECTED TEAM</small><h2>{currentTeam.team_name}</h2><p>{currentTeam.college} · {currentTeam.track}</p></div><span>{currentTeam.registered_members} MEMBERS</span></div>
          <label className="mn-judge-field">PPT REVIEW STATUS<select disabled={role!=="admin"} value={currentStatus?.shortlist_status||"Pending"} onChange={e=>void post({action:"shortlist",teamId:selected,status:e.target.value,note:reviewNote},"Round 0 status updated.")}><option>Pending</option><option>Shortlisted</option><option>Rejected</option><option>Needs Review</option></select></label>
          <label className="mn-judge-field">PRIVATE REVIEW NOTE<textarea disabled={role!=="admin"} value={reviewNote} onChange={e=>setReviewNote(e.target.value)} rows={3} placeholder="Internal notes for the organising team"/></label>
          <button className="mn-judge-save" disabled={busy||role!=="admin"} onClick={()=>void post({action:"shortlist",teamId:selected,status:currentStatus?.shortlist_status||"Pending",note:reviewNote},"Round 0 review saved.")}><Save size={17}/> SAVE ROUND 0 REVIEW</button>
          <p className="mn-judge-note">Evaluate the submitted PPT out of 20, then record whether the team is shortlisted to proceed. PPT submissions remain on Unstop.</p>
        </>:<p className="mn-judge-empty">No registered teams are in the database yet. Import the Unstop registration export after downloading it.</p>}
        <div className="mn-judge-divider"/>
        <div className="mn-judge-subhead">TECHNICAL ROUND SCORING <span>MAXIMUM 100 MARKS</span></div>
        <div className="mn-judge-round-tabs">{[0,1,2].filter(r=>r!==0||role==="admin").map(r=><button key={r} className={round===r?"active":""} onClick={()=>setRound(r)}>ROUND {r}<small>{r===0?20:r===1?30:50} MARKS</small></button>)}</div>
        {currentTeam?<><div className="mn-judge-criteria">{criteria.map(c=><label key={c.key}><span>{c.label}<small>MAX {c.max} MARKS</small></span><input type="number" min="0" max={c.max} step="0.5" value={marks[c.key]??""} onChange={e=>setMarks(old=>({...old,[c.key]:e.target.value}))} placeholder="0"/><b>/ {c.max}</b></label>)}</div>
          <label className="mn-judge-field">JUDGE / EVALUATOR NAME<input value={judgeName} onChange={e=>setJudgeName(e.target.value)} placeholder="Enter evaluator name"/></label>
          <label className="mn-judge-field">FEEDBACK / NOTES<textarea value={feedback} onChange={e=>setFeedback(e.target.value)} rows={3} placeholder="Optional feedback for the team or organisers"/></label>
          <button className="mn-judge-save" onClick={()=>void saveScore()} disabled={busy||criteria.some(c=>marks[c.key]===""||!Number.isFinite(Number(marks[c.key]))||Number(marks[c.key])<0||Number(marks[c.key])>c.max)}><Save size={17}/>{busy?"SAVING...":"SAVE ROUND "+round+" MARKS"}</button>
        </>:null}
      </section>
    </section>
    <section className="mn-judge-table-section"><div className="mn-judge-subhead"><Trophy size={17}/> SCORE & PUBLICATION OVERVIEW <span>ADMIN ONLY</span></div><div className="mn-judge-table-scroll"><table><thead><tr><th>TEAM</th><th>ROUND 0 /20</th><th>ROUND 1 /30</th><th>ROUND 2 /50</th><th>TOTAL /100</th><th>PUBLIC</th></tr></thead><tbody>{totals.map(row=><tr key={row.team.team_id}><td>{row.team.team_name}<small>{row.team.college}</small></td><td>{row.r0===null?"—":Number(row.r0).toFixed(1)}</td><td>{row.r1===null?"—":Number(row.r1).toFixed(1)}</td><td>{row.r2===null?"—":Number(row.r2).toFixed(1)}</td><td>{row.r0===null&&row.r1===null&&row.r2===null?"—":((Number(row.r0)||0)+(Number(row.r1)||0)+(Number(row.r2)||0)).toFixed(1)}</td><td><button className={statuses[row.team.team_id]?.is_public?"mn-finalist-on":"mn-finalist-off"} disabled={busy||role!=="admin"} onClick={()=>void post({action:"publish",teamId:row.team.team_id,isPublic:!statuses[row.team.team_id]?.is_public},row.team.team_name+(!statuses[row.team.team_id]?.is_public?" published.":" hidden from public leaderboard."))}>{statuses[row.team.team_id]?.is_public?<><Eye size={12}/> LIVE</>:<><EyeOff size={12}/> HIDDEN</>}</button></td></tr>)}</tbody></table></div></section>
  </main>;
}

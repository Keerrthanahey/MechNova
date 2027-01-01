"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LockKeyhole, RefreshCw, Save, Search, Trophy, Users, CheckCircle2, LogOut, Eye, EyeOff, ClipboardCheck, Plus, Pencil, Trash2 } from "lucide-react";

type Team = { team_id:string; team_name:string; college:string; track:string; registered_members:number; declared_team_size:number };
type Criterion = { key:string; label:string; max:number };
type Score = { team_id:string; round_no:number; criteria:Record<string,number>; total:number; feedback:string|null; judge_name:string|null; updated_at?:string };
type Rubrics = Record<string,Criterion[]>;
type ReviewStatus = "Pending" | "Shortlisted" | "Rejected" | "Needs Review";
type TeamStatus = { team_id:string; is_finalist:boolean; shortlist_status:ReviewStatus; shortlist_note:string|null; is_public:boolean };

export default function JudgingDashboard() {
  const [accessKey,setAccessKey]=useState("");
  const [judgeEmail,setJudgeEmail]=useState("");
  const [loginTrack,setLoginTrack]=useState("track-01");
  const [role,setRole]=useState<"admin"|"judge"|null>(null);
  const [assignedTrack,setAssignedTrack]=useState<string|null>(null);
  const [selectedTrack,setSelectedTrack]=useState("Pending track selection");
  const [authenticated,setAuthenticated]=useState(false);
  const [teams,setTeams]=useState<Team[]>([]);
  const [scores,setScores]=useState<Score[]>([]);
  const [statuses,setStatuses]=useState<Record<string,TeamStatus>>({});
  const [rubrics,setRubrics]=useState<Rubrics>({});
  const [selected,setSelected]=useState("");
  const [round,setRound]=useState(1);
  const [marks,setMarks]=useState<Record<string,string>>({});
  const [feedback,setFeedback]=useState("");
  const [reviewNote,setReviewNote]=useState("");
  const [query,setQuery]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [teamEditor,setTeamEditor]=useState(false);
  const [editingTeam,setEditingTeam]=useState(false);
  const [teamForm,setTeamForm]=useState({teamName:"",college:"",track:"",leaderName:"",email:"",phone:"",year:"",teamSize:"1",members:""});

  const load=useCallback(async ()=>{
    setBusy(true);setError("");
    try{
      const response=await fetch("/api/judging",{cache:"no-store"});
      const data=await response.json();
      if(!response.ok){if(response.status!==401)throw new Error(data.error||"Unable to load judging data.");setAuthenticated(false);return;}
      setTeams(data.teams||[]);setScores(data.scores||[]);setRubrics(data.rubrics||{});setAssignedTrack(data.assignedTrack||null);
      const next:Record<string,TeamStatus>={};
      ((data.statuses||[]) as TeamStatus[]).forEach(s=>{next[s.team_id]=s;});
      setStatuses(next);setAuthenticated(true);const nextRole=data.role||"admin";setRole(nextRole);setRound(1);setSelected(current=>nextRole==="judge"?(data.teams?.[0]?.team_id||""):(data.teams?.some((t:Team)=>t.team_id===current)?current:(data.teams?.[0]?.team_id||"")));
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
  useEffect(()=>{setSelectedTrack(currentTeam?.track||"Pending track selection");},[selected,currentTeam?.track]);

  async function post(payload:Record<string,unknown>,success:string):Promise<boolean>{
    setBusy(true);setError("");setMessage("");
    try{
      const response=await fetch("/api/judging",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not save changes.");
      setMessage(success);await load();return true;
    }catch(e){setError(e instanceof Error?e.message:"Could not save changes.");return false;}
    finally{setBusy(false);}
  }
  function openTeamEditor(team?:Team){setEditingTeam(Boolean(team));setTeamForm({teamName:team?.team_name||"",college:team?.college||"",track:team?.track||assignedTrack||"",leaderName:"",email:"",phone:"",year:"",teamSize:String(team?.declared_team_size||1),members:""});setTeamEditor(true);}
  async function saveTeam(){const ok=await post({action:editingTeam?"updateTeam":"addTeam",teamId:editingTeam?selected:undefined,...teamForm},"Team details saved.");if(ok)setTeamEditor(false);}
  async function deleteTeam(){if(!currentTeam||!window.confirm("Delete "+currentTeam.team_name+" and its registration records and judging history? This cannot be undone."))return;await post({action:"deleteTeam",teamId:selected},"Team and its judging history deleted.");setSelected("");}
  async function cleanDuplicates(){if(!currentTeam||!window.confirm("Remove exact duplicate participant registrations for this team? Unique members and judging scores will be retained."))return;await post({action:"cleanDuplicates",teamId:selected},"Duplicate participant records removed.");}
  async function saveScore(){
    if(!currentTeam)return;
    if(round<1){setError("Round 0 is organiser-managed and imported from Excel.");return;}
    if(currentStatus?.shortlist_status!=="Shortlisted"){setError("Only shortlisted teams can be scored.");return;}
    if(feedback.trim().length<5){setError("Add judge remarks (at least 5 characters) before saving this round.");return;}
    const criteriaValues:Record<string,number>={};
    for(const c of criteria){const v=marks[c.key];if(v===""||!Number.isFinite(Number(v))) {setError("Enter a mark for every criterion.");return;}criteriaValues[c.key]=Number(v);}
    await post({action:"score",teamId:selected,round,criteria:criteriaValues,feedback},"Round "+round+" marks saved.");
  }
  async function signIn(){setBusy(true);setError("");try{const response=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({accessKey,trackId:loginTrack,email:judgeEmail})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to sign in.");setRole(data.role);setAccessKey("");setJudgeEmail("");await load();}catch(e){setError(e instanceof Error?e.message:"Unable to sign in.");}finally{setBusy(false);}}
  async function publishTrack(){
    if(!window.confirm("Publish the completed results for your entire track to the public leaderboard? Only shortlisted teams with all three rounds saved will be published."))return;
    await post({action:"publishTrack"},"Track results published to the public leaderboard.");
  }
  async function logout(){try{await fetch("/api/auth/logout",{method:"POST"});}finally{setAuthenticated(false);setRole(null);setAssignedTrack(null);setTeams([]);setScores([]);setStatuses({});setMessage("");setError("");}}

  if(!authenticated)return <main className="mn-judge-shell"><section className="mn-judge-login"><div className="mn-judge-brand">MN<span>/</span>27 <small>MECHNOVA JUDGING DESK</small></div><LockKeyhole size={30}/><h1>JUDGING<br/><em>ACCESS.</em></h1><p>Choose your assigned track and enter its private judge access key. Different judges can sign in at the same time from their own devices.</p><form onSubmit={e=>{e.preventDefault();void signIn();}}><label>YOUR JUDGING TRACK</label><select value={loginTrack} onChange={e=>setLoginTrack(e.target.value)}><option value="track-01">Machine Design &amp; Mechanism</option><option value="track-02">Thermal &amp; Energy Systems</option><option value="track-03">Sustainable Energy and Materials</option><option value="track-04">Robotics &amp; Automation</option><option value="track-05">Automobile Innovation</option></select><label>APPROVED VIT STUDENT EMAIL</label><input type="email" value={judgeEmail} onChange={e=>setJudgeEmail(e.target.value)} required placeholder="name@vitstudent.ac.in" autoComplete="email"/><label>JUDGE ACCESS KEY</label><input type="password" value={accessKey} onChange={e=>setAccessKey(e.target.value)} required autoComplete="current-password"/><button disabled={busy||!accessKey||!judgeEmail.trim()}>{busy?"VERIFYING...":"OPEN JUDGING DESK"}</button></form>{error&&<p className="mn-judge-error">{error}</p>}</section></main>;

  const average=(teamId:string,roundNo:number)=>{const rows=scores.filter(s=>s.team_id===teamId&&s.round_no===roundNo);return rows.length?rows.reduce((sum,s)=>sum+Number(s.total),0)/rows.length:null;};
  const totals=teams.map(team=>({team,r0:average(team.team_id,0),r1:average(team.team_id,1),r2:average(team.team_id,2)}));
  return <main className="mn-judge-shell">
    <header className="mn-judge-header"><Link href="/" className="mn-judge-brand">MN<span>/</span>27 <small>JUDGING & RESULTS</small></Link><div>{role==="admin"&&<a href="/attendance">ATTENDANCE</a>}<a href="/leaderboard" target="_blank" rel="noreferrer">PUBLIC LEADERBOARD ↗</a><a href="/rubrics" target="_blank" rel="noreferrer">JUDGING RUBRICS ↗</a><span className="mn-judge-role">{role==="admin"?"ADMINISTRATOR":"JUDGE · "+(assignedTrack||"TRACK")}</span>{role==="judge"&&<button className="mn-judge-save" onClick={()=>void publishTrack()} disabled={busy}>PUBLISH TRACK RESULTS</button>}<button onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> REFRESH</button><button onClick={logout}><LogOut size={15}/> LOG OUT</button></div></header>
    <section className="mn-judge-title"><div><span>ASME VIT CHENNAI · PRIVATE CONSOLE</span><h1>SCORING <em>CONTROL.</em></h1><p>{role==="judge"?(assignedTrack?`Your assigned track: ${assignedTrack}. Evaluate every shortlisted team in this track for Rounds 1 and 2.`:"Your track assignment is not configured. Contact the administrator."):"Round 0 shortlist is managed by organisers. Review all tracks and manage technical scoring and publication."}</p></div><div className="mn-judge-kpis"><div><b>{teams.length}</b><span>REGISTERED TEAMS</span></div><div><b>{shortlisted}</b><span>SHORTLISTED</span></div><div><b>{published}</b><span>PUBLISHED</span></div></div></section>
    {message&&<p className="mn-judge-success"><CheckCircle2 size={16}/>{message}</p>}{error&&<p className="mn-judge-error">{error}</p>}
    <section className="mn-judge-workspace">
      <aside className="mn-judge-team-list"><div className="mn-judge-subhead"><Users size={17}/> TEAMS <span>{filtered.length}</span></div>{role==="admin"&&<div className="mn-judge-team-actions"><button type="button" onClick={()=>openTeamEditor()}><Plus size={15}/> ADD TEAM</button></div>}<label className="mn-judge-search"><Search size={15}/><input placeholder="Search team, college, track" value={query} onChange={e=>setQuery(e.target.value)}/></label>{filtered.map(team=><button key={team.team_id} className={selected===team.team_id?"active":""} onClick={()=>setSelected(team.team_id)}><b>{team.team_name}</b><small>{team.college}</small><span>{team.track}</span><i>{statuses[team.team_id]?.shortlist_status||"Pending"}</i><span className="mn-judge-round-progress">{[1,2].map(r=><small key={r} className={scores.some(s=>s.team_id===team.team_id&&s.round_no===r)?"done":""}>R{r} {scores.some(s=>s.team_id===team.team_id&&s.round_no===r)?"SAVED":"PENDING"}</small>)}</span>{statuses[team.team_id]?.is_public&&<i>PUBLIC</i>}</button>)}</aside>
      <section className="mn-judge-score-panel">
        {currentTeam&&<div className="mn-judge-selected"><div><small>SELECTED TEAM</small><h2>{currentTeam.team_name}</h2><p>{currentTeam.college} · {currentTeam.track}</p></div><span>{currentTeam.registered_members} MEMBERS</span></div>}{currentTeam&&role==="admin"&&<div className="mn-judge-team-actions"><button type="button" onClick={()=>openTeamEditor(currentTeam)}><Pencil size={14}/> EDIT TEAM</button><button type="button" onClick={()=>void cleanDuplicates()}><Users size={14}/> CLEAN DUPLICATES</button><button type="button" className="danger" onClick={()=>void deleteTeam()}><Trash2 size={14}/> DELETE TEAM</button></div>}{teamEditor&&<div className="mn-judge-team-editor"><div className="mn-judge-subhead">{editingTeam?"EDIT TEAM DETAILS":"ADD NEW TEAM"} <span>{role==="admin"?"ALL TRACKS":"YOUR ASSIGNED TRACK"}</span></div><div className="mn-judge-team-form"><label>TEAM NAME<input value={teamForm.teamName} onChange={e=>setTeamForm(v=>({...v,teamName:e.target.value}))}/></label><label>COLLEGE<input value={teamForm.college} onChange={e=>setTeamForm(v=>({...v,college:e.target.value}))}/></label><label>TRACK<select value={teamForm.track} disabled={role==="judge"} onChange={e=>setTeamForm(v=>({...v,track:e.target.value}))}><option value="">Select track</option><option>Machine Design &amp; Mechanism</option><option>Thermal &amp; Energy Systems</option><option>Sustainable Energy and Materials</option><option>Robotics &amp; Automation</option><option>Automobile Innovation</option></select></label><label>TEAM LEADER NAME<input value={teamForm.leaderName} disabled={editingTeam} onChange={e=>setTeamForm(v=>({...v,leaderName:e.target.value}))}/></label><label>LEADER EMAIL<input type="email" value={teamForm.email} disabled={editingTeam} onChange={e=>setTeamForm(v=>({...v,email:e.target.value}))}/></label><label>LEADER PHONE<input value={teamForm.phone} disabled={editingTeam} onChange={e=>setTeamForm(v=>({...v,phone:e.target.value}))}/></label><label>YEAR OF STUDY<input value={teamForm.year} disabled={editingTeam} placeholder="e.g. Graduating 2028" onChange={e=>setTeamForm(v=>({...v,year:e.target.value}))}/></label><label>TEAM SIZE<input type="number" min="1" max="10" value={teamForm.teamSize} onChange={e=>setTeamForm(v=>({...v,teamSize:e.target.value}))}/></label><label className="wide">MEMBER DETAILS / NOTES<textarea value={teamForm.members} onChange={e=>setTeamForm(v=>({...v,members:e.target.value}))} placeholder="Member names or details, one per line"/></label></div><div className="mn-judge-editor-actions"><button className="mn-judge-save" disabled={busy||!teamForm.teamName.trim()||!teamForm.college.trim()||!teamForm.track||(!editingTeam&&(!teamForm.leaderName.trim()||!teamForm.email.trim()||!teamForm.phone.trim()||!teamForm.year.trim()))} onClick={()=>void saveTeam()}><Save size={16}/> SAVE TEAM</button><button type="button" onClick={()=>setTeamEditor(false)}>CANCEL</button></div><p className="mn-judge-note">{editingTeam?"Editing updates team name, college and track. Existing participant records and scores are retained.":"Duplicate team name + college combinations are blocked. Select an existing team to edit it."}</p></div>}
        
        {role==="admin"&&<><div className="mn-judge-subhead"><ClipboardCheck size={16}/> ROUND 0 · PPT EVALUATION <span>ORGANISER WORKFLOW</span></div>
        <div className="mn-judge-stage-notice"><b>Round 0 evaluation has not started.</b><p>Registrations and PPT submissions are currently in progress. Round 0 marks will be imported from the organiser Excel sheet on 7 January. No team is shortlisted or rejected at this stage.</p><small>Track assignments can be managed above. Shortlisting will be enabled after the Excel marks are imported.</small></div>{scores.some(s=>s.team_id===selected&&s.round_no===0)?<><div className="mn-judge-score-total"><span>IMPORTED ROUND 0 SCORE</span><strong>{Number(scores.find(s=>s.team_id===selected&&s.round_no===0)?.total||0).toFixed(1)} <small>/ 20</small></strong></div><label className="mn-judge-field">PPT REVIEW STATUS<select value={currentStatus?.shortlist_status||"Pending"} onChange={e=>void post({action:"shortlist",teamId:selected,status:e.target.value,note:reviewNote},"Round 0 shortlist status updated.")}><option>Pending</option><option>Shortlisted</option><option>Rejected</option><option>Needs Review</option></select></label><label className="mn-judge-field">PRIVATE ORGANISER NOTE<textarea value={reviewNote} onChange={e=>setReviewNote(e.target.value)} rows={3} placeholder="Optional internal review note"/></label><button className="mn-judge-save" disabled={busy} onClick={()=>void post({action:"shortlist",teamId:selected,status:currentStatus?.shortlist_status||"Pending",note:reviewNote},"Round 0 review note saved.")}><Save size={17}/> SAVE ORGANISER REVIEW</button></>:null}</>}
        <div className="mn-judge-divider"/>
        <div className="mn-judge-subhead">ROUND-WISE SCORING <span>ROUND 1: 30 · ROUND 2: 50</span></div>
        <div className="mn-judge-round-tabs">{[1,2].map(r=><button key={r} className={round===r?"active":""} onClick={()=>setRound(r)}>ROUND {r}<small>{r===1?30:50} MARKS</small></button>)}</div>
        {currentTeam?(currentStatus?.shortlist_status!=="Shortlisted"?<div className="mn-judge-stage-notice"><b>Scoring is locked for this team.</b><p>This team is currently marked as {currentStatus?.shortlist_status||"Pending"}. Round 1 and Round 2 scoring will become available only after the organisers complete Round 0 evaluation and shortlist the team.</p></div>:<><div className="mn-judge-criteria">{criteria.map(c=><label key={c.key}><span>{c.label}<small>MAX {c.max} MARKS</small></span><input type="number" min="0" max={c.max} step="0.5" value={marks[c.key]??""} onChange={e=>setMarks(old=>({...old,[c.key]:e.target.value}))} placeholder="0"/><b>/ {c.max}</b></label>)}</div>
          <div className="mn-judge-score-total"><span>ROUND {round} TOTAL</span><strong>{criteria.reduce((sum,c)=>sum+(Number(marks[c.key])||0),0).toFixed(1)} <small>/ {round===0?20:round===1?30:50}</small></strong></div>
          <label className="mn-judge-field">JUDGE REMARKS <span className="mn-judge-required">REQUIRED</span><textarea value={feedback} onChange={e=>setFeedback(e.target.value)} rows={5} maxLength={2000} placeholder="Explain the score, highlight strengths, weaknesses, technical observations and suggestions for improvement."/><small>{feedback.trim().length}/2000 characters · Minimum 5 characters</small></label>
          {currentScore&&<p className="mn-judge-note">Saved score: {Number(currentScore.total).toFixed(1)} / {round===1?30:50} · {currentScore.judge_name||"Judge"}{currentScore.updated_at?` · Updated ${new Date(currentScore.updated_at).toLocaleString()}`:""}. You can change the marks or remarks and save again; your previous score for this round will be replaced.</p>}
          <button className="mn-judge-save" onClick={()=>void saveScore()} disabled={busy||feedback.trim().length<5||criteria.some(c=>marks[c.key]===""||!Number.isFinite(Number(marks[c.key]))||Number(marks[c.key])<0||Number(marks[c.key])>c.max)}><Save size={17}/>{busy?"SAVING...":"SAVE ROUND "+round+" MARKS & REMARKS"}</button>
        </>):null}
      </section>
    </section>
    <section className="mn-judge-table-section" style={{display:role==="admin"?"block":"none"}}><div className="mn-judge-subhead"><Trophy size={17}/> SCORE & PUBLICATION OVERVIEW <span>ADMIN ONLY · JUDGE SCORES ARE AVERAGED</span></div><div className="mn-judge-table-scroll"><table><thead><tr><th>TEAM</th><th>ROUND 0 /20</th><th>ROUND 1 /30</th><th>ROUND 2 /50</th><th>TOTAL /100</th><th>FINALIST</th><th>PUBLIC</th></tr></thead><tbody>{totals.map(row=><tr key={row.team.team_id}><td>{row.team.team_name}<small>{row.team.college}</small></td><td>{row.r0===null?"—":Number(row.r0).toFixed(1)}</td><td>{row.r1===null?"—":Number(row.r1).toFixed(1)}</td><td>{row.r2===null?"—":Number(row.r2).toFixed(1)}</td><td>{row.r0===null||row.r1===null||row.r2===null?<span className="mn-judge-incomplete">IN PROGRESS</span>:(Number(row.r0)+Number(row.r1)+Number(row.r2)).toFixed(1)}</td><td><button className={statuses[row.team.team_id]?.is_finalist?"mn-finalist-on":"mn-finalist-off"} disabled={busy} onClick={()=>void post({action:"finalist",teamId:row.team.team_id,isFinalist:!statuses[row.team.team_id]?.is_finalist},"Finalist status updated.")}>{statuses[row.team.team_id]?.is_finalist?"★ FINALIST":"SET FINALIST"}</button></td><td><button className={statuses[row.team.team_id]?.is_public?"mn-finalist-on":"mn-finalist-off"} disabled={busy||role!=="admin"} onClick={()=>void post({action:"publish",teamId:row.team.team_id,isPublic:!statuses[row.team.team_id]?.is_public},row.team.team_name+(!statuses[row.team.team_id]?.is_public?" published.":" hidden from public leaderboard."))}>{statuses[row.team.team_id]?.is_public?<><Eye size={12}/> LIVE</>:<><EyeOff size={12}/> HIDDEN</>}</button></td></tr>)}</tbody></table></div></section>
  </main>;
}

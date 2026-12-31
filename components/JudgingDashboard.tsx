"use client";

import Link from "next/link";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LockKeyhole, RefreshCw, Save, Search, Trophy, Users, CheckCircle2, LogOut } from "lucide-react";

type Team = { team_id:string; team_name:string; college:string; track:string; registered_members:number; declared_team_size:number };
type Criterion = { key:string; label:string; max:number };
type Score = { team_id:string; round_no:number; criteria:Record<string,number>; total:number; feedback:string|null; judge_name:string|null };
type Rubrics = Record<string,Criterion[]>;
type TeamStatus = { team_id: string; is_finalist: boolean };

export default function JudgingDashboard() {
  const [token,setToken]=useState("");
  const [authenticated,setAuthenticated]=useState(false);
  const [teams,setTeams]=useState<Team[]>([]);
  const [scores,setScores]=useState<Score[]>([]);
  const [statuses,setStatuses]=useState<Record<string,boolean>>({});
  const [rubrics,setRubrics]=useState<Rubrics>({});
  const [selected,setSelected]=useState("");
  const [round,setRound]=useState(0);
  const [marks,setMarks]=useState<Record<string,string>>({});
  const [feedback,setFeedback]=useState("");
  const [judgeName,setJudgeName]=useState("");
  const [query,setQuery]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");

  const load=useCallback(async (authToken:string)=>{
    setBusy(true);setError("");
    try{
      const response=await fetch("/api/judging",{headers:{Authorization:"Bearer "+authToken},cache:"no-store"});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Unable to load judging data.");
      setTeams(data.teams||[]);setScores(data.scores||[]);setRubrics(data.rubrics||{});
      const next:Record<string,boolean>={};((data.statuses||[]) as TeamStatus[]).forEach((s)=>{next[s.team_id]=s.is_finalist;});setStatuses(next);
      setAuthenticated(true);
      setSelected(current=>current || data.teams?.[0]?.team_id || "");
      setMessage("Judging data loaded.");
    }catch(e){setAuthenticated(false);setError(e instanceof Error?e.message:"Unable to connect.");}
    finally{setBusy(false);}
  },[]);

  useEffect(()=>{if(typeof window!=="undefined"){const saved=sessionStorage.getItem("mn_judge_token");if(saved){setToken(saved);void load(saved);}}},[load]);

  const currentTeam=teams.find(t=>t.team_id===selected);
  const currentScore=scores.find(s=>s.team_id===selected&&s.round_no===round);
  const criteria=useMemo(()=>rubrics[String(round)]||[],[rubrics,round]);
  const filtered=useMemo(()=>teams.filter(t=>(t.team_name+" "+t.college+" "+t.track).toLowerCase().includes(query.toLowerCase())),[teams,query]);

  useEffect(()=>{
    const next:Record<string,string>={};
    criteria.forEach(c=>next[c.key]=String(currentScore?.criteria?.[c.key]??""));
    setMarks(next);setFeedback(currentScore?.feedback||"");
  },[selected,round,scores,rubrics,criteria,currentScore?.criteria,currentScore?.feedback]);

  async function saveScore(){
    if(!currentTeam)return;
    setBusy(true);setError("");setMessage("");
    try{
      const criteriaValues:Record<string,number>={};
      for(const c of criteria){const v=marks[c.key];if(v===""||!Number.isFinite(Number(v)))throw new Error("Enter a mark for every criterion.");criteriaValues[c.key]=Number(v);}
      const response=await fetch("/api/judging",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({action:"score",teamId:selected,round,criteria:criteriaValues,feedback,judgeName})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not save marks.");
      setMessage("Round "+round+" marks saved · "+data.total+"/"+(round===0?20:round===1?30:50));
      await load(token);
    }catch(e){setError(e instanceof Error?e.message:"Could not save marks.");}
    finally{setBusy(false);}
  }

  async function toggleFinalist(team:Team){
    setBusy(true);setError("");setMessage("");
    try{
      const isFinalist=!statuses[team.team_id];
      const response=await fetch("/api/judging",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({action:"finalist",teamId:team.team_id,isFinalist})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not update finalist.");
      setStatuses(old=>({...old,[team.team_id]:isFinalist}));setMessage(team.team_name+(isFinalist?" added to":" removed from")+" finalists.");
    }catch(e){setError(e instanceof Error?e.message:"Could not update finalist.");}
    finally{setBusy(false);}
  }

  function logout(){sessionStorage.removeItem("mn_judge_token");setToken("");setAuthenticated(false);setTeams([]);setScores([]);}

  if(!authenticated)return <main className="mn-judge-shell"><section className="mn-judge-login"><div className="mn-judge-brand">MN<span>/</span>27 <small>MECHNOVA JUDGING DESK</small></div><LockKeyhole size={30}/><h1>ORGANISER<br/><em>ACCESS.</em></h1><p>Enter the private judging access token to manage round scores and finalists.</p><form onSubmit={e=>{e.preventDefault();sessionStorage.setItem("mn_judge_token",token);void load(token);}}><label>ADMIN ACCESS TOKEN</label><input type="password" value={token} onChange={e=>setToken(e.target.value)} required autoComplete="current-password"/><button disabled={busy||!token}>{busy?"VERIFYING...":"OPEN JUDGING DESK"}</button></form>{error&&<p className="mn-judge-error">{error}</p>}</section></main>;

  const totals=teams.map(team=>({team,r0:scores.find(s=>s.team_id===team.team_id&&s.round_no===0)?.total??null,r1:scores.find(s=>s.team_id===team.team_id&&s.round_no===1)?.total??null,r2:scores.find(s=>s.team_id===team.team_id&&s.round_no===2)?.total??null}));
  return <main className="mn-judge-shell">
    <header className="mn-judge-header"><Link href="/" className="mn-judge-brand">MN<span>/</span>27 <small>JUDGING & RESULTS</small></Link><div><a href="/leaderboard" target="_blank">PUBLIC LEADERBOARD ↗</a><button onClick={()=>void load(token)} disabled={busy}><RefreshCw size={15}/> REFRESH</button><button onClick={logout}><LogOut size={15}/> LOG OUT</button></div></header>
    <section className="mn-judge-title"><div><span>ASME VIT CHENNAI · PRIVATE CONSOLE</span><h1>SCORING <em>CONTROL.</em></h1><p>Enter criterion-wise marks, save each round and select the teams advancing to the finale.</p></div><div className="mn-judge-kpis"><div><b>{teams.length}</b><span>REGISTERED TEAMS</span></div><div><b>{scores.length}</b><span>ROUND SCORES SAVED</span></div><div><b>{Object.values(statuses).filter(Boolean).length}</b><span>FINALISTS</span></div></div></section>
    {message&&<p className="mn-judge-success"><CheckCircle2 size={16}/>{message}</p>}{error&&<p className="mn-judge-error">{error}</p>}
    <section className="mn-judge-workspace">
      <aside className="mn-judge-team-list"><div className="mn-judge-subhead"><Users size={17}/> TEAMS <span>{filtered.length}</span></div><label className="mn-judge-search"><Search size={15}/><input placeholder="Search team, college, track" value={query} onChange={e=>setQuery(e.target.value)}/></label>{filtered.map(team=><button key={team.team_id} className={selected===team.team_id?"active":""} onClick={()=>setSelected(team.team_id)}><b>{team.team_name}</b><small>{team.college}</small><span>{team.track}</span>{statuses[team.team_id]&&<i>FINALIST</i>}</button>)}</aside>
      <section className="mn-judge-score-panel">
        <div className="mn-judge-subhead">ROUND SCORING <span>20 + 30 + 50 = 100</span></div>
        <div className="mn-judge-round-tabs">{[0,1,2].map(r=><button key={r} className={round===r?"active":""} onClick={()=>setRound(r)}>ROUND {r}<small>{r===0?20:r===1?30:50} MARKS</small></button>)}</div>
        {currentTeam? <><div className="mn-judge-selected"><div><small>SELECTED TEAM</small><h2>{currentTeam.team_name}</h2><p>{currentTeam.college} · {currentTeam.track}</p></div><span>{currentTeam.registered_members} MEMBERS</span></div>
          <div className="mn-judge-criteria">{criteria.map(c=><label key={c.key}><span>{c.label}<small>MAX {c.max} MARKS</small></span><input type="number" min="0" max={c.max} step="0.5" value={marks[c.key]??""} onChange={e=>setMarks(old=>({...old,[c.key]:e.target.value}))} placeholder="0"/><b>/ {c.max}</b></label>)}</div>
          <label className="mn-judge-field">JUDGE / EVALUATOR NAME<input value={judgeName} onChange={e=>setJudgeName(e.target.value)} placeholder="Enter evaluator name"/></label>
          <label className="mn-judge-field">FEEDBACK / NOTES<textarea value={feedback} onChange={e=>setFeedback(e.target.value)} rows={3} placeholder="Optional feedback for the team or organisers"/></label>
          <button className="mn-judge-save" onClick={()=>void saveScore()} disabled={busy||criteria.some(c=>marks[c.key]===""||!Number.isFinite(Number(marks[c.key]))||Number(marks[c.key])<0||Number(marks[c.key])>c.max)}><Save size={17}/>{busy?"SAVING...":"SAVE ROUND "+round+" MARKS"}</button>
          <p className="mn-judge-note">Saving again updates the existing score for this team and round. Scores are visible on the public leaderboard.</p>
        </>:<p className="mn-judge-empty">No registered teams found. Check participant registrations and database setup.</p>}
      </section>
    </section>
    <section className="mn-judge-table-section"><div className="mn-judge-subhead"><Trophy size={17}/> SCORE OVERVIEW <span>ADMIN VIEW</span></div><div className="mn-judge-table-scroll"><table><thead><tr><th>TEAM</th><th>ROUND 0 /20</th><th>ROUND 1 /30</th><th>ROUND 2 /50</th><th>TOTAL /100</th><th>FINALIST</th></tr></thead><tbody>{totals.map(row=><tr key={row.team.team_id}><td>{row.team.team_name}<small>{row.team.college}</small></td>{[row.r0,row.r1,row.r2].map((value,i)=><td key={i}>{value===null?"—":Number(value).toFixed(1)}</td>)}<td><button className={statuses[row.team.team_id]?"mn-finalist-on":"mn-finalist-off"} disabled={busy} onClick={()=>void toggleFinalist(row.team)}>{statuses[row.team.team_id]?"FINALIST ✓":"MARK FINALIST"}</button></td></tr>)}</tbody></table></div></section>
  </main>;
}

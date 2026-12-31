"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Trophy, Medal, RefreshCw, Star } from "lucide-react";

type Row={teamId:string;teamName:string;college:string;track:string;members:number;round0:number|null;round1:number|null;round2:number|null;total:number;roundsCompleted:number;finalist:boolean};
export default function LeaderboardPage(){
 const [rows,setRows]=useState<Row[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 async function refresh(){setLoading(true);setError("");try{const r=await fetch("/api/leaderboard",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Leaderboard unavailable");setRows(d.leaderboard||[]);}catch(e){setError(e instanceof Error?e.message:"Could not load results");}finally{setLoading(false);}}
 useEffect(()=>{void refresh();const id=setInterval(()=>void refresh(),20000);return()=>clearInterval(id);},[]);
 const finalists=rows.filter(r=>r.finalist);
 return <main className="mn-board-shell"><header className="mn-board-header"><Link href="/" className="mn-board-brand">MN<span>/</span>27 <small>MECHNOVA · ASME VIT CHENNAI</small></Link><nav><Link href="/">HOME</Link><a href="/judge">JUDGING DESK</a><button onClick={()=>void refresh()}><RefreshCw size={14}/> REFRESH</button></nav></header>
 <section className="mn-board-hero"><span>LIVE RESULTS · 08—09 JAN 2027</span><h1>THE <em>LEADERBOARD.</em></h1><p>Round-wise marks and cumulative standings. Scores update as the judging team submits evaluations.</p><div><b>{rows.length}</b><small>TEAMS</small><b>{finalists.length}</b><small>OFFICIAL FINALISTS</small></div></section>
 <section className="mn-board-finalists"><div className="mn-board-section-title"><Star size={18}/> OFFICIAL FINALISTS <span>SELECTED BY ORGANISERS</span></div>{finalists.length?<div className="mn-board-final-grid">{finalists.map((r,i)=><article key={r.teamId}><span>FINALIST {String(i+1).padStart(2,"0")}</span><h3>{r.teamName}</h3><p>{r.college}</p><small>{r.track}</small></article>)}</div>:<p className="mn-board-empty">Finalists will appear here once officially announced by the organising team.</p>}</section>
 <section className="mn-board-rankings"><div className="mn-board-section-title"><Trophy size={18}/> OVERALL STANDINGS <span>MAXIMUM 100 MARKS</span></div><div className="mn-board-table-wrap"><table><thead><tr><th>RANK</th><th>TEAM</th><th>TRACK</th><th>ROUND 0<br/>/20</th><th>ROUND 1<br/>/30</th><th>ROUND 2<br/>/50</th><th>TOTAL<br/>/100</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.teamId}><td>{i===0?<Trophy size={18}/>:i===1?<Medal size={18}/>:String(i+1).padStart(2,"0")}</td><td><b>{r.teamName}</b><small>{r.college} · {r.members} registered</small>{r.finalist&&<i>FINALIST</i>}</td><td>{r.track}</td><td>{r.round0===null?"—":r.round0}</td><td>{r.round1===null?"—":r.round1}</td><td>{r.round2===null?"—":r.round2}</td><td><strong>{r.total.toFixed(1)}</strong></td></tr>)}</tbody></table>{!rows.length&&!loading&&<p className="mn-board-empty">No registered teams or scores are available yet.</p>}</div></section>
 <footer className="mn-board-footer">MECHNOVA 2027 · ASME VIT CHENNAI STUDENT SECTION <span>{loading?"UPDATING…":error||"AUTO-REFRESH · 20 SECONDS"}</span></footer>
 </main>;
}

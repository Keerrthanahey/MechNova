"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";

export default function MobilePageMenu(){
  const [open,setOpen]=useState(false);
  return <div className="mn-mobile-menu">
    <button type="button" aria-expanded={open} aria-label={open?"Close navigation":"Open navigation"} onClick={()=>setOpen(v=>!v)}>{open?<X size={19}/>:<Menu size={19}/>}<span>{open?"CLOSE":"MENU"}</span></button>
    {open&&<nav aria-label="Mobile navigation">
      <Link href="/" onClick={()=>setOpen(false)}>HOME</Link>
      <Link href="/#tracks" onClick={()=>setOpen(false)}>TRACKS</Link>
      <Link href="/register" onClick={()=>setOpen(false)}>PARTICIPANTS</Link>
      <Link href="/rubrics" onClick={()=>setOpen(false)}>JUDGING RUBRICS</Link>
      <Link href="/leaderboard" onClick={()=>setOpen(false)}>LEADERBOARD</Link>
      <Link href="/contact" onClick={()=>setOpen(false)}>CONTACT</Link>
      <Link href="/register#apply" onClick={()=>setOpen(false)}>REGISTER <ArrowUpRight size={14}/></Link>
    </nav>}
  </div>;
}

"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, ExternalLink, LoaderCircle } from "lucide-react";

const unstopUrl = "https://unstop.com/hackathons/mechnova-new-year-edition-vellore-institute-of-technology-vit-chennai-1894842";
const tracks = ["Machine Design & Mechanisms","Thermal & Energy Systems","Sustainable Energy & Materials","Robotics & Automation","Automobile Innovation"];

export default function RegistrationForm() {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [saved,setSaved] = useState(false);
  const [teamSize,setTeamSize] = useState("1");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setSaved(false);
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...values,teamSize:Number(teamSize)})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not save your registration. Please try again.");
      setSaved(true);
      form.reset();
      setTeamSize("1");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }
  return <div className="mn-registration-layout">
    <div className="mn-registration-intro">
      <p className="mn-page-overline">01 / MECHNOVA WEBSITE REGISTRATION</p>
      <h3>First, register<br/>your <em>details here.</em></h3>
      <p>Every participant—including every member of a team—must submit this MechNova website form and complete their own official Unstop registration. Enter the same team name and team size on each team member’s form, and use the same email address on both platforms.</p>
      <ol className="mn-registration-steps">
        <li><b>01</b><span><strong>Submit this form</strong><small>Each participant saves their own details and shared team information in the MechNova registration database.</small></span></li>
        <li><b>02</b><span><strong>Complete Unstop registration</strong><small>Open the official event listing and follow its instructions.</small></span></li>
        <li><b>03</b><span><strong>Keep your confirmation</strong><small>Use the same email address on both platforms.</small></span></li>
      </ol>
      <a className="mn-page-secondary mn-registration-unstop" href={unstopUrl} target="_blank" rel="noreferrer">OPEN OFFICIAL UNSTOP PAGE <ExternalLink size={14}/></a>
    </div>
    <form className="mn-registration-form" onSubmit={submit}>
      <div className="mn-contact-form-head"><span>MECHNOVA / PARTICIPANT ENTRY</span><span>2027 EDITION</span></div>
      <div className="mn-registration-form-grid">
        <label>FULL NAME *<input name="fullName" required minLength={2} maxLength={100} autoComplete="name" placeholder="Your full name"/></label>
        <label>EMAIL ADDRESS *<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="Use the email for Unstop too"/></label>
        <label>PHONE NUMBER *<input name="phone" type="tel" required minLength={8} maxLength={20} autoComplete="tel" placeholder="+91"/></label>
        <label>COLLEGE / INSTITUTION *<input name="college" required minLength={2} maxLength={160} autoComplete="organization" placeholder="College name"/></label>
        <label>YEAR OF STUDY *<select name="yearOfStudy" required defaultValue=""><option value="" disabled>Select year</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>5th Year</option><option>Research Scholar</option><option>Other</option></select></label>
        <label>PARTICIPATION TYPE *<select name="participationType" required defaultValue="Individual"><option>Individual</option><option>Team Lead</option><option>Team Member</option></select></label>
        <label>TEAM NAME <small>OPTIONAL FOR INDIVIDUALS</small><input name="teamName" maxLength={100} placeholder="Your team name"/></label>
        <label>TEAM SIZE *<select name="teamSize" value={teamSize} onChange={e=>setTeamSize(e.target.value)} required>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} {n===1?"member":"members"}</option>)}</select></label>
        <label className="mn-registration-full">PREFERRED PROBLEM TRACK *<select name="track" required defaultValue=""><option value="" disabled>Choose a track</option>{tracks.map(t=><option key={t}>{t}</option>)}</select></label>
        <label className="mn-registration-full">TEAM MEMBERS <small>IF APPLICABLE · INCLUDE NAMES AND EMAIL ADDRESSES</small><textarea name="teamMembers" rows={4} maxLength={1200} placeholder="One member per line: Full name — email address"/></label>
        <label className="mn-registration-full">UNSTOP APPLICATION / TEAM ID <small>OPTIONAL IF NOT YET GENERATED</small><input name="unstopId" maxLength={80} placeholder="Enter your Unstop application or team ID"/></label>
      </div>
      <div className="mn-registration-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <label className="mn-registration-consent"><input name="unstopConfirmed" type="checkbox" value="yes" required/><span>I confirm that the information above is accurate and understand that every participant, including me, must submit an individual MechNova website form and complete an individual Unstop registration.</span></label>
      <button className="mn-registration-submit" type="submit" disabled={busy}>{busy?<><LoaderCircle size={16} className="mn-registration-spinner"/> SAVING REGISTRATION…</>:<>SUBMIT WEBSITE REGISTRATION <ArrowUpRight size={16}/></>}</button>
      {error&&<p className="mn-registration-feedback is-error" role="alert">{error}</p>}
      {saved&&<div className="mn-registration-success" role="status"><CheckCircle2 size={19}/><div><b>Your MechNova registration has been saved.</b><p>Now complete the official Unstop registration. Use the same email address you entered here.</p><a href={unstopUrl} target="_blank" rel="noreferrer">CONTINUE TO UNSTOP <ExternalLink size={14}/></a></div></div>}
      <p className="mn-registration-privacy">Your details are collected for MechNova registration and event coordination. Each team member must submit this form separately. Do not submit sensitive personal information.</p>
    </form>
  </div>;
}

"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Send } from "lucide-react";

export default function ContactForm() {
  const [state,setState] = useState({loading:false,error:false,message:""});
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=event.currentTarget;
    const data=new FormData(form);
    setState({loading:true,error:false,message:""});
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(data.entries()))});
      const result=await response.json();
      if(!response.ok) throw new Error(result.error || "Unable to send your enquiry.");
      form.reset();
      setState({loading:false,error:false,message:result.message || "Your enquiry has been sent."});
    } catch(error) {
      setState({loading:false,error:true,message:error instanceof Error?error.message:"Something went wrong. Please try again."});
    }
  }
  return <form className="mn-contact-form" onSubmit={submit}>
    <div className="mn-contact-form-head"><span>MECHNOVA / ENQUIRY FORM</span><span>REPLY THROUGH EMAIL</span></div>
    <div className="mn-contact-form-grid">
      <label>YOUR NAME<input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder="Full name"/></label>
      <label>EMAIL ADDRESS<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com"/></label>
      <label>ORGANISATION / COLLEGE <small>OPTIONAL</small><input name="organisation" maxLength={140} autoComplete="organization" placeholder="Your organisation"/></label>
      <label>PHONE NUMBER <small>OPTIONAL</small><input name="phone" type="tel" maxLength={30} autoComplete="tel" placeholder="+91"/></label>
    </div>
    <label>WHAT IS THIS ABOUT?
      <select name="enquiryType" defaultValue="General enquiry">
        <option>General enquiry</option><option>Participant support</option><option>Sponsorship</option><option>Industry partnership</option><option>Mentoring or judging</option><option>Technical resources or in-kind support</option><option>Media or outreach</option>
      </select>
    </label>
    <label>MESSAGE<textarea name="message" required minLength={10} maxLength={3000} rows={6} placeholder="Tell us how we can help or how you would like to collaborate."/></label>
    <div className="mn-contact-honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <div className="mn-contact-submit"><p>We’ll use these details only to respond to this enquiry.</p><button type="submit" disabled={state.loading}>{state.loading?"SENDING…":"SEND ENQUIRY"} <Send size={15}/></button></div>
    {state.message && <p className={state.error?"mn-contact-feedback is-error":"mn-contact-feedback"} role="status">{!state.error&&<CheckCircle2 size={16}/>} {state.message}</p>}
  </form>;
}

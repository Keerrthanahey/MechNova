import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { Resend } from "resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedTypes = new Set(["General enquiry","Participant support","Sponsorship","Industry partnership","Mentoring or judging","Technical resources or in-kind support","Media or outreach"]);
const clean = (value:unknown,max:number) => typeof value==="string" ? value.split("").filter(ch=>{const n=ch.charCodeAt(0);return n>=32&&n!==127;}).join("").trim().slice(0,max) : "";
const validEmail = (email:string) => email.indexOf("@")>0 && email.lastIndexOf(".")>email.indexOf("@")+1 && email.indexOf(" ")===-1;

export async function POST(request:NextRequest) {
  try {
    const raw=await request.text();
    if(raw.length>12000) return NextResponse.json({error:"Your enquiry is too large. Please shorten the message and try again."},{status:413});
    const body=JSON.parse(raw) as Record<string,unknown>;
    if(clean(body.website,200)) return NextResponse.json({ok:true,message:"Your enquiry has been received."});
    const name=clean(body.name,100);
    const email=clean(body.email,254).toLowerCase();
    const organisation=clean(body.organisation,140);
    const phone=clean(body.phone,30);
    const message=clean(body.message,3000);
    const requestedType=clean(body.enquiryType,80);
    const enquiryType=allowedTypes.has(requestedType)?requestedType:"General enquiry";
    if(name.length<2 || !validEmail(email) || message.length<10) return NextResponse.json({error:"Please enter your name, a valid email address and a message of at least 10 characters."},{status:400});
    if(!process.env.DATABASE_URL) return NextResponse.json({error:"The enquiry database is not connected yet. Please contact a student coordinator directly."},{status:503});

    const sql=neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS mechnova_enquiries (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      organisation TEXT,
      phone TEXT,
      enquiry_type TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    const inserted=await sql`INSERT INTO mechnova_enquiries (name,email,organisation,phone,enquiry_type,message)
      VALUES (${name},${email},${organisation||null},${phone||null},${enquiryType},${message}) RETURNING id`;

    let emailNotified=false;
    if(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL && process.env.CONTACT_FROM_EMAIL) {
      try {
        const resend=new Resend(process.env.RESEND_API_KEY);
        const result=await resend.emails.send({
          from:process.env.CONTACT_FROM_EMAIL,
          to:process.env.CONTACT_TO_EMAIL,
          replyTo:email,
          subject:`MechNova · ${enquiryType} · ${name}`,
          text:["MECHNOVA 2027 WEBSITE ENQUIRY",`Reference: ${inserted[0].id}`,`Name: ${name}`,`Email: ${email}`,`Organisation: ${organisation||"Not provided"}`,`Phone: ${phone||"Not provided"}`,`Enquiry type: ${enquiryType}`,"","Message:",message] .join(String.fromCharCode(10))
        });
        emailNotified=!result.error;
      } catch(error) { console.error("MechNova enquiry notification failed:",error); }
    }
    return NextResponse.json({ok:true,message:emailNotified?"Your enquiry has been saved and sent to the MechNova organising team.":"Your enquiry has been saved. The team will review it shortly.",reference:inserted[0].id},{headers:{"Cache-Control":"no-store"}});
  } catch(error) {
    console.error("MechNova enquiry submission failed:",error);
    return NextResponse.json({error:"We could not save your enquiry. Please try again later."},{status:500});
  }
}

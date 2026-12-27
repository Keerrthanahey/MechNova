import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const unstopUrl = "https://unstop.com/hackathons/mechnova-new-year-edition-vellore-institute-of-technology-vit-chennai-1894842";
const tracks = new Set(["Machine Design & Mechanisms","Thermal & Energy Systems","Sustainable Energy & Materials","Robotics & Automation","Automobile Innovation"]);
const clean = (v:unknown,max:number) => typeof v==="string" ? v.split("").filter(ch=>{const n=ch.charCodeAt(0);return n>=32&&n!==127;}).join("").trim().slice(0,max) : "";
const validEmail = (email:string) => email.indexOf("@")>0 && email.lastIndexOf(".")>email.indexOf("@")+1 && email.indexOf(" ")===-1;

export async function POST(request:NextRequest) {
  try {
    const raw=await request.text();
    if(raw.length>12000) return NextResponse.json({error:"The form is too large. Please shorten it and try again."},{status:413});
    const body=JSON.parse(raw) as Record<string,unknown>;
    if(clean(body.website,200)) return NextResponse.json({ok:true});
    const fullName=clean(body.fullName,100);
    const email=clean(body.email,254).toLowerCase();
    const phone=clean(body.phone,20);
    const college=clean(body.college,160);
    const yearOfStudy=clean(body.yearOfStudy,40);
    const participationType=clean(body.participationType,30);
    const teamName=clean(body.teamName,100);
    const teamSize=Number(body.teamSize);
    const track=clean(body.track,80);
    const teamMembers=clean(body.teamMembers,1200);
    const unstopId=clean(body.unstopId,80);
    const unstopConfirmed=body.unstopConfirmed===true || body.unstopConfirmed==="yes";
    if(fullName.length<2 || !validEmail(email) || phone.length<8 || college.length<2 || !yearOfStudy || !["Individual","Team Lead","Team Member"].includes(participationType) || !Number.isInteger(teamSize) || teamSize<1 || teamSize>5 || !tracks.has(track) || !unstopConfirmed) {
      return NextResponse.json({error:"Please complete all required fields, choose a valid track and confirm the Unstop registration requirement."},{status:400});
    }
    if(participationType==="Individual" && teamSize!==1) return NextResponse.json({error:"Individual registrations must have a team size of one."},{status:400});
    if(participationType!=="Individual" && !teamName) return NextResponse.json({error:"Please enter your team name."},{status:400});
    if(!process.env.DATABASE_URL) return NextResponse.json({error:"The registration database is not connected yet. Please contact the organising team."},{status:503});

    const sql=neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS mechnova_registrations (
      id BIGSERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      college TEXT NOT NULL,
      year_of_study TEXT NOT NULL,
      participation_type TEXT NOT NULL,
      team_name TEXT,
      team_size INTEGER NOT NULL CHECK (team_size BETWEEN 1 AND 5),
      track TEXT NOT NULL,
      team_members TEXT,
      unstop_id TEXT,
      unstop_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    const rows=await sql`INSERT INTO mechnova_registrations
      (full_name,email,phone,college,year_of_study,participation_type,team_name,team_size,track,team_members,unstop_id,unstop_confirmed)
      VALUES (${fullName},${email},${phone},${college},${yearOfStudy},${participationType},${teamName||null},${teamSize},${track},${teamMembers||null},${unstopId||null},TRUE)
      ON CONFLICT (email) DO UPDATE SET full_name=EXCLUDED.full_name,phone=EXCLUDED.phone,college=EXCLUDED.college,year_of_study=EXCLUDED.year_of_study,participation_type=EXCLUDED.participation_type,team_name=EXCLUDED.team_name,team_size=EXCLUDED.team_size,track=EXCLUDED.track,team_members=EXCLUDED.team_members,unstop_id=EXCLUDED.unstop_id,unstop_confirmed=TRUE,updated_at=NOW()
      RETURNING id`;
    return NextResponse.json({ok:true,registrationId:rows[0].id,message:"Your MechNova website registration has been saved. Continue to Unstop to complete the official registration.",unstopUrl},{headers:{"Cache-Control":"no-store"}});
  } catch(error) {
    console.error("MechNova registration error:",error);
    return NextResponse.json({error:"We could not save your registration. Please try again or contact the organising team."},{status:500});
  }
}

import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";\nimport { hasRole } from "@/lib/mechnova-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request:NextRequest) {
  if(!hasRole(request,"admin")) return NextResponse.json({error:"Unauthorised"},{status:401});\n  if(!process.env.DATABASE_URL) return NextResponse.json({error:"Database is not configured"},{status:503});
  try {
    const sql=neon(process.env.DATABASE_URL);
    const rows=await sql`SELECT id,full_name,email,phone,college,year_of_study,participation_type,team_name,team_size,track,team_members,created_at,updated_at FROM mechnova_registrations ORDER BY created_at DESC LIMIT 500`;
    return NextResponse.json({registrations:rows},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({error:"Could not retrieve registrations"},{status:500});
  }
}

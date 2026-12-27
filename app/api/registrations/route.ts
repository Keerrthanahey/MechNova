import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request:NextRequest) {
  const token=process.env.MECHNOVA_ADMIN_TOKEN;
  const authorization=request.headers.get("authorization") || "";
  const supplied=authorization.toLowerCase().startsWith("bearer ") ? authorization.slice(7).trim() : "";
  if(!token || !supplied || supplied!==token) return NextResponse.json({error:"Unauthorised"},{status:401});
  if(!process.env.DATABASE_URL) return NextResponse.json({error:"Database is not configured"},{status:503});
  try {
    const sql=neon(process.env.DATABASE_URL);
    const rows=await sql`SELECT id,full_name,email,phone,college,year_of_study,participation_type,team_name,team_size,track,team_members,unstop_id,created_at,updated_at FROM mechnova_registrations ORDER BY created_at DESC LIMIT 500`;
    return NextResponse.json({registrations:rows},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({error:"Could not retrieve registrations"},{status:500});
  }
}

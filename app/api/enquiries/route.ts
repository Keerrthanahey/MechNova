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
    const rows=await sql`SELECT id,name,email,organisation,phone,enquiry_type,message,created_at FROM mechnova_enquiries ORDER BY created_at DESC LIMIT 500`;
    return NextResponse.json({enquiries:rows},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({error:"Could not retrieve enquiries"},{status:500});
  }
}

import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { hasRole } from "@/lib/mechnova-auth";
import { createAttendanceToken } from "@/lib/attendance-qr";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Admin-only. Returns each participant's signed QR token so the admin can print cards.
// The token holds no personal details; names here are for the admin's own screen only.
export async function GET(request: NextRequest) {
  if (!hasRole(request, "admin")) {
    return NextResponse.json({ error: "Administrator access is required." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql.query(
      `SELECT id, full_name, team_name, unstop_id, unstop_confirmed FROM mechnova_registrations ORDER BY team_name ASC NULLS LAST, full_name ASC, id ASC`,
      []
    );
    const participants = rows.map((r: Record<string, unknown>) => ({
      id: r.id,
      name: r.full_name,
      team: r.team_name,
      unstopId: r.unstop_id,
      complete: r.unstop_confirmed,
      token: createAttendanceToken(Number(r.id))
    }));
    return NextResponse.json({ participants }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("MechNova attendance QR list:", error);
    return NextResponse.json({ error: "Could not load QR tokens. Check the database and secret configuration." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { hasRole } from "@/lib/mechnova-auth";
import { isEventDate, NOT_CHECKED_IN, toCsv } from "@/lib/attendance-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEADERS = [
  "Registration ID", "Full name", "Email", "Phone", "College", "Team name", "Team size",
  "Participation type", "Track", "Unstop team ID", "Unstop registration", "Event date",
  "Attendance status", "Check-in time (IST)", "Marked by", "Notes"
];

const IST = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
});

function formatIst(value: unknown): string {
  if (!value) return "";
  const date = new Date(value as string);
  if (Number.isNaN(date.getTime())) return "";
  const parts = Object.fromEntries(IST.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
}

export async function GET(request: NextRequest) {
  if (!hasRole(request, "admin")) {
    return NextResponse.json({ error: "Administrator access is required." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const date = request.nextUrl.searchParams.get("date") || "";
  if (!isEventDate(date)) {
    return NextResponse.json({ error: "Choose 8 or 9 January 2027." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const sql = neon(process.env.DATABASE_URL);
    // Every registration is exported, including incomplete Unstop records.
    const rows = await sql.query(
      `SELECT r.id, r.full_name, r.email, r.phone, r.college, r.team_name, r.team_size,
        r.participation_type, r.track, r.unstop_id, r.unstop_confirmed,
        a.status, a.checked_in_at, a.marked_by, a.notes
       FROM mechnova_registrations r
       LEFT JOIN mechnova_attendance a ON a.registration_id = r.id AND a.event_date = $1::date
       ORDER BY r.team_name ASC NULLS LAST, r.full_name ASC, r.id ASC`,
      [date]
    );
    const body = toCsv(HEADERS, rows.map((r: Record<string, unknown>) => [
      r.id, r.full_name, r.email, r.phone, r.college, r.team_name, r.team_size,
      r.participation_type, r.track || "Not assigned", r.unstop_id,
      r.unstop_confirmed ? "Complete" : "Incomplete", date,
      r.status || NOT_CHECKED_IN, formatIst(r.checked_in_at), r.marked_by, r.notes
    ]));
    return new NextResponse("\uFEFF" + body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="mechnova-attendance-${date}.csv"`,
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    console.error("MechNova attendance export:", error);
    return NextResponse.json({ error: "Could not export attendance." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

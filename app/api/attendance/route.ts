import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { hasRole, isSameOriginMutation } from "@/lib/mechnova-auth";
import { readAttendanceToken } from "@/lib/attendance-qr";
import {
  FILTER_STATUSES, NOT_CHECKED_IN,
  isEventDate, isMarkStatus, isCorrection, attendancePercent, clampPage, likePattern
} from "@/lib/attendance-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  return neon(process.env.DATABASE_URL);
}

type Params = unknown[];

// Builds the shared WHERE clause for participant-level filters.
// Every user value goes into the params array; nothing is concatenated into SQL.
function participantFilters(date: string, q: string, status: string, reg: string) {
  const params: Params = [date];
  const where: string[] = [];
  if (q) {
    params.push(likePattern(q));
    const n = params.length;
    where.push(`(r.full_name ILIKE $${n} OR r.email ILIKE $${n} OR r.phone ILIKE $${n}
      OR COALESCE(r.team_name, '') ILIKE $${n} OR COALESCE(r.unstop_id, '') ILIKE $${n})`);
  }
  if (status && status !== "all") {
    if (status === NOT_CHECKED_IN) where.push("a.status IS NULL");
    else {
      params.push(status);
      where.push(`a.status = $${params.length}`);
    }
  }
  if (reg === "complete") where.push("r.unstop_confirmed = TRUE");
  if (reg === "incomplete") where.push("r.unstop_confirmed = FALSE");
  return { params, clause: where.length ? "WHERE " + where.join(" AND ") : "" };
}

export async function GET(request: NextRequest) {
  if (!hasRole(request, "admin")) return NextResponse.json({ error: "Administrator access is required." }, { status: 401, headers: NO_STORE });
  const url = request.nextUrl.searchParams;
  const date = url.get("date") || "";
  if (!isEventDate(date)) return NextResponse.json({ error: "Choose 8 or 9 January 2027." }, { status: 400, headers: NO_STORE });
  const view = url.get("view") === "teams" ? "teams" : "participants";
  const q = (url.get("q") || "").trim().slice(0, 100);
  const status = url.get("status") || "all";
  if (status !== "all" && !(FILTER_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Unknown attendance filter." }, { status: 400, headers: NO_STORE });
  }
  const reg = url.get("reg") || "all";
  const { page, pageSize, offset } = clampPage(url.get("page"), url.get("pageSize"));

  try {
    const sql = database();

    // Day summary always covers every registration, including incomplete ones.
    const [summaryRow] = await sql.query(
      `SELECT COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE a.status = 'Present')::int AS present,
        COUNT(*) FILTER (WHERE a.status = 'Late')::int AS late,
        COUNT(*) FILTER (WHERE a.status = 'Absent')::int AS absent,
        COUNT(*) FILTER (WHERE a.status = 'Excused')::int AS excused,
        COUNT(*) FILTER (WHERE a.status IS NULL)::int AS not_checked_in
       FROM mechnova_registrations r
       LEFT JOIN mechnova_attendance a ON a.registration_id = r.id AND a.event_date = $1::date`,
      [date]
    );
    const summary = {
      total: summaryRow.total,
      present: summaryRow.present,
      late: summaryRow.late,
      absent: summaryRow.absent,
      excused: summaryRow.excused,
      notCheckedIn: summaryRow.not_checked_in,
      attendancePercent: attendancePercent(summaryRow.present + summaryRow.late, summaryRow.total)
    };

    if (view === "teams") {
      const { params, clause } = participantFilters(date, q, "all", reg);
      params.push(pageSize, offset);
      const limitAt = params.length - 1;
      const teamRows = await sql.query(
        `SELECT COALESCE(r.unstop_id, 'reg-' || r.id::text) AS team_key,
          MAX(r.team_name) AS team_name, MAX(r.unstop_id) AS unstop_id,
          COUNT(*)::int AS members,
          COUNT(*) FILTER (WHERE a.status = 'Present')::int AS present,
          COUNT(*) FILTER (WHERE a.status = 'Late')::int AS late,
          COUNT(*) FILTER (WHERE a.status = 'Absent')::int AS absent,
          COUNT(*) FILTER (WHERE a.status = 'Excused')::int AS excused,
          COUNT(*) FILTER (WHERE a.status IS NULL)::int AS not_checked_in,
          COUNT(*) OVER()::int AS team_count
         FROM mechnova_registrations r
         LEFT JOIN mechnova_attendance a ON a.registration_id = r.id AND a.event_date = $1::date
         ${clause}
         GROUP BY 1
         ORDER BY MAX(r.team_name) ASC NULLS LAST, 1
         LIMIT $${limitAt} OFFSET $${limitAt + 1}`,
        params
      );
      const teams = teamRows.map((t: Record<string, number | string | null>) => {
        const attended = Number(t.present) + Number(t.late);
        const members = Number(t.members);
        return {
          teamKey: t.team_key,
          teamName: t.team_name,
          unstopId: t.unstop_id,
          members,
          present: t.present,
          late: t.late,
          absent: t.absent,
          excused: t.excused,
          notCheckedIn: t.not_checked_in,
          attendancePercent: attendancePercent(attended, members)
        };
      });
      const total = teamRows.length ? teamRows[0].team_count : 0;
      return NextResponse.json({ date, view, summary, teams, page, pageSize, total }, { headers: NO_STORE });
    }

    const { params, clause } = participantFilters(date, q, status, reg);
    const countRows = await sql.query(
      `SELECT COUNT(*)::int AS n FROM mechnova_registrations r
       LEFT JOIN mechnova_attendance a ON a.registration_id = r.id AND a.event_date = $1::date ${clause}`,
      params
    );
    const pageParams = [...params, pageSize, offset];
    const rows = await sql.query(
      `SELECT r.id, r.full_name, r.email, r.phone, r.college, r.team_name, r.team_size,
        r.participation_type, r.track, r.team_members, r.unstop_id, r.unstop_confirmed,
        a.status, a.checked_in_at, a.marked_by, a.notes, a.updated_at
       FROM mechnova_registrations r
       LEFT JOIN mechnova_attendance a ON a.registration_id = r.id AND a.event_date = $1::date
       ${clause}
       ORDER BY r.team_name ASC NULLS LAST, r.full_name ASC, r.id ASC
       LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
      pageParams
    );
    return NextResponse.json(
      { date, view, summary, participants: rows, page, pageSize, total: countRows[0].n },
      { headers: NO_STORE }
    );
  } catch (error) {
    console.error("MechNova attendance GET:", error);
    return NextResponse.json({ error: "Could not load attendance. Check the database configuration." }, { status: 503, headers: NO_STORE });
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!hasRole(request, "admin")) return NextResponse.json({ error: "Administrator access is required." }, { status: 401, headers: NO_STORE });
  try {
    const raw = await request.text();
    if (raw.length > 4000) return NextResponse.json({ error: "The attendance request is too large." }, { status: 413 });
    const body = JSON.parse(raw) as Record<string, unknown>;

    if (body.action === "qr") {
      // QR check-in: the token is verified on the server and identifies the participant.
      const id = readAttendanceToken(body.token);
      if (!id) return NextResponse.json({ error: "This QR code is not valid for MechNova attendance." }, { status: 400 });
      if (!isEventDate(body.date)) return NextResponse.json({ error: "Choose 8 or 9 January 2027." }, { status: 400 });
      const sqlQr = database();
      const [registration] = await sqlQr.query(
        `SELECT r.id, r.full_name, r.team_name, r.unstop_confirmed FROM mechnova_registrations r WHERE r.id = $1`, [id]
      );
      if (!registration) return NextResponse.json({ error: "No registration matches this QR code." }, { status: 404 });
      const [current] = await sqlQr.query(
        `SELECT status, checked_in_at FROM mechnova_attendance WHERE registration_id = $1 AND event_date = $2::date`,
        [id, body.date]
      );
      if (current && (current.status === "Present" || current.status === "Late")) {
        return NextResponse.json({
          ok: false, alreadyCheckedIn: true, name: registration.full_name,
          checkedInAt: current.checked_in_at, error: "Already checked in for this day."
        }, { status: 409, headers: NO_STORE });
      }
      if (current && !body.correction) {
        return NextResponse.json({
          error: `This participant is marked ${current.status} for this day. Confirm to change it to Present.`,
          currentStatus: current.status, name: registration.full_name
        }, { status: 409, headers: NO_STORE });
      }
      const [row] = await sqlQr.query(
        `INSERT INTO mechnova_attendance (registration_id, event_date, status, checked_in_at, marked_by, notes)
         VALUES ($1, $2::date, 'Present', NOW(), 'admin (QR)', NULL)
         ON CONFLICT (registration_id, event_date) DO UPDATE SET
           status = 'Present',
           checked_in_at = COALESCE(mechnova_attendance.checked_in_at, NOW()),
           marked_by = 'admin (QR)',
           updated_at = NOW()
         RETURNING attendance_id, registration_id, event_date, status, checked_in_at, marked_by`,
        [id, body.date]
      );
      return NextResponse.json({ ok: true, name: registration.full_name, team: registration.team_name, attendance: row }, { headers: NO_STORE });
    }

    const registrationId = Number(body.registrationId);
    if (!Number.isInteger(registrationId) || registrationId < 1) {
      return NextResponse.json({ error: "Choose a valid participant." }, { status: 400 });
    }
    if (!isEventDate(body.date)) return NextResponse.json({ error: "Choose 8 or 9 January 2027." }, { status: 400 });
    if (!isMarkStatus(body.status)) {
      return NextResponse.json({ error: "Choose Present, Late, Absent or Excused." }, { status: 400 });
    }
    const status = body.status;
    const date = body.date;
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 500) : "";
    const confirmed = body.correction === true;

    const sql = database();
    const [registration] = await sql.query(`SELECT id FROM mechnova_registrations WHERE id = $1`, [registrationId]);
    if (!registration) return NextResponse.json({ error: "Participant not found." }, { status: 404 });

    const [existing] = await sql.query(
      `SELECT status FROM mechnova_attendance WHERE registration_id = $1 AND event_date = $2::date`,
      [registrationId, date]
    );
    if (existing && isCorrection(existing.status, status) && !confirmed) {
      return NextResponse.json(
        { error: `This participant is already marked ${existing.status} for this day. Confirm the correction to change it.`, currentStatus: existing.status },
        { status: 409 }
      );
    }

    // One atomic upsert. The unique index on (registration_id, event_date) prevents duplicates,
    // even when two admins mark the same participant at the same moment.
    // Check-in time is set for Present/Late and keeps the first time recorded for that day.
    const checkedIn = status === "Present" || status === "Late";
    const [row] = await sql.query(
      `INSERT INTO mechnova_attendance (registration_id, event_date, status, checked_in_at, marked_by, notes)
       VALUES ($1, $2::date, $3, CASE WHEN $4 THEN NOW() ELSE NULL END, 'admin', NULLIF($5, ''))
       ON CONFLICT (registration_id, event_date) DO UPDATE SET
         status = EXCLUDED.status,
         checked_in_at = CASE WHEN EXCLUDED.status IN ('Present', 'Late')
           THEN COALESCE(mechnova_attendance.checked_in_at, EXCLUDED.checked_in_at) ELSE NULL END,
         marked_by = EXCLUDED.marked_by,
         notes = EXCLUDED.notes,
         updated_at = NOW()
       RETURNING attendance_id, registration_id, event_date, status, checked_in_at, marked_by, notes, updated_at`,
      [registrationId, date, status, checkedIn, notes]
    );
    return NextResponse.json({ ok: true, attendance: row, corrected: Boolean(existing) }, { headers: NO_STORE });
  } catch (error) {
    console.error("MechNova attendance POST:", error);
    return NextResponse.json({ error: "Could not save attendance." }, { status: 500, headers: NO_STORE });
  }
}

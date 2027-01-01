import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { getJudgeTrack, getSessionIdentity, hasRole, isSameOriginMutation } from "@/lib/mechnova-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RUBRICS = {
  0: [
    { key: "problem", label: "Problem identification and understanding", max: 5 },
    { key: "originality", label: "Originality and innovation", max: 5 },
    { key: "concept", label: "Proposed solution and technical concept", max: 5 },
    { key: "presentation", label: "Clarity of idea and PPT presentation", max: 5 }
  ],
  1: [
    { key: "implementation", label: "Simulation / software implementation", max: 10 },
    { key: "accuracy", label: "Engineering analysis & technical accuracy", max: 8 },
    { key: "development", label: "Design development & functionality", max: 5 },
    { key: "validation", label: "Results interpretation & validation", max: 4 },
    { key: "documentation", label: "Submission & documentation", max: 3 }
  ],
  2: [
    { key: "completeness", label: "Solution development & completeness", max: 10 },
    { key: "feasibility", label: "Technical feasibility & understanding", max: 10 },
    { key: "demo", label: "Demo / business model quality", max: 10 },
    { key: "validation", label: "Testing / market feasibility", max: 8 },
    { key: "innovation", label: "Innovation & practical application", max: 7 },
    { key: "presentation", label: "Final presentation & jury interaction", max: 5 }
  ]
} as const;

const JUDGE_TRACKS: Record<string, string> = {
  "track-01": "Machine Design & Mechanism",
  "track-02": "Thermal & Energy Systems",
  "track-03": "Sustainable Energy and Materials",
  "track-04": "Robotics & Automation",
  "track-05": "Automobile Innovation"
};
const TRACK_OPTIONS = Object.values(JUDGE_TRACKS);

function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  return neon(process.env.DATABASE_URL);
}

export async function GET(request: NextRequest) {
  if (!hasRole(request, "judge")) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  try {
    const sql = database();
    const identity = getSessionIdentity(request);
    const admin = identity?.role === "admin" || hasRole(request, "admin");
    const judgeId = identity?.judgeId || "";
    const [teams, scores, statuses] = await Promise.all([
      sql`SELECT md5(COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text) || '|' || LOWER(TRIM(college))) AS team_id,
        COALESCE(NULLIF(TRIM(team_name), ''), full_name) AS team_name,
        college, MAX(track) AS track, COUNT(*)::int AS registered_members, MAX(team_size)::int AS declared_team_size
        FROM mechnova_registrations
        GROUP BY COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text),
          COALESCE(NULLIF(TRIM(team_name), ''), full_name), college
        ORDER BY team_name ASC`,
      admin
        ? sql`SELECT team_id, round_no, criteria, total, feedback, judge_name, judge_id, updated_at
            FROM mechnova_judging_scores WHERE round_no IN (0, 1, 2) ORDER BY round_no, judge_id`
        : sql`SELECT team_id, round_no, criteria, total, feedback, judge_name, judge_id, updated_at
            FROM mechnova_judging_scores WHERE round_no IN (0, 1, 2) AND judge_id = ${judgeId} ORDER BY round_no`,
      admin
        ? sql`SELECT team_id, is_finalist, finalist_note, shortlist_status, shortlist_note, is_public
            FROM mechnova_judging_teams`
        : sql`SELECT team_id, FALSE AS is_finalist, NULL::text AS finalist_note, shortlist_status,
            NULL::text AS shortlist_note, FALSE AS is_public FROM mechnova_judging_teams`
    ]);
    const assignedTrack = admin ? null : getJudgeTrack(judgeId);
    const visibleTeams = admin ? teams : teams.filter((team: { track?: string }) => String(team.track || "").trim() === assignedTrack);
    return NextResponse.json({ teams: visibleTeams, scores, statuses, rubrics: RUBRICS, role: admin ? "admin" : "judge", assignedTrack },
      { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("MechNova judging GET:", error);
    return NextResponse.json({ error: "Could not load judging data. Check the judging migration and database configuration." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!hasRole(request, "judge")) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  try {
    const raw = await request.text();
    if (raw.length > 20000) return NextResponse.json({ error: "The judging request is too large." }, { status: 413 });
    const body = JSON.parse(raw) as Record<string, unknown>;
    const sql = database();
    if (body.action !== "addTeam" && body.action !== "publishTrack" && (typeof body.teamId !== "string" || !body.teamId.trim())) return NextResponse.json({ error: "Select a valid team." }, { status: 400 });
    const teamId = typeof body.teamId === "string" ? body.teamId.trim() : "";
    const identity = getSessionIdentity(request);
    const admin = identity?.role === "admin" || hasRole(request, "admin");
    const judgeTrack = identity?.judgeId ? getJudgeTrack(identity.judgeId) : undefined;
    if (!admin && !judgeTrack) return NextResponse.json({ error: "Your account has no track assignment. Contact the administrator." }, { status: 403 });
    const valid = await sql`SELECT track FROM (
      SELECT DISTINCT md5(COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text) || '|' || LOWER(TRIM(college))) AS team_id, track
      FROM mechnova_registrations
    ) grouped WHERE team_id = ${teamId} LIMIT 1`;
    if (body.action !== "addTeam" && body.action !== "publishTrack" && !valid.length) return NextResponse.json({ error: "Team not found in registrations." }, { status: 404 });
    if (body.action !== "addTeam" && body.action !== "publishTrack" && !admin && String(valid[0].track || "").trim() !== judgeTrack) return NextResponse.json({ error: "This team is outside your assigned track." }, { status: 403 });

    if (body.action === "addTeam") {
      const teamName = typeof body.teamName === "string" ? body.teamName.trim().slice(0,160) : "";
      const college = typeof body.college === "string" ? body.college.trim().slice(0,240) : "";
      const track = typeof body.track === "string" ? body.track.trim() : "";
      const leaderName = typeof body.leaderName === "string" ? body.leaderName.trim().slice(0,160) : "";
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0,240) : "";
      const phone = typeof body.phone === "string" ? body.phone.trim().slice(0,40) : "";
      const year = typeof body.year === "string" ? body.year.trim().slice(0,80) : "";
      const teamSize = Math.max(1, Math.min(10, Number(body.teamSize) || 1));
      const members = typeof body.members === "string" ? body.members.slice(0,2000) : "";
      if (!teamName || !college || !TRACK_OPTIONS.includes(track) || !leaderName || !email || !phone || !year) return NextResponse.json({ error: "Complete all required team details and choose a valid track." }, { status: 400 });
      if (!admin && track !== judgeTrack) return NextResponse.json({ error: "You can only add teams to your assigned track." }, { status: 403 });
      const duplicate = await sql`SELECT id FROM mechnova_registrations WHERE LOWER(TRIM(team_name))=LOWER(TRIM(${teamName})) AND LOWER(TRIM(college))=LOWER(TRIM(${college})) LIMIT 1`;
      if (duplicate.length) return NextResponse.json({ error: "A team with this name and college already exists. Select it from the team list instead." }, { status: 409 });
      await sql`INSERT INTO mechnova_registrations (full_name,email,phone,college,year_of_study,participation_type,team_name,team_size,track,team_members) VALUES (${leaderName},${email},${phone},${college},${year},$tag$College Students$tag$,${teamName},${teamSize},${track},${members})`;
      return NextResponse.json({ ok: true });
    }
    if (body.action === "updateTeam") {
      const teamName = typeof body.teamName === "string" ? body.teamName.trim().slice(0,160) : "";
      const college = typeof body.college === "string" ? body.college.trim().slice(0,240) : "";
      const track = typeof body.track === "string" ? body.track.trim() : "";
      if (!teamName || !college || !TRACK_OPTIONS.includes(track)) return NextResponse.json({ error: "Enter a team name, college and valid track." }, { status: 400 });
      if (!admin && track !== judgeTrack) return NextResponse.json({ error: "You can only edit teams in your assigned track." }, { status: 403 });
      if (!valid.length || (!admin && String(valid[0].track || "").trim() !== judgeTrack)) return NextResponse.json({ error: "Team not found in your track." }, { status: 404 });
      const duplicate = await sql`SELECT id FROM mechnova_registrations WHERE LOWER(TRIM(team_name))=LOWER(TRIM(${teamName})) AND LOWER(TRIM(college))=LOWER(TRIM(${college})) AND md5(COALESCE(NULLIF(LOWER(TRIM(team_name)),''),$i$individual:$i$ || id::text) || $p$|$p$ || LOWER(TRIM(college))) <> ${teamId} LIMIT 1`;
      if (duplicate.length) return NextResponse.json({ error: "Another team with this name and college already exists. Resolve the duplicate first." }, { status: 409 });
      await sql`UPDATE mechnova_registrations SET team_name=${teamName},college=${college},track=${track},updated_at=NOW() WHERE md5(COALESCE(NULLIF(LOWER(TRIM(team_name)),''),$i$individual:$i$ || id::text) || $p$|$p$ || LOWER(TRIM(college)))=${teamId}`;
      const nextId = (await sql`SELECT md5(LOWER(TRIM(${teamName})) || $p$|$p$ || LOWER(TRIM(${college}))) AS team_id`)[0].team_id;
      await sql`UPDATE mechnova_judging_scores SET team_id=${nextId} WHERE team_id=${teamId}`;
      await sql`UPDATE mechnova_judging_teams SET team_id=${nextId},updated_at=NOW() WHERE team_id=${teamId}`;
      return NextResponse.json({ ok: true });
    }
    if (body.action === "deleteTeam") {
      if (!valid.length || (!admin && String(valid[0].track || "").trim() !== judgeTrack)) return NextResponse.json({ error: "Team not found in your track." }, { status: 404 });
      const rows = await sql`SELECT id FROM mechnova_registrations WHERE md5(COALESCE(NULLIF(LOWER(TRIM(team_name)),''),$i$individual:$i$ || id::text) || $p$|$p$ || LOWER(TRIM(college)))=${teamId}`;
      await sql`DELETE FROM mechnova_registrations WHERE id = ANY(${rows.map(r=>Number(r.id))}::bigint[])`;
      await sql`DELETE FROM mechnova_judging_scores WHERE team_id=${teamId}`;
      await sql`DELETE FROM mechnova_judging_teams WHERE team_id=${teamId}`;
      return NextResponse.json({ ok: true });
    }
    if (body.action === "cleanDuplicates") {
      if (!valid.length || (!admin && String(valid[0].track || "").trim() !== judgeTrack)) return NextResponse.json({ error: "Team not found in your track." }, { status: 404 });
      const removed = await sql`WITH duplicates AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(COALESCE(team_name,''))), LOWER(TRIM(college)), LOWER(TRIM(email)) ORDER BY id) AS rn FROM mechnova_registrations WHERE md5(COALESCE(NULLIF(LOWER(TRIM(team_name)),''),$i$individual:$i$ || id::text) || $p$|$p$ || LOWER(TRIM(college)))=${teamId}) DELETE FROM mechnova_registrations r USING duplicates d WHERE r.id=d.id AND d.rn>1 RETURNING r.id`;
      return NextResponse.json({ ok: true, removed: removed.length });
    }
    if (body.action === "assignTrack") {
      if (!admin) return NextResponse.json({ error: "Administrator access is required to assign tracks." }, { status: 403 });
      if (typeof body.track !== "string" || !TRACK_OPTIONS.includes(body.track)) {
        return NextResponse.json({ error: "Choose one of the five official tracks." }, { status: 400 });
      }
      await sql`UPDATE mechnova_registrations SET track = ${body.track}
        WHERE md5(COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text) || '|' || LOWER(TRIM(college))) = ${teamId}`;
      return NextResponse.json({ ok: true, track: body.track });
    }

    if (body.action === "shortlist") {
      if (!hasRole(request, "admin")) return NextResponse.json({ error: "Administrator access is required to change shortlist decisions." }, { status: 403 });
      const allowed = ["Pending", "Shortlisted", "Rejected", "Needs Review"];
      if (typeof body.status !== "string" || !allowed.includes(body.status)) return NextResponse.json({ error: "Choose a valid Round 0 review status." }, { status: 400 });
      const note = typeof body.note === "string" ? body.note.slice(0, 2000) : "";
      await sql`INSERT INTO mechnova_judging_teams (team_id, shortlist_status, shortlist_note)
        VALUES (${teamId}, ${body.status}, ${note})
        ON CONFLICT (team_id) DO UPDATE SET shortlist_status=EXCLUDED.shortlist_status,
          shortlist_note=EXCLUDED.shortlist_note, updated_at=NOW()`;
      return NextResponse.json({ ok: true });
    }

    if (body.action === "score") {
      const round = Number(body.round);
      if (![1, 2].includes(round)) return NextResponse.json({ error: "Round 0 is organiser-managed and imported from the official Excel sheet. Judges can score only Rounds 1 and 2." }, { status: 403 });
      if (!admin && !identity?.judgeId) return NextResponse.json({ error: "Your individual judge identity is missing. Sign in again." }, { status: 401 });
      const progression = await sql`SELECT shortlist_status FROM mechnova_judging_teams WHERE team_id = ${teamId} LIMIT 1`;
      if (progression[0]?.shortlist_status !== "Shortlisted") {
        return NextResponse.json({ error: "Only teams shortlisted after Round 0 may be scored in Rounds 1 and 2." }, { status: 403 });
      }
      const rubric = RUBRICS[round as 0 | 1 | 2];
      const values = body.criteria as Record<string, unknown>;
      if (!values || typeof values !== "object") return NextResponse.json({ error: "Enter marks for every criterion." }, { status: 400 });
      let total = 0;
      const clean: Record<string, number> = {};
      for (const criterion of rubric) {
        const rawMark = values[criterion.key];
        const blank = rawMark === null || rawMark === undefined || (typeof rawMark === "string" && rawMark.trim() === "");
        const mark = blank ? Number.NaN : Number(rawMark);
        if (!Number.isFinite(mark) || mark < 0 || mark > criterion.max) {
          return NextResponse.json({ error: criterion.label + " must be between 0 and " + criterion.max + "." }, { status: 400 });
        }
        clean[criterion.key] = mark;
        total += mark;
      }
      const judgeId = admin ? "admin" : identity!.judgeId!;
      const judgeName = admin ? "Administrator" : judgeId;
      const feedback = typeof body.feedback === "string" ? body.feedback.trim().slice(0, 2000) : "";
      if (feedback.length < 5) return NextResponse.json({ error: "Judge remarks are required (minimum 5 characters) for every Round 1 and Round 2 score." }, { status: 400 });
      await sql`INSERT INTO mechnova_judging_scores (team_id, round_no, criteria, total, feedback, judge_name, judge_id)
        VALUES (${teamId}, ${round}, ${JSON.stringify(clean)}::jsonb, ${total}, ${feedback}, ${judgeName}, ${judgeId})
        ON CONFLICT (team_id, round_no, judge_id) DO UPDATE SET criteria=EXCLUDED.criteria, total=EXCLUDED.total,
          feedback=EXCLUDED.feedback, judge_name=EXCLUDED.judge_name, updated_at=NOW()`;
      return NextResponse.json({ ok: true, total });
    }

    if (body.action === "publishTrack") {
      if (admin || !identity?.judgeId || !judgeTrack) return NextResponse.json({ error: "Track judge access is required." }, { status: 403 });
      const teamRows = await sql`SELECT md5(COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text) || '|' || LOWER(TRIM(college))) AS team_id
        FROM mechnova_registrations
        WHERE TRIM(track) = ${judgeTrack}
        GROUP BY COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text), COALESCE(NULLIF(TRIM(team_name), ''), full_name), college`;
      if (!teamRows.length) return NextResponse.json({ error: "There are no registered teams in your track yet." }, { status: 404 });
      const ids = teamRows.map((row: { team_id: string }) => row.team_id);
      const progress = await sql`SELECT t.team_id, jt.shortlist_status,
          COUNT(DISTINCT s.round_no)::int AS completed_rounds
        FROM UNNEST(${ids}::text[]) AS t(team_id)
        LEFT JOIN mechnova_judging_teams jt ON jt.team_id = t.team_id
        LEFT JOIN mechnova_judging_scores s ON s.team_id = t.team_id AND s.round_no IN (0,1,2)
        GROUP BY t.team_id, jt.shortlist_status`;
      const shortlistedRows = progress.filter((row: { shortlist_status: string | null }) => row.shortlist_status === "Shortlisted");
      const incomplete = shortlistedRows.filter((row: { completed_rounds: number }) => Number(row.completed_rounds) !== 3);
      if (!shortlistedRows.length) return NextResponse.json({ error: "No teams have been shortlisted yet. Round 0 results will be imported on 7 January before publishing." }, { status: 409 });
      if (incomplete.length) return NextResponse.json({ error: `${incomplete.length} shortlisted team(s) still have incomplete Round 0, Round 1 or Round 2 scores. Save all marks before publishing this track.` }, { status: 409 });
      await sql`UPDATE mechnova_judging_teams SET is_public = TRUE, updated_at = NOW()
        WHERE team_id = ANY(${shortlistedRows.map((row: { team_id: string }) => row.team_id)}::text[])`;
      return NextResponse.json({ ok: true, published: shortlistedRows.length, track: judgeTrack });
    }

    if (body.action === "publish") {
      if (!hasRole(request, "admin")) return NextResponse.json({ error: "Administrator access is required to publish results." }, { status: 403 });
      if (typeof body.isPublic !== "boolean") return NextResponse.json({ error: "Invalid publication setting." }, { status: 400 });
      if (body.isPublic) {
        const completed = await sql`SELECT COUNT(DISTINCT round_no)::int AS rounds_completed
          FROM mechnova_judging_scores WHERE team_id = ${teamId} AND round_no IN (0, 1, 2)`;
        if (Number(completed[0]?.rounds_completed || 0) !== 3) {
          return NextResponse.json({ error: "This team cannot be published yet. Round 0, Round 1 and Round 2 scores must all be saved first." }, { status: 409 });
        }
        const progression = await sql`SELECT shortlist_status FROM mechnova_judging_teams WHERE team_id = ${teamId} LIMIT 1`;
        if (progression[0]?.shortlist_status !== "Shortlisted") {
          return NextResponse.json({ error: "Only shortlisted teams can be published." }, { status: 403 });
        }
      }
      await sql`INSERT INTO mechnova_judging_teams (team_id, is_public)
        VALUES (${teamId}, ${body.isPublic})
        ON CONFLICT (team_id) DO UPDATE SET is_public=EXCLUDED.is_public, updated_at=NOW()`;
      return NextResponse.json({ ok: true, isPublic: body.isPublic });
    }

    if (body.action === "finalist") {
      if (!hasRole(request, "admin")) return NextResponse.json({ error: "Administrator access is required to change finalist status." }, { status: 403 });
      if (typeof body.isFinalist !== "boolean") return NextResponse.json({ error: "Invalid finalist selection." }, { status: 400 });
      const progression = await sql`SELECT shortlist_status FROM mechnova_judging_teams WHERE team_id = ${teamId} LIMIT 1`;
      if (body.isFinalist && progression[0]?.shortlist_status !== "Shortlisted") {
        return NextResponse.json({ error: "Only shortlisted teams can be marked as finalists." }, { status: 403 });
      }
      const note = typeof body.note === "string" ? body.note.slice(0, 500) : "";
      await sql`INSERT INTO mechnova_judging_teams (team_id, is_finalist, finalist_note)
        VALUES (${teamId}, ${body.isFinalist}, ${note})
        ON CONFLICT (team_id) DO UPDATE SET is_finalist=EXCLUDED.is_finalist,
          finalist_note=EXCLUDED.finalist_note, updated_at=NOW()`;
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    console.error("MechNova judging POST:", error);
    return NextResponse.json({ error: "Could not save judging data." }, { status: 500 });
  }
}

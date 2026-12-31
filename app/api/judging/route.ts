import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RUBRICS = {
  0: [
    { key: "problem", label: "Problem identification & understanding", max: 5 },
    { key: "originality", label: "Originality & innovation", max: 5 },
    { key: "concept", label: "Proposed solution & technical concept", max: 5 },
    { key: "presentation", label: "Clarity of idea & PPT presentation", max: 5 }
  ],
  1: [
    { key: "implementation", label: "Simulation/software implementation", max: 10 },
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

async function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  const sql = neon(process.env.DATABASE_URL);
  await sql`CREATE TABLE IF NOT EXISTS mechnova_judging_scores (
    id BIGSERIAL PRIMARY KEY,
    team_id TEXT NOT NULL,
    round_no INTEGER NOT NULL CHECK (round_no BETWEEN 0 AND 2),
    criteria JSONB NOT NULL,
    total NUMERIC(6,2) NOT NULL,
    feedback TEXT,
    judge_name TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(team_id, round_no)
  )`;
  await sql`CREATE TABLE IF NOT EXISTS mechnova_judging_teams (
    team_id TEXT PRIMARY KEY,
    is_finalist BOOLEAN NOT NULL DEFAULT FALSE,
    finalist_note TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  return sql;
}

function authorised(request: NextRequest) {
  const expected = process.env.MECHNOVA_ADMIN_TOKEN || "";
  const header = request.headers.get("authorization") || "";
  const supplied = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && timingSafeEqual(a, b);
}

function teamSql(sql: ReturnType<typeof neon>) {
  return sql`SELECT
    md5(COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text) || '|' || LOWER(TRIM(college))) AS team_id,
    COALESCE(NULLIF(TRIM(team_name), ''), full_name) AS team_name,
    college,
    track,
    COUNT(*)::int AS registered_members,
    MAX(team_size)::int AS declared_team_size
    FROM mechnova_registrations
    GROUP BY COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text),
      COALESCE(NULLIF(TRIM(team_name), ''), full_name), college, track
    ORDER BY team_name ASC`;
}

export async function GET(request: NextRequest) {
  if (!authorised(request)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  try {
    const sql = await database();
    const [teams, scores, statuses] = await Promise.all([
      teamSql(sql),
      sql`SELECT team_id, round_no, criteria, total, feedback, judge_name, updated_at FROM mechnova_judging_scores ORDER BY round_no`,
      sql`SELECT team_id, is_finalist, finalist_note FROM mechnova_judging_teams`
    ]);
    return NextResponse.json({ teams, scores, statuses, rubrics: RUBRICS }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("MechNova judging GET:", error);
    return NextResponse.json({ error: "Could not load judging data. Check database configuration and registration tables." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!authorised(request)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  try {
    const body = await request.json();
    const sql = await database();
    if (body.action === "score") {
      const round = Number(body.round);
      if (![0, 1, 2].includes(round) || typeof body.teamId !== "string") {
        return NextResponse.json({ error: "Invalid team or round." }, { status: 400 });
      }
      const rubric = RUBRICS[round as 0 | 1 | 2];
      const values = body.criteria as Record<string, unknown>;
      if (!values || typeof values !== "object") return NextResponse.json({ error: "Enter marks for every criterion." }, { status: 400 });
      let total = 0;
      const clean: Record<string, number> = {};
      for (const criterion of rubric) {
        const mark = Number(values[criterion.key]);
        if (!Number.isFinite(mark) || mark < 0 || mark > criterion.max) {
          return NextResponse.json({ error: criterion.label + " must be between 0 and " + criterion.max + "." }, { status: 400 });
        }
        clean[criterion.key] = mark;
        total += mark;
      }
      const feedback = typeof body.feedback === "string" ? body.feedback.slice(0, 2000) : "";
      const judge = typeof body.judgeName === "string" ? body.judgeName.slice(0, 100) : "";
      await sql`INSERT INTO mechnova_judging_scores (team_id, round_no, criteria, total, feedback, judge_name)
        VALUES (${body.teamId}, ${round}, ${JSON.stringify(clean)}::jsonb, ${total}, ${feedback}, ${judge})
        ON CONFLICT (team_id, round_no) DO UPDATE SET criteria=EXCLUDED.criteria, total=EXCLUDED.total,
        feedback=EXCLUDED.feedback, judge_name=EXCLUDED.judge_name, updated_at=NOW()`;
      return NextResponse.json({ ok: true, total });
    }
    if (body.action === "finalist") {
      if (typeof body.teamId !== "string" || typeof body.isFinalist !== "boolean") {
        return NextResponse.json({ error: "Invalid finalist selection." }, { status: 400 });
      }
      const note = typeof body.note === "string" ? body.note.slice(0, 500) : "";
      await sql`INSERT INTO mechnova_judging_teams (team_id, is_finalist, finalist_note)
        VALUES (${body.teamId}, ${body.isFinalist}, ${note})
        ON CONFLICT (team_id) DO UPDATE SET is_finalist=EXCLUDED.is_finalist, finalist_note=EXCLUDED.finalist_note, updated_at=NOW()`;
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    console.error("MechNova judging POST:", error);
    return NextResponse.json({ error: "Could not save judging data." }, { status: 500 });
  }
}

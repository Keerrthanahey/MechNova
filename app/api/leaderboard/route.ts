import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RegistrationTeam = { team_id: string; team_name: string; college: string; track: string; registered_members: number };
type ScoreRow = { team_id: string; round_no: number; total: number | string };
type PublishedRow = { team_id: string; is_finalist: boolean };

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Leaderboard is not available yet." }, { status: 503 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const [teams, scores, published] = await Promise.all([
      sql`SELECT md5(COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text) || '|' || LOWER(TRIM(college))) AS team_id,
        COALESCE(NULLIF(TRIM(team_name), ''), full_name) AS team_name, college, track,
        COUNT(*)::int AS registered_members, MAX(team_size)::int AS declared_team_size
        FROM mechnova_registrations
        GROUP BY COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text),
          COALESCE(NULLIF(TRIM(team_name), ''), full_name), college, track`,
      sql`SELECT team_id, round_no, total FROM mechnova_judging_scores WHERE round_no IN (0, 1, 2)`,
      sql`SELECT team_id, is_finalist FROM mechnova_judging_teams WHERE is_public = TRUE`
    ]);
    const teamRows = teams as unknown as RegistrationTeam[];
    const scoreRows = scores as unknown as ScoreRow[];
    const publicRows = published as unknown as PublishedRow[];
    const visible = new Set(publicRows.map((item) => item.team_id));
    const result = teamRows.filter((team) => visible.has(team.team_id)).map((team) => {
      const own = scoreRows.filter((score) => score.team_id === team.team_id);
      const r0 = own.find((score) => score.round_no === 0);
      const r1 = own.find((score) => score.round_no === 1);
      const r2 = own.find((score) => score.round_no === 2);
      return {
        teamId: team.team_id, teamName: team.team_name, college: team.college, track: team.track,
        members: team.registered_members, round0: r0 ? Number(r0.total) : null, round1: r1 ? Number(r1.total) : null,
        round2: r2 ? Number(r2.total) : null,
        total: own.reduce((sum, score) => sum + Number(score.total), 0),
        roundsCompleted: own.length,
        finalist: publicRows.some((item) => item.team_id === team.team_id && item.is_finalist)
      };
    });
    result.sort((a, b) => b.total - a.total || a.teamName.localeCompare(b.teamName));
    return NextResponse.json({ leaderboard: result }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("MechNova public leaderboard:", error);
    return NextResponse.json({ error: "Leaderboard is being prepared. Please check again shortly." }, { status: 503 });
  }
}

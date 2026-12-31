import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Leaderboard is not available yet." }, { status: 503 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const [teams, scores, finalists] = await Promise.all([
      sql`SELECT md5(COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text) || '|' || LOWER(TRIM(college))) AS team_id,
        COALESCE(NULLIF(TRIM(team_name), ''), full_name) AS team_name, college, track,
        COUNT(*)::int AS registered_members, MAX(team_size)::int AS declared_team_size
        FROM mechnova_registrations
        GROUP BY COALESCE(NULLIF(LOWER(TRIM(team_name)), ''), 'individual:' || id::text),
          COALESCE(NULLIF(TRIM(team_name), ''), full_name), college, track`,
      sql`SELECT team_id, round_no, total, updated_at FROM mechnova_judging_scores`,
      sql`SELECT team_id, is_finalist FROM mechnova_judging_teams WHERE is_finalist=TRUE`
    ]);
    const result = teams.map((team: any) => {
      const own = scores.filter((score: any) => score.team_id === team.team_id);
      const r0 = own.find((score: any) => score.round_no === 0);
      const r1 = own.find((score: any) => score.round_no === 1);
      const r2 = own.find((score: any) => score.round_no === 2);
      return {
        teamId: team.team_id, teamName: team.team_name, college: team.college, track: team.track,
        members: team.registered_members, round0: r0 ? Number(r0.total) : null,
        round1: r1 ? Number(r1.total) : null, round2: r2 ? Number(r2.total) : null,
        total: own.reduce((sum: number, score: any) => sum + Number(score.total), 0),
        roundsCompleted: own.length,
        finalist: finalists.some((item: any) => item.team_id === team.team_id)
      };
    });
    result.sort((a: any, b: any) => b.total - a.total || a.teamName.localeCompare(b.teamName));
    return NextResponse.json({ leaderboard: result }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("MechNova public leaderboard:", error);
    return NextResponse.json({ error: "Could not load leaderboard." }, { status: 503 });
  }
}

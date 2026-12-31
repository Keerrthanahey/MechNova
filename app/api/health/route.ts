import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  let databaseConnected = false;
  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      await sql`SELECT 1`;
      databaseConnected = true;
    } catch (error) {
      console.error("MechNova database health check failed:", error);
    }
  }

  const emailNotificationsConfigured = Boolean(
    process.env.RESEND_API_KEY &&
    process.env.CONTACT_TO_EMAIL &&
    process.env.CONTACT_FROM_EMAIL
  );

  return NextResponse.json({
    status: databaseConnected ? "ok" : "degraded",
    service: "mechnova-web",
    event: "MechNova 2027",
    readiness: {
      participantRegistration: databaseConnected,
      enquiryStorage: databaseConnected,
      privateAdminAccess: Boolean(process.env.MECHNOVA_ADMIN_TOKEN && process.env.MECHNOVA_JWT_SECRET),\n      judgeRoleConfigured: Boolean(process.env.MECHNOVA_JUDGE_TOKEN),
      enquiryEmailNotifications: emailNotificationsConfigured
    }
  }, { headers: { "Cache-Control": "no-store" } });
}

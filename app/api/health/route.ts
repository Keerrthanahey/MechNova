import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "mechnova-web",
    event: "MechNova 2027",
    readiness: {
      participantRegistration: Boolean(process.env.DATABASE_URL),
      enquiryStorage: Boolean(process.env.DATABASE_URL),
      privateAdminAccess: Boolean(process.env.MECHNOVA_ADMIN_TOKEN),
      enquiryEmailNotifications: Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL && process.env.CONTACT_FROM_EMAIL)
    }
  }, { headers: { "Cache-Control": "no-store" } });
}

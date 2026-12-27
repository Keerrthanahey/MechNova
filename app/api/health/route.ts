import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "mechnova-web",
    event: "MechNova 2027",
    integrations: {
      registrationConfigured: Boolean(process.env.NEXT_PUBLIC_UNSTOP_URL || "https://unstop.com/hackathons/mechnova-new-year-edition-vellore-institute-of-technology-vit-chennai-1894842"),
      enquiryEmailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL && process.env.CONTACT_FROM_EMAIL)
    }
  });
}

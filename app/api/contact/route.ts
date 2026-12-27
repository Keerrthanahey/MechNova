import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedTypes = new Set([
  "General enquiry", "Participant support", "Sponsorship", "Industry partnership",
  "Mentoring or judging", "Technical resources or in-kind support", "Media or outreach"
]);
const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  try {
    const raw = await request.text();
    if (raw.length > 12_000) {
      return NextResponse.json({ error: "Your enquiry is too large. Please shorten the message and try again." }, { status: 413 });
    }
    const body = JSON.parse(raw) as Record<string, unknown>;

    // Honeypot: quietly accept automated submissions without sending email.
    if (clean(body.website, 200)) return NextResponse.json({ ok: true, message: "Your enquiry has been received." });

    const name = clean(body.name, 100);
    const email = clean(body.email, 254).toLowerCase();
    const organisation = clean(body.organisation, 140);
    const phone = clean(body.phone, 30);
    const message = clean(body.message, 3000);
    const requestedType = clean(body.enquiryType, 80);
    const enquiryType = allowedTypes.has(requestedType) ? requestedType : "General enquiry";

    if (name.length < 2 || !emailPattern.test(email) || message.length < 10) {
      return NextResponse.json({ error: "Please enter your name, a valid email address and a message of at least 10 characters." }, { status: 400 });
    }
    if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL || !process.env.CONTACT_FROM_EMAIL) {
      return NextResponse.json({ error: "The enquiry service is not configured yet. Please contact a student coordinator directly." }, { status: 503 });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const result = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL,
      to: process.env.CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `MechNova · ${enquiryType} · ${name}`,
      text: [
        "MECHNOVA 2027 WEBSITE ENQUIRY",
        `Name: ${name}`,
        `Email: ${email}`,
        `Organisation: ${organisation || "Not provided"}`,
        `Phone: ${phone || "Not provided"}`,
        `Enquiry type: ${enquiryType}`,
        "",
        "Message:",
        message
      ].join("\n")
    });

    if (result.error) {
      console.error("MechNova enquiry delivery failed:", result.error);
      return NextResponse.json({ error: "We could not deliver your enquiry. Please try again later or contact a coordinator." }, { status: 502 });
    }

    return NextResponse.json({ ok: true, message: "Your enquiry has been sent to the MechNova organising team." }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch {
    return NextResponse.json({ error: "Invalid request. Please check the form and try again." }, { status: 400 });
  }
}

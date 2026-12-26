import { NextResponse } from "next/server";

export function GET() {
  const target = process.env.NEXT_PUBLIC_UNSTOP_URL;
  if (!target) return NextResponse.json({ error: "Registration link is not configured yet." }, { status: 503 });
  try {
    const url = new URL(target);
    if (url.protocol !== "https:" || !(url.hostname === "unstop.com" || url.hostname.endsWith(".unstop.com"))) throw new Error("Invalid Unstop URL");
    return NextResponse.redirect(url, 302);
  } catch {
    return NextResponse.json({ error: "The configured registration URL is invalid." }, { status: 500 });
  }
}

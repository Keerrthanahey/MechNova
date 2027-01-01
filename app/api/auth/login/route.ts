import { NextRequest, NextResponse } from "next/server";
import { authenticateAccessKey, createSession, sessionCookie } from "@/lib/mechnova-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get("origin") && request.headers.get("origin") !== request.nextUrl.origin) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    const raw = await request.text();
    if (raw.length > 2000) return NextResponse.json({ error: "Invalid sign-in request." }, { status: 413 });
    const body = JSON.parse(raw) as Record<string, unknown>;
    const accessKey = typeof body.accessKey === "string" ? body.accessKey : "";
    const trackId = typeof body.trackId === "string" ? body.trackId : "";
    if (!accessKey || accessKey.length > 512) return NextResponse.json({ error: "Enter your access key." }, { status: 400 });
    if (!process.env.MECHNOVA_JWT_SECRET) return NextResponse.json({ error: "Secure sessions are not configured. Contact the administrator." }, { status: 503 });
    const identity = authenticateAccessKey(accessKey);
    if (identity?.role === "judge" && identity.judgeId !== trackId) return NextResponse.json({ error: "This access key does not match the selected track." }, { status: 403 });
    if (!identity) return NextResponse.json({ error: "The access key is not valid. Ask the administrator for your individual judge key." }, { status: 401 });
    const session = createSession(identity);
    const response = NextResponse.json({ ok: true, role: identity.role, expiresIn: session.maxAge }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(sessionCookie, session.token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict",
      path: "/", maxAge: session.maxAge
    });
    return response;
  } catch (error) {
    console.error("MechNova sign-in failed:", error);
    return NextResponse.json({ error: "Unable to start a secure session." }, { status: 500 });
  }
}

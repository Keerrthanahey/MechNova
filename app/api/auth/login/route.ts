import { NextRequest, NextResponse } from "next/server";
import { authenticateAccessKey, createSession, getJudgeTrack, getTrackForLogin, sessionCookie } from "@/lib/mechnova-auth";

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
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!accessKey || accessKey.length > 512) return NextResponse.json({ error: "Enter your access key." }, { status: 400 });
    if (!process.env.MECHNOVA_JWT_SECRET) return NextResponse.json({ error: "Secure sessions are not configured. Contact the administrator." }, { status: 503 });
    const identity = authenticateAccessKey(accessKey);

    if (!identity) return NextResponse.json({ error: "The access key is not valid. Ask the administrator for your individual judge key." }, { status: 401 });
    if (identity.role === "judge") {
      const selectedTrack = getTrackForLogin(trackId);
      const assignedTrack = getJudgeTrack(identity.judgeId || "");
      if (!selectedTrack || assignedTrack !== selectedTrack) return NextResponse.json({ error: "This access key is not assigned to the selected track." }, { status: 403 });
      if (!email.endsWith("@vitstudent.ac.in")) return NextResponse.json({ error: "Use your official VIT student email address." }, { status: 400 });
      let allowlist: Record<string, string | string[]> = {};
      try { allowlist = JSON.parse(process.env.MECHNOVA_JUDGE_EMAILS || "{}") as Record<string, string | string[]>; } catch { allowlist = {}; }
      const allowed = allowlist[identity.judgeId || ""];
      const emails = Array.isArray(allowed) ? allowed : typeof allowed === "string" ? [allowed] : [];
      if (!emails.map(value => value.trim().toLowerCase()).includes(email)) return NextResponse.json({ error: "This VIT email has not been approved for this judge access key. Contact the organiser." }, { status: 403 });
    }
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

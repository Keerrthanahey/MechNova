import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export type MechNovaRole = "admin" | "judge";
export type MechNovaIdentity = { role: MechNovaRole; judgeId: string | null };
const COOKIE_NAME = "mn_session";
const SESSION_SECONDS = 8 * 60 * 60;
const ISSUER = "mechnova";
const AUDIENCE = "mechnova-judging";

function base64url(value: Buffer | string) { return Buffer.from(value).toString("base64url"); }
function safeEqual(left: string, right: string) {
  const a = Buffer.from(left); const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}
function signingSecret() {
  const secret = process.env.MECHNOVA_JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("MECHNOVA_JWT_SECRET must contain at least 32 characters.");
  return secret;
}
function signature(input: string) { return createHmac("sha256", signingSecret()).update(input).digest("base64url"); }

const DEFAULT_TRACKS: Record<string, string> = {
  "track-01": "Machine Design & Mechanism",
  "track-02": "Thermal & Energy Systems",
  "track-03": "Sustainable Energy and Materials",
  "track-04": "Robotics & Automation",
  "track-05": "Automobile Innovation"
};
export function getJudgeTrack(judgeId: string): string | null {
  try {
    const configured = JSON.parse(process.env.MECHNOVA_JUDGE_TRACKS || "{}") as Record<string, string>;
    const value = configured[judgeId];
    if (typeof value === "string" && Object.values(DEFAULT_TRACKS).includes(value)) return value;
  } catch { /* use original track IDs */ }
  return DEFAULT_TRACKS[judgeId] || null;
}
export function getTrackForLogin(trackId: string): string | null { return DEFAULT_TRACKS[trackId] || null; }

export function authenticateAccessKey(key: string): MechNovaIdentity | null {
  const admin = process.env.MECHNOVA_ADMIN_TOKEN || "";
  if (admin && safeEqual(key, admin)) return { role: "admin", judgeId: null };
  try {
    const configured = JSON.parse(process.env.MECHNOVA_JUDGE_KEYS || "{}") as Record<string, string>;
    for (const [judgeId, token] of Object.entries(configured)) {
      if (/^[a-zA-Z0-9_-]{2,64}$/.test(judgeId) && typeof token === "string" && token.length >= 24 && safeEqual(key, token)) {
        return { role: "judge", judgeId };
      }
    }
  } catch { /* Invalid configuration fails closed for judge logins. */ }
  return null;
}

export function createSession(identity: MechNovaIdentity) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({
    iss: ISSUER, aud: AUDIENCE, sub: identity.role, role: identity.role,
    judgeId: identity.judgeId, iat: now, exp: now + SESSION_SECONDS
  }));
  const input = header + "." + payload;
  return { token: input + "." + signature(input), maxAge: SESSION_SECONDS };
}

export function getSessionIdentity(request: NextRequest): MechNovaIdentity | null {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const expected = signature(parts[0] + "." + parts[1]);
    if (!safeEqual(parts[2], expected)) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
      iss?: string; aud?: string; sub?: string; role?: string; judgeId?: string | null; exp?: number;
    };
    if (payload.iss !== ISSUER || payload.aud !== AUDIENCE || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    if (payload.sub !== payload.role || (payload.role !== "admin" && payload.role !== "judge")) return null;
    if (payload.role === "judge" && (!payload.judgeId || !/^[a-zA-Z0-9_-]{2,64}$/.test(payload.judgeId))) return null;
    return { role: payload.role, judgeId: payload.role === "judge" ? payload.judgeId! : null };
  } catch { return null; }
}
export function getSessionRole(request: NextRequest): MechNovaRole | null { return getSessionIdentity(request)?.role ?? null; }
export function hasRole(request: NextRequest, required: MechNovaRole): boolean {
  const identity = getSessionIdentity(request);
  if (identity?.role === "admin" || (required === "judge" && identity?.role === "judge")) return true;
  const authorization = request.headers.get("authorization") || "";
  const supplied = authorization.toLowerCase().startsWith("bearer ") ? authorization.slice(7).trim() : "";
  const adminToken = process.env.MECHNOVA_ADMIN_TOKEN || "";
  return required === "admin" && Boolean(adminToken && supplied && safeEqual(supplied, adminToken));
}
export function isSameOriginMutation(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}
export const sessionCookie = COOKIE_NAME;

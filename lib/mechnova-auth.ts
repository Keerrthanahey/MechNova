import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export type MechNovaRole = "admin" | "judge";
const COOKIE_NAME = "mn_session";
const SESSION_SECONDS = 8 * 60 * 60;
const ISSUER = "mechnova";
const AUDIENCE = "mechnova-judging";

function base64url(value: Buffer | string) {
  return Buffer.from(value).toString("base64url");
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signingSecret() {
  const secret = process.env.MECHNOVA_JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("MECHNOVA_JWT_SECRET must contain at least 32 characters.");
  return secret;
}

function signature(input: string) {
  return createHmac("sha256", signingSecret()).update(input).digest("base64url");
}

export function authenticateAccessKey(key: string): MechNovaRole | null {
  if (process.env.MECHNOVA_ADMIN_TOKEN && safeEqual(key, process.env.MECHNOVA_ADMIN_TOKEN)) return "admin";
  if (process.env.MECHNOVA_JUDGE_TOKEN && safeEqual(key, process.env.MECHNOVA_JUDGE_TOKEN)) return "judge";
  return null;
}

export function createSession(role: MechNovaRole) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({
    iss: ISSUER,
    aud: AUDIENCE,
    sub: role,
    role,
    iat: now,
    exp: now + SESSION_SECONDS
  }));
  const input = header + "." + payload;
  return { token: input + "." + signature(input), maxAge: SESSION_SECONDS };
}

export function getSessionRole(request: NextRequest): MechNovaRole | null {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const expected = signature(parts[0] + "." + parts[1]);
    if (!safeEqual(parts[2], expected)) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
      iss?: string; aud?: string; sub?: string; role?: string; exp?: number;
    };
    if (payload.iss !== ISSUER || payload.aud !== AUDIENCE || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    if (payload.sub !== payload.role || (payload.role !== "admin" && payload.role !== "judge")) return null;
    return payload.role;
  } catch {
    return null;
  }
}

export function hasRole(request: NextRequest, required: MechNovaRole): boolean {
  const role = getSessionRole(request);
  if (role === "admin" || (required === "judge" && role === "judge")) return true;

  // Keep existing private integrations working during the session rollout.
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

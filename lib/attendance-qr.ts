import { createHmac, timingSafeEqual } from "node:crypto";

// QR tokens carry only an opaque value: "<registrationId>.<signature>".
// The signature is an HMAC of the registration ID using the server secret, so a token
// cannot be forged or altered, and it reveals no name, email, phone or team details.

function secret(): string {
  const value = process.env.MECHNOVA_JWT_SECRET;
  if (!value || value.length < 32) throw new Error("MECHNOVA_JWT_SECRET must contain at least 32 characters.");
  return value;
}

function sign(registrationId: number): string {
  return createHmac("sha256", secret())
    .update("mn27-attendance-qr:" + String(registrationId))
    .digest("base64url")
    .slice(0, 24);
}

export function createAttendanceToken(registrationId: number): string {
  if (!Number.isInteger(registrationId) || registrationId < 1) throw new Error("Invalid registration ID.");
  return `${registrationId}.${sign(registrationId)}`;
}

// Returns the registration ID when the token is genuine, otherwise null.
export function readAttendanceToken(token: unknown): number | null {
  if (typeof token !== "string" || token.length > 80) return null;
  const match = /^([1-9][0-9]{0,15})\.([A-Za-z0-9_-]{24})$/.exec(token.trim());
  if (!match) return null;
  const registrationId = Number(match[1]);
  const expected = Buffer.from(sign(registrationId));
  const supplied = Buffer.from(match[2]);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return registrationId;
}

// @ts-nocheck -- runs under `node --experimental-strip-types` (explicit .ts import paths).
// Run: MECHNOVA_JWT_SECRET=<32+ chars> node --experimental-strip-types scripts/test-attendance-qr.ts
import assert from "node:assert/strict";
import { createAttendanceToken, readAttendanceToken } from "../lib/attendance-qr.ts";

const token = createAttendanceToken(42);
assert.equal(readAttendanceToken(token), 42, "genuine token resolves to its registration");
assert.equal(createAttendanceToken(42), token, "token is stable for the same participant");
assert.notEqual(createAttendanceToken(43), token, "each participant gets a unique token");
assert.ok(!/[A-Za-z]{4,}@|\+91|@/.test(token), "token carries no personal details");

const [id, sig] = token.split(".");
assert.equal(readAttendanceToken(`43.${sig}`), null, "changing the ID invalidates the token");
assert.equal(readAttendanceToken(`${id}.${sig.slice(0, -1)}${sig.endsWith("A") ? "B" : "A"}`), null, "tampered signature rejected");
assert.equal(readAttendanceToken("42"), null, "missing signature rejected");
assert.equal(readAttendanceToken("0.abc"), null, "zero ID rejected");
assert.equal(readAttendanceToken("42.x"), null, "short signature rejected");
assert.equal(readAttendanceToken(undefined), null, "absent token rejected");
assert.equal(readAttendanceToken("a".repeat(100)), null, "oversized input rejected");
console.log("ok - QR token tests passed (7 assertions groups)");

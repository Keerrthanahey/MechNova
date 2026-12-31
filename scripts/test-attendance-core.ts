// @ts-nocheck -- runs under `node --experimental-strip-types`, which needs the explicit .ts import paths.
// Run: node --experimental-strip-types scripts/test-attendance-core.ts
import assert from "node:assert/strict";
import {
  isEventDate, isMarkStatus, isCheckedIn, checkedInAt, isCorrection,
  attendancePercent, clampPage, csvCell, toCsv, likePattern
} from "../lib/attendance-core.ts";

let passed = 0;
const test = (name: string, fn: () => void) => { fn(); passed++; console.log("ok -", name); };

test("only 8 and 9 January 2027 are event dates", () => {
  assert.equal(isEventDate("2027-01-08"), true);
  assert.equal(isEventDate("2027-01-09"), true);
  assert.equal(isEventDate("2027-01-10"), false);
  assert.equal(isEventDate("2026-01-08"), false);
  assert.equal(isEventDate(undefined), false);
});

test("mark statuses are exactly the four allowed values", () => {
  for (const s of ["Present", "Late", "Absent", "Excused"]) assert.equal(isMarkStatus(s), true);
  assert.equal(isMarkStatus("Not yet checked in"), false);
  assert.equal(isMarkStatus("present"), false);
});

test("Present and Late count as checked in; Absent and Excused do not", () => {
  assert.equal(isCheckedIn("Present"), true);
  assert.equal(isCheckedIn("Late"), true);
  assert.equal(isCheckedIn("Absent"), false);
  assert.equal(isCheckedIn("Excused"), false);
  assert.equal(isCheckedIn(null), false);
});

test("check-in time is recorded only for Present or Late", () => {
  const now = new Date("2027-01-08T04:00:00Z");
  assert.equal(checkedInAt("Present", now)?.getTime(), now.getTime());
  assert.equal(checkedInAt("Late", now)?.getTime(), now.getTime());
  assert.equal(checkedInAt("Absent", now), null);
  assert.equal(checkedInAt("Excused", now), null);
});

test("correction means changing an existing different mark", () => {
  assert.equal(isCorrection(null, "Present"), false, "first mark is not a correction");
  assert.equal(isCorrection("Present", "Present"), false, "same mark is not a correction");
  assert.equal(isCorrection("Present", "Absent"), true);
  assert.equal(isCorrection("Late", "Present"), true);
});

test("attendance percent = (present + late) / total, one decimal", () => {
  assert.equal(attendancePercent(0, 0), 0, "no registrations returns 0, not NaN");
  assert.equal(attendancePercent(3, 4), 75);
  assert.equal(attendancePercent(1, 3), 33.3);
  assert.equal(attendancePercent(2, 3), 66.7);
  assert.equal(attendancePercent(189, 189), 100);
});

test("page size is clamped and offsets are correct", () => {
  assert.deepEqual(clampPage(undefined, undefined), { page: 1, pageSize: 50, offset: 0 });
  assert.deepEqual(clampPage(3, 20), { page: 3, pageSize: 20, offset: 40 });
  assert.equal(clampPage(1, 5000).pageSize, 100);
  assert.equal(clampPage(-4, 0).page, 1);
});

test("CSV quotes commas, quotes and newlines", () => {
  assert.equal(csvCell('Anna, "Ace"'), '"Anna, ""Ace"""');
  assert.equal(csvCell("line1\nline2"), '"line1\nline2"');
  assert.equal(csvCell(null), "");
});

test("CSV neutralises spreadsheet formulas", () => {
  assert.equal(csvCell("=1+1"), "'=1+1");
  assert.equal(csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(csvCell("+91 98765"), "'+91 98765");
  assert.equal(csvCell("@sum"), "'@sum");
  assert.equal(csvCell("-x"), "'-x");
  assert.equal(csvCell("normal name"), "normal name");
});

test("CSV document has header and one line per row", () => {
  const out = toCsv(["A", "B"], [["1", "x,y"], ["2", null]]);
  assert.equal(out, 'A,B\r\n1,"x,y"\r\n2,\r\n');
});

test("LIKE search escapes wildcards", () => {
  assert.equal(likePattern("100%"), "%100\\%%");
  assert.equal(likePattern("a_b"), "%a\\_b%");
  assert.equal(likePattern("kumar"), "%kumar%");
});

console.log(`\n${passed} attendance rule tests passed.`);

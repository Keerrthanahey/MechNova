#!/usr/bin/env node
// Imports an Unstop "BasicInfo" registrations export into mechnova_registrations.
//
// Usage:
//   node scripts/import-unstop-registrations.mjs <export.csv>            # dry run (default, no database writes)
//   DATABASE_URL=... node scripts/import-unstop-registrations.mjs <export.csv> --apply
//
// Rules (from the MechNova brief):
// - Preserves the Unstop Team ID in unstop_id.
// - Imports team and participant details; never invents values.
// - Duplicate emails (already on the website or earlier in the file) are skipped, not overwritten.
// - Round 0 status is never written here: judging teams keep the default "Pending" status.
// - Track is not in the Unstop export, so it is left blank for organisers to set.
// - Prints counts only. Names, emails and phone numbers are never printed.

import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.error("Usage: node scripts/import-unstop-registrations.mjs <export.csv> [--apply]");
  process.exit(1);
}

// RFC 4180 CSV parser (handles quoted fields, commas and escaped quotes).
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body.map((cells) => Object.fromEntries(header.map((h, i) => [h.trim(), (cells[i] ?? "").trim()])));
}

const emailOk = (e) => e.indexOf("@") > 0 && e.lastIndexOf(".") > e.indexOf("@") + 1 && !/\s/.test(e);

const records = parseCsv(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
const teams = new Map();
for (const r of records) {
  const id = r["Team ID"];
  if (!id) continue;
  if (!teams.has(id)) teams.set(id, []);
  teams.get(id).push(r);
}

const seenEmails = new Set();
const toInsert = [];
const skipped = { invalid: 0, duplicateInFile: 0, teamTooLarge: 0 };
let incompleteRows = 0;

for (const [teamId, members] of teams) {
  if (members.length > 5) { skipped.teamTooLarge += members.length; continue; }
  const leader = members.find((m) => m["Candidate role"] === "Team Leader") || members[0];
  const teamName = members.find((m) => m["Team Name"])?.["Team Name"] || "";
  const size = members.length;
  const memberNames = members.map((m) => m["Candidate's Name"]).filter(Boolean).join(", ");

  for (const m of members) {
    const email = (m["Candidate's Email"] || "").toLowerCase();
    const name = m["Candidate's Name"] || "";
    const phone = m["Candidate's Mobile"] || "";
    const college = m["Candidate's Organisation"] || "";
    if (!name || !emailOk(email) || !phone || !college || (size > 1 && !teamName)) { skipped.invalid++; continue; }
    if (seenEmails.has(email)) { skipped.duplicateInFile++; continue; }
    seenEmails.add(email);
    const complete = m["Reg. Status"] === "Complete";
    if (!complete) incompleteRows++;
    const isLeader = m === leader;
    toInsert.push({
      full_name: name,
      email,
      phone,
      college,
      year_of_study: m["Year of Graduation"] ? `Graduating ${m["Year of Graduation"]}` : "Not provided",
      participation_type: size === 1 ? "Individual" : isLeader ? "Team Lead" : "Team Member",
      team_name: teamName || null,
      team_size: size,
      track: "",
      team_members: memberNames,
      unstop_id: teamId,
      unstop_confirmed: complete,
    });
  }
}

const teamNameCollisions = (() => {
  const byKey = new Map();
  for (const row of toInsert) {
    if (!row.team_name) continue;
    const key = `${row.team_name.toLowerCase()}|${row.college.toLowerCase()}`;
    if (!byKey.has(key)) byKey.set(key, new Set());
    byKey.get(key).add(row.unstop_id);
  }
  return [...byKey.values()].filter((ids) => ids.size > 1).length;
})();

console.log("Unstop export summary");
console.log(`- Rows in file: ${records.length}`);
console.log(`- Teams (Team IDs): ${teams.size}`);
console.log(`- Rows ready to import: ${toInsert.length}`);
console.log(`- Of those, marked Incomplete on Unstop (imported as unconfirmed): ${incompleteRows}`);
console.log(`- Skipped, missing required field: ${skipped.invalid}`);
console.log(`- Skipped, duplicate email in file: ${skipped.duplicateInFile}`);
console.log(`- Skipped, team larger than 5: ${skipped.teamTooLarge}`);
console.log(`- Team name + college pairs shared by different Team IDs (judging would merge them): ${teamNameCollisions}`);
console.log(`- Track set: 0 (not in the Unstop export; organisers must assign tracks)`);

if (!apply) {
  console.log("\nDry run only. Nothing was written. Re-run with --apply and DATABASE_URL to import.");
  process.exit(0);
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required with --apply.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
let inserted = 0;
let alreadyPresent = 0;
for (const row of toInsert) {
  const result = await sql`INSERT INTO mechnova_registrations
    (full_name,email,phone,college,year_of_study,participation_type,team_name,team_size,track,team_members,unstop_id,unstop_confirmed)
    VALUES (${row.full_name},${row.email},${row.phone},${row.college},${row.year_of_study},${row.participation_type},
      ${row.team_name},${row.team_size},${row.track},${row.team_members},${row.unstop_id},${row.unstop_confirmed})
    ON CONFLICT (email) DO NOTHING
    RETURNING id`;
  if (result.length) inserted++;
  else alreadyPresent++;
}
console.log(`\nImported: ${inserted}. Already present (skipped, not overwritten): ${alreadyPresent}.`);

// Pure attendance rules shared by the API routes and the admin screen.
// No database or framework imports here, so these rules can be tested directly.

export const EVENT_DATES = ["2027-01-08", "2027-01-09"] as const;
export type EventDate = (typeof EVENT_DATES)[number];

export const MARK_STATUSES = ["Present", "Late", "Absent", "Excused"] as const;
export type MarkStatus = (typeof MARK_STATUSES)[number];

export const NOT_CHECKED_IN = "Not yet checked in";
export const FILTER_STATUSES = [...MARK_STATUSES, NOT_CHECKED_IN] as const;

const CHECKED_IN: ReadonlySet<string> = new Set(["Present", "Late"]);

export function isEventDate(value: unknown): value is EventDate {
  return typeof value === "string" && (EVENT_DATES as readonly string[]).includes(value);
}

export function isMarkStatus(value: unknown): value is MarkStatus {
  return typeof value === "string" && (MARK_STATUSES as readonly string[]).includes(value);
}

// Present and Late both count as attended.
export function isCheckedIn(status: string | null | undefined): boolean {
  return Boolean(status && CHECKED_IN.has(status));
}

// Check-in time is recorded only for Present or Late.
export function checkedInAt(status: MarkStatus, now: Date): Date | null {
  return CHECKED_IN.has(status) ? now : null;
}

// A correction changes a participant who already has a different mark for that day.
export function isCorrection(existing: string | null | undefined, next: MarkStatus): boolean {
  return Boolean(existing) && existing !== next;
}

// Attendance % = (Present + Late) / total registered, to one decimal place.
// Excused and Absent count against attendance; a zero total returns 0.
export function attendancePercent(attended: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Math.round((attended / total) * 1000) / 10;
}

export function clampPage(page: unknown, pageSize: unknown): { page: number; pageSize: number; offset: number } {
  const p = Math.max(1, Math.floor(Number(page) || 1));
  const size = Math.min(100, Math.max(1, Math.floor(Number(pageSize) || 50)));
  return { page: p, pageSize: size, offset: (p - 1) * size };
}

// Escapes one CSV cell. Values starting with = + - @ or a tab/CR are prefixed with an
// apostrophe so spreadsheet apps do not run them as formulas.
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  if (/[",\n\r]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"';
  return text;
}

export function toCsv(headers: readonly string[], rows: ReadonlyArray<ReadonlyArray<unknown>>): string {
  const lines = [headers.map(csvCell).join(",")];
  for (const row of rows) lines.push(row.map(csvCell).join(","));
  return lines.join("\r\n") + "\r\n";
}

// Escapes LIKE wildcards so a search for "100%" or "a_b" matches literally.
export function likePattern(term: string): string {
  return "%" + term.replace(/[\\%_]/g, (ch) => "\\" + ch) + "%";
}

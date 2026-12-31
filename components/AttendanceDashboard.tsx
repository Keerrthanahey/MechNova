"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LockKeyhole, Download } from "lucide-react";

type Day = "2027-01-08" | "2027-01-09";
type Mark = "Present" | "Late" | "Absent" | "Excused";
type View = "participants" | "teams";

const DAYS: { date: Day; label: string }[] = [
  { date: "2027-01-08", label: "DAY 1 · 8 JAN 2027" },
  { date: "2027-01-09", label: "DAY 2 · 9 JAN 2027" }
];
const MARKS: Mark[] = ["Present", "Late", "Absent", "Excused"];
const FILTERS = ["all", ...MARKS, "Not yet checked in"];
const PAGE_SIZE = 50;

type Summary = {
  total: number; present: number; late: number; absent: number; excused: number;
  notCheckedIn: number; attendancePercent: number;
};
type Participant = {
  id: number; full_name: string; email: string; phone: string; college: string;
  team_name: string | null; team_size: number; participation_type: string; track: string;
  team_members: string | null; unstop_id: string | null; unstop_confirmed: boolean;
  status: Mark | null; checked_in_at: string | null; marked_by: string | null; notes: string | null;
};
type TeamRow = {
  teamKey: string; teamName: string | null; unstopId: string | null; members: number;
  present: number; late: number; absent: number; excused: number; notCheckedIn: number;
  attendancePercent: number;
};

const timeFormat = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true });

export default function AttendanceDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [accessKey, setAccessKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [day, setDay] = useState<Day>("2027-01-08");
  const [view, setView] = useState<View>("participants");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [reg, setReg] = useState("all");
  const [page, setPage] = useState(1);

  const [summary, setSummary] = useState<Summary | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const scanRef = useRef<{ stop: () => void } | null>(null);

  // Debounce the search box so each keystroke does not trigger a request.
  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ date: day, view, q: query, status, reg, page: String(page), pageSize: String(PAGE_SIZE) });
      const response = await fetch(`/api/attendance?${params}`, { cache: "no-store" });
      if (response.status === 401) { setAuthenticated(false); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load attendance.");
      setAuthenticated(true);
      setSummary(data.summary);
      setTotal(data.total);
      if (view === "teams") setTeams(data.teams);
      else setParticipants(data.participants);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load attendance.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authenticated !== false) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, view, query, status, reg, page, authenticated]);

  // Live statistics: refresh the day summary every 20 seconds while the admin is signed in.
  useEffect(() => {
    if (!authenticated) return;
    const id = setInterval(() => { void load(); }, 20000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, day, view, query, status, reg, page]);

  useEffect(() => () => scanRef.current?.stop(), []);

  async function checkInWithToken(token: string, correction = false) {
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "qr", token: token.trim(), date: day, correction })
      });
      const data = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (response.status === 409 && data.currentStatus && !correction) {
        if (window.confirm(`${data.name || "This participant"} is marked ${data.currentStatus} for this day. Change to Present?`)) {
          return checkInWithToken(token, true);
        }
        return;
      }
      if (response.status === 409 && data.alreadyCheckedIn) {
        setError(`${data.name || "This participant"} is already checked in for this day.`);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not record check-in.");
      setMessage(`${data.name} checked in${data.team ? " · " + data.team : ""}.`);
      setManualToken("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not record check-in.");
    }
  }

  async function startCamera() {
    setError("");
    const Detector = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (s: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setError("Camera scanning is not available in this browser. Type the QR token below instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const video = videoRef.current;
      if (!video) throw new Error("Camera view is not ready.");
      video.srcObject = stream;
      await video.play();
      const detector = new Detector({ formats: ["qr_code"] });
      let busy = false;
      const timer = setInterval(async () => {
        if (busy || video.readyState < 2) return;
        busy = true;
        try {
          const codes = await detector.detect(video);
          if (codes.length) {
            const token = codes[0].rawValue;
            stop();
            await checkInWithToken(token);
          }
        } catch { /* keep scanning */ } finally { busy = false; }
      }, 400);
      const stop = () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        setScanOpen(false);
        scanRef.current = null;
      };
      scanRef.current = { stop };
      setScanOpen(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open the camera.");
    }
  }

  function stopCamera() { scanRef.current?.stop(); }

  async function signIn() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessKey })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      if (data.role !== "admin") {
        await fetch("/api/auth/logout", { method: "POST" });
        throw new Error("Attendance is available to administrators only.");
      }
      setAccessKey("");
      setAuthenticated(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function mark(row: Participant, next: Mark) {
    const isCorrection = Boolean(row.status) && row.status !== next;
    if (isCorrection && !window.confirm(`Change ${row.full_name} from ${row.status} to ${next} for this day?`)) return;
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: row.id, date: day, status: next, correction: isCorrection })
      });
      const data = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error(data.error || "Could not save attendance.");
      setMessage(`${row.full_name}: marked ${next}.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save attendance.");
    }
  }

  async function logout() {
    try { await fetch("/api/auth/logout", { method: "POST" }); } finally {
      setAuthenticated(false); setParticipants([]); setTeams([]); setSummary(null);
    }
  }

  if (authenticated === false || authenticated === null) {
    return (
      <main className="mn-judge-shell">
        <section className="mn-judge-login">
          <div className="mn-judge-brand">MN<span>/</span>27 <small>ATTENDANCE DESK</small></div>
          <LockKeyhole size={30} />
          <h1>ADMIN<br /><em>ACCESS.</em></h1>
          <p>Attendance is for administrators only. Judges cannot open this page.</p>
          <form onSubmit={(e) => { e.preventDefault(); void signIn(); }}>
            <label>ADMINISTRATOR ACCESS KEY</label>
            <input type="password" value={accessKey} onChange={(e) => setAccessKey(e.target.value)} required autoComplete="current-password" />
            <button disabled={busy || !accessKey}>{busy ? "VERIFYING..." : "OPEN ATTENDANCE"}</button>
          </form>
          {error && <p className="mn-judge-error">{error}</p>}
        </section>
      </main>
    );
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const exportUrl = `/api/attendance/export?date=${day}`;

  return (
    <main className="mn-judge-shell mn-att">
      <header className="mn-judge-header">
        <Link href="/" className="mn-judge-brand">MN<span>/</span>27 <small>ATTENDANCE</small></Link>
        <div>
          <Link href="/judge">JUDGING DESK</Link>
          <button onClick={() => void logout()}>LOG OUT</button>
        </div>
      </header>

      <section className="mn-judge-title">
        <div>
          <span>ASME VIT CHENNAI · ADMIN</span>
          <h1>ATTENDANCE <em>CONTROL.</em></h1>
          <p>Attendance is recorded separately for each event day. Corrections ask for confirmation and keep the audit trail.</p>
        </div>
      </section>

      <div className="mn-judge-round-tabs" role="tablist" aria-label="Event day">
        {DAYS.map((d) => (
          <button key={d.date} role="tab" aria-selected={day === d.date} className={day === d.date ? "active" : ""}
            onClick={() => { setDay(d.date); setPage(1); }}>{d.label}</button>
        ))}
      </div>

      {summary && (
        <section className="mn-att-kpis" aria-label="Day summary">
          <div><b>{summary.total}</b><span>REGISTERED</span></div>
          <div><b>{summary.present}</b><span>PRESENT</span></div>
          <div><b>{summary.late}</b><span>LATE</span></div>
          <div><b>{summary.absent}</b><span>ABSENT</span></div>
          <div><b>{summary.excused}</b><span>EXCUSED</span></div>
          <div><b>{summary.notCheckedIn}</b><span>NOT YET CHECKED IN</span></div>
          <div><b>{summary.attendancePercent}%</b><span>ATTENDANCE</span></div>
        </section>
      )}
      <p className="mn-att-note">Attendance % = (Present + Late) ÷ all registered participants for the day, including incomplete Unstop registrations.</p>

      <div className="mn-att-toolbar">
        <div className="mn-att-tabs" role="tablist" aria-label="View">
          <button role="tab" aria-selected={view === "participants"} className={view === "participants" ? "active" : ""} onClick={() => { setView("participants"); setPage(1); }}>PARTICIPANTS</button>
          <button role="tab" aria-selected={view === "teams"} className={view === "teams" ? "active" : ""} onClick={() => { setView("teams"); setPage(1); }}>TEAMS</button>
        </div>
        <div className="mn-att-actions">
          <Link href="/attendance/qr">QR CARDS</Link>
          <a className="mn-att-export" href={exportUrl} download><Download size={15} /> EXPORT CSV</a>
        </div>
      </div>

      <section className="mn-att-scan" aria-label="QR check-in">
        <div>
          <strong>QR CHECK-IN · {day === "2027-01-08" ? "DAY 1" : "DAY 2"}</strong>
          <small>Scan a participant&apos;s QR card with this phone&apos;s camera, or type the token. Each scan records the check-in time and your admin identity.</small>
        </div>
        {scanOpen ? (
          <div className="mn-att-camera">
            <video ref={videoRef} playsInline muted aria-label="Camera preview" />
            <button type="button" onClick={stopCamera}>CLOSE CAMERA</button>
          </div>
        ) : (
          <button type="button" className="mn-att-scanbtn" onClick={() => void startCamera()}>SCAN WITH CAMERA</button>
        )}
        <form className="mn-att-manual" onSubmit={(e) => { e.preventDefault(); if (manualToken.trim()) void checkInWithToken(manualToken); }}>
          <label>TOKEN
            <input value={manualToken} onChange={(e) => setManualToken(e.target.value)} placeholder="e.g. 42.AbC…" autoComplete="off" spellCheck={false} />
          </label>
          <button disabled={!manualToken.trim()}>CHECK IN</button>
        </form>
      </section>

      <div className="mn-att-filters">
        <label>SEARCH
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email, phone, team or Unstop ID" />
        </label>
        {view === "participants" && (
          <label>STATUS
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {FILTERS.map((f) => <option key={f} value={f}>{f === "all" ? "All statuses" : f}</option>)}
            </select>
          </label>
        )}
        <label>REGISTRATION
          <select value={reg} onChange={(e) => { setReg(e.target.value); setPage(1); }}>
            <option value="all">All registrations</option>
            <option value="complete">Complete on Unstop</option>
            <option value="incomplete">Incomplete on Unstop</option>
          </select>
        </label>
      </div>

      {message && <p className="mn-judge-success">{message}</p>}
      {error && <p className="mn-judge-error" role="alert">{error}</p>}
      {loading && <p className="mn-att-note">Loading…</p>}

      {view === "participants" ? (
        <div className="mn-att-table-wrap">
          <table className="mn-att-table">
            <thead>
              <tr>
                <th>PARTICIPANT</th><th>TEAM</th><th>CONTACT</th><th>STATUS</th><th>CHECK-IN</th><th>MARK</th>
              </tr>
            </thead>
            <tbody>
              {participants.length === 0 && (
                <tr><td colSpan={6} className="mn-att-empty">No participants match these filters.</td></tr>
              )}
              {participants.map((p) => (
                <tr key={p.id}>
                  <td data-label="Participant">
                    <strong>{p.full_name}</strong>
                    <small>{p.participation_type} · {p.college}</small>
                    {!p.unstop_confirmed && <span className="mn-att-tag">INCOMPLETE</span>}
                  </td>
                  <td data-label="Team">
                    {p.team_name || "Individual"}
                    <small>{p.unstop_id ? `Unstop ${p.unstop_id}` : "No Unstop ID"} · {p.team_size} member{p.team_size === 1 ? "" : "s"}</small>
                  </td>
                  <td data-label="Contact"><small>{p.email}</small><small>{p.phone}</small></td>
                  <td data-label="Status"><span className={`mn-att-pill ${p.status ? p.status.toLowerCase() : "none"}`}>{p.status || "Not yet checked in"}</span></td>
                  <td data-label="Check-in">{p.checked_in_at ? timeFormat.format(new Date(p.checked_in_at)) + " IST" : "—"}</td>
                  <td data-label="Mark">
                    <div className="mn-att-marks">
                      {MARKS.map((m) => (
                        <button key={m} className={p.status === m ? "current" : ""} aria-pressed={p.status === m}
                          onClick={() => void mark(p, m)} disabled={p.status === m}>{m}</button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mn-att-table-wrap">
          <table className="mn-att-table">
            <thead>
              <tr><th>TEAM</th><th>UNSTOP ID</th><th>MEMBERS</th><th>PRESENT</th><th>LATE</th><th>ABSENT</th><th>EXCUSED</th><th>NOT CHECKED IN</th><th>ATTENDANCE</th></tr>
            </thead>
            <tbody>
              {teams.length === 0 && <tr><td colSpan={9} className="mn-att-empty">No teams match these filters.</td></tr>}
              {teams.map((t) => (
                <tr key={t.teamKey}>
                  <td data-label="Team">{t.teamName || "Individual"}</td>
                  <td data-label="Unstop ID">{t.unstopId || "—"}</td>
                  <td data-label="Members">{t.members}</td>
                  <td data-label="Present">{t.present}</td>
                  <td data-label="Late">{t.late}</td>
                  <td data-label="Absent">{t.absent}</td>
                  <td data-label="Excused">{t.excused}</td>
                  <td data-label="Not checked in">{t.notCheckedIn}</td>
                  <td data-label="Attendance">{t.attendancePercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <nav className="mn-att-pager" aria-label="Pagination">
        <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>PREVIOUS</button>
        <span>PAGE {page} OF {pages} · {total} {view === "teams" ? "TEAMS" : "PARTICIPANTS"}</span>
        <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>NEXT</button>
      </nav>
    </main>
  );
}

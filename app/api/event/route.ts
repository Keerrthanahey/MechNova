import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    name: "MechNova: New Year Edition",
    description: "14-hour hybrid mechanical, robotics and smart-systems hackathon",
    dates: ["2027-01-08", "2027-01-09"],
    organiser: "American Society of Mechanical Engineers – VIT Chennai Student Section (ASME VITC)",
    institution: "Vellore Institute of Technology (VIT), Chennai",
    format: "14-hour hybrid hackathon · 7 scheduled hours per day · 9:00 AM–4:00 PM on 8 and 9 January · mandatory offline finale",
    durationHours: 14,
    dailySchedule: { start: "09:00", end: "16:00", scheduledHoursPerDay: 7, days: 2, timezone: "Asia/Kolkata" },
    registrationFeeINR: 0,
    eligibility: "Undergraduate and postgraduate students from all colleges and universities",
    teamSize: { minimum: 1, maximum: 5 },
    tracks: [
      "Machine Design & Mechanisms",
      "Thermal & Energy Systems",
      "Sustainable Energy & Materials",
      "Robotics & Automation",
      "Automobile Innovation"
    ],
    problemStatements: "No fixed problem statements. Open innovation within one chosen track; teams define their own problem and solution.",
    rounds: [
      {
        number: 0,
        title: "Online PPT/PDF shortlisting",
        mandatory: true,
        platform: "Email instructions",
        details: "Submit chosen track, identified problem, concept and proposed methodology. Only shortlisted teams advance."
      },
      {
        number: 1,
        title: "Hybrid build phase",
        date: "2027-01-08",
        details: "Remote participation permitted. Optional campus reporting at AB3 classrooms 201, 301 and 401, VIT Chennai."
      },
      {
        number: 2,
        title: "GitHub checkpoint submissions",
        platform: "Email instructions",
        details: "Maintain a public GitHub repository and submit its link at scheduled checkpoints. Exact timings and judging criteria will be emailed to shortlisted teams."
      },
      {
        number: 3,
        title: "Final review and live demonstration",
        date: "2027-01-09",
        mandatory: true,
        mode: "Strictly offline",
        venue: "Kamaraj Auditorium, VIT Chennai",
        absencePolicy: "Shortlisted teams absent from the in-person final evaluation are disqualified."
      }
    ],
    campusHours: { start: "09:00", end: "16:00", timezone: "Asia/Kolkata", note: "Scheduled on-campus hours; campus overnight stay is prohibited." },
    venues: {
      day1: { date: "2027-01-08", name: "AB3 classrooms 201, 301 and 401, VIT Chennai", attendance: "Optional; hybrid build phase" },
      day2: { date: "2027-01-09", name: "Kamaraj Auditorium, VIT Chennai", attendance: "Mandatory offline finale for shortlisted teams" }
    },
    toolsPolicy: {
      software: "Any software or simulation tools may be used, including SolidWorks, ANSYS, Fusion 360, MATLAB, Python and AI-based engineering tools.",
      hardware: "Bring your own hardware, components, microcontrollers, fabrication tools and licensed software. Organisers do not provide these."
    },
    guidelines: [
      "No overnight stay on the VIT Chennai campus.",
      "Participants arrange their own travel and accommodation; organisers do not provide accommodation or meals.",
      "VIT participants will not be provided On Duty (OD); check attendance and academic schedules before registering."
    ],
    prizes: "Prizes and certificates will be announced soon.",
    registrationPlatform: "MechNova website",
    registrationUrl: "https://mechnova-asme.vercel.app/register"
  }, { headers: { "Cache-Control": "public, max-age=300" } });
}

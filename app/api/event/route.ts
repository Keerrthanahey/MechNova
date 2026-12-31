import { NextResponse } from "next/server";
import { REGISTRATION_URL } from "@/lib/site";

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
      { number: 0, title: "Idea submission", marks: 20, date: "2027-01-08", details: "PPT-only submission. Rubric: problem identification and understanding (5), originality and innovation (5), proposed solution and technical concept (5), clarity of idea and PPT presentation (5)." },
      { number: 1, title: "Simulation & software development", marks: 30, date: "2027-01-08", deadline: "End of Day 1", details: "Submit CAD, simulation, calculations or software implementation. Rubric: implementation (10), engineering analysis and accuracy (8), design development and functionality (5), interpretation and validation (4), documentation (3)." },
      { number: 2, title: "Final build & presentation", marks: 50, date: "2027-01-09", venue: "Kamaraj Auditorium, VIT Chennai", details: "Present a hardware model and demonstration, or a technically grounded business model if hardware is not feasible. Rubric: solution completeness (10), technical feasibility (10), demo/business model quality (10), testing/market feasibility (8), innovation and application (7), presentation and jury interaction (5)." }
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
    registrationUrl: REGISTRATION_URL
  }, { headers: { "Cache-Control": "public, max-age=300" } });
}

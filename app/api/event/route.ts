import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    name: "MechNova 2027 – The Engineering Hackathon",
    edition: "New Year Edition",
    dates: ["2027-01-08", "2027-01-09"],
    schedule: { start: "09:00", end: "16:00", timezone: "Asia/Kolkata", days: 2 },
    overnightStay: false,
    format: "Hybrid",
    organiser: "ASME VIT Chennai Student Section",
    venue: {
      campus: "VIT Chennai",
      day1: { date: "2027-01-08", name: "AB3", rooms: ["201", "301", "401"] },
      day2: { date: "2027-01-09", name: "Kamaraj Auditorium" }
    },
    eligibility: "Open to students from all colleges",
    teamSize: { minimum: 1, maximum: 5 },
    tracks: [
      "Machine Design & Mechanisms",
      "Thermal & Energy Systems",
      "Sustainable Energy & Materials",
      "Robotics & Automation",
      "Automobile Innovation"
    ],
    stages: [
      "Problem understanding and definition",
      "Concept development and constraint analysis",
      "Final presentation and jury review"
    ],
    registrationPlatform: "Unstop",
    registrationUrl: process.env.NEXT_PUBLIC_UNSTOP_URL || "https://unstop.com/hackathons/mechnova-new-year-edition-vellore-institute-of-technology-vit-chennai-1894842"
  });
}

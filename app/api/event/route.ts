import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    name: "MechNova – A 24-Hour Hybrid Hackathon (New Year Edition)",
    dates: ["2027-01-08", "2027-01-09"],
    duration: "24 hours",
    venue: "VIT Chennai",
    format: "Hybrid",
    organiser: "ASME VIT Chennai Student Section",
    tracks: [
      "Machine Design & Mechanisms",
      "Thermal & Energy Systems",
      "Sustainable Energy & Materials",
      "Robotics & Automation",
      "Automobile Innovation"
    ],
    rounds: [
      "Online idea submission through Unstop",
      "Problem statement",
      "Constraint analysis",
      "Final jury evaluation"
    ],
    registrationUrl: process.env.NEXT_PUBLIC_UNSTOP_URL || null
  });
}

import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    name: "MechNova – A 24-Hour Hybrid Hackathon (New Year Edition)",
    dates: ["2027-01-08", "2027-01-09"],
    timings: "09:00–16:00",
    venue: "VIT Chennai",
    format: "Hybrid",
    tracks: ["Machine Design & Mechanisms", "Thermal & Energy Systems", "Sustainable Energy & Materials", "Robotics & Automation", "Automobile Innovation"],
    rounds: ["Online PPT submission through Unstop", "Problem Statement round", "Problem Statement + constraint analysis", "Final evaluation by jury and judges"],
    registrationUrl: process.env.NEXT_PUBLIC_UNSTOP_URL || null,
  });
}

import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ status: "ok", service: "mechnova-web", event: "MechNova 2027" });
}

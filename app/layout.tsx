import type { Metadata } from "next";
import "./globals.css";
import "./cyber-industrial.css";
import "./judging.css";
import "./mechnova-overrides.css";
import "./mechnova-design-system.css";
import SmoothScroll from "@/components/SmoothScroll";
import PageCursor from "@/components/PageCursor";
import PageMotion from "@/components/PageMotion";

export const metadata: Metadata = {
  title: "MechNova 2027 | Think It. Engineer It. Make It Work.",
  description: "MechNova: New Year Edition is a 14-hour hybrid mechanical, robotics and smart-systems hackathon with sessions from 9:00 AM to 4:00 PM on both days organised by ASME VIT Chennai Student Section on 8–9 January 2027, with a mandatory offline finale at Kamaraj Auditorium.",
  keywords: ["MechNova", "VIT Chennai", "ASME", "Engineering Hackathon", "Mechanical Engineering", "2027"],
  openGraph: {
    title: "MechNova 2027",
    description: "Two days of engineering thinking at VIT Chennai · 8–9 January 2027.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SmoothScroll /><PageCursor /><PageMotion />{children}</body></html>;
}

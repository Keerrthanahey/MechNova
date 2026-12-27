import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "MechNova 2027 | Think It. Engineer It. Make It Work.",
  description: "MechNova is an inter-college engineering hackathon hosted by the ASME VIT Chennai Student Section on 8–9 January 2027.",
  keywords: ["MechNova", "VIT Chennai", "ASME", "Engineering Hackathon", "Mechanical Engineering", "2027"],
  openGraph: {
    title: "MechNova 2027",
    description: "Two days of engineering thinking at VIT Chennai · 8–9 January 2027.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SmoothScroll />{children}</body></html>;
}

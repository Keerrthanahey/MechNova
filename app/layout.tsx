import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import CustomCursor from "@/components/CustomCursor";

export const metadata: Metadata = {
  title: "MechNova 2027 | Build. Solve. Engineer.",
  description: "MechNova is a 14-hour inter-college engineering hackathon hosted by ASME VIT Chennai on 8–9 January 2027.",
  keywords: ["MechNova", "VIT Chennai", "ASME", "Engineering Hackathon", "2027"],
  openGraph: { title: "MechNova 2027", description: "A 14-hour engineering hackathon at VIT Chennai · 8–9 January 2027", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SmoothScroll /><CustomCursor />{children}</body></html>;
}

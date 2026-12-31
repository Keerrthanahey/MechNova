"use client";

import Tilt from "react-parallax-tilt";
import { useEffect, useState, type ReactNode } from "react";

// 3D tilt for hover-capable mouse pointers only. Off for touch devices and reduced motion.
// Enabled after mount so the server-rendered HTML matches the first client render.
export default function TiltCard({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduce);
  }, []);
  return (
    <Tilt tiltEnable={enabled} tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={false}
      scale={1.012} transitionSpeed={900} perspective={1200} className="mn27-tilt">
      {children}
    </Tilt>
  );
}

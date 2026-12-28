"use client";

import dynamic from "next/dynamic";
import ParticleField from "./ParticleField";

const MechanicalScene = dynamic(() => import("./MechanicalScene"), { ssr: false, loading: () => null });

export default function PageExperience() {
  return <div className="mn-page-visual-layer" aria-hidden="true"><ParticleField/><MechanicalScene/></div>;
}

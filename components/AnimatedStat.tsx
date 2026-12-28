"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";

export default function AnimatedStat({ value, className = "" }: { value: string; className?: string }) {
  const numeric = Number.parseInt(value, 10);
  const isNumeric = Number.isFinite(numeric);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const count = useMotionValue(0);
  const formatted = useTransform(count, (latest) => {
    const current = Math.round(latest);
    if (value.includes("—")) return String(current).padStart(2, "0") + "—" + value.split("—")[1];
    return String(current).padStart(value.length, "0");
  });

  useEffect(() => {
    if (!inView || !isNumeric) return;
    const controls = animate(count, numeric, { duration: 1.15, ease: [0.22, 1, 0.36, 1] });
    return controls.stop;
  }, [inView, isNumeric, numeric, count]);

  if (!isNumeric) return <span className={className}>{value}</span>;
  return <motion.span ref={ref} className={className}>{formatted}</motion.span>;
}

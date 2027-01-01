"use client";

import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.7 });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    if (!visible) return;
    const controls = animate(count, value, { duration: 1.35, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [visible, count, value]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
}

const metrics = [
  { value: 2, suffix: "", label: "EVENT DAYS", note: "08—09 JAN 2027" },
  { value: 14, suffix: "H", label: "TOTAL EVENT HOURS", note: "7 HOURS EACH DAY" },
  { value: 5, suffix: "", label: "ENGINEERING TRACKS", note: "FIVE TECHNICAL DOMAINS" },
  { value: 3, suffix: "", label: "SCORING ROUNDS", note: "20 + 30 + 50 MARKS" },
];

export default function EventMetrics() {
  return (
    <div className="mn27-metrics" aria-label="MechNova event facts">
      {metrics.map((metric, index) => (
        <motion.article
          key={metric.label}
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.62, ease: "easeOut", delay: index * 0.08 }}
        >
          <strong><CountUp value={metric.value} />{metric.suffix}</strong>
          <span>{metric.label}</span>
          <small>{metric.note}</small>
        </motion.article>
      ))}
    </div>
  );
}

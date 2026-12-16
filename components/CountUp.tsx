"use client";

import { useEffect, useState } from "react";

export function CountUp({ value }: { value: string }) {
  const match = value.match(/^(\d+)/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? value.slice(match[1].length) : "";
  const [n, setN] = useState(target ?? 0);

  useEffect(() => {
    if (target == null) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setN(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  if (target == null) return <>{value}</>;
  return <>{n}{suffix}</>;
}

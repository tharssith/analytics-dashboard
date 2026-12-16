"use client";

import { useEffect, useRef, useState } from "react";
import { easeOut, useReducedMotion } from "@/lib/motion";

function parseDisplay(display: string): { prefix: string; value: number; suffix: string; digits: number } | null {
  const match = display.match(/^([^0-9\-+]*)([-+]?\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const raw = match[2].replace(/,/g, "");
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  const decimals = raw.includes(".") ? (raw.split(".")[1]?.length ?? 0) : 0;
  return { prefix: match[1], value, suffix: match[3], digits: decimals };
}

function formatLike(parsed: NonNullable<ReturnType<typeof parseDisplay>>, current: number): string {
  return `${parsed.prefix}${current.toLocaleString("en-US", {
    maximumFractionDigits: parsed.digits,
    minimumFractionDigits: parsed.digits,
  })}${parsed.suffix}`;
}

export function CountUp({
  display,
  className = "",
}: {
  display: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [text, setText] = useState(display);
  const started = useRef(false);

  useEffect(() => {
    const parsed = parseDisplay(display);
    if (!parsed || reduced || started.current) return;
    started.current = true;
    const target = parsed.value;
    const t0 = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / 600);
      setText(formatLike(parsed, target * easeOut(t)));
      if (t < 1) frame = requestAnimationFrame(tick);
      else setText(display);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [display, reduced]);

  return <span className={className}>{text}</span>;
}

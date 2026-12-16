"use client";

import { ChevronDown } from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { LogoMark } from "@/components/brand/Logo";
import { CountUp } from "@/components/motion/CountUp";
import { StatusDot } from "@/components/ui/StatusDot";
import { useChartPalette } from "@/lib/theme-colors";
import { useReducedMotion } from "@/lib/motion";
import type { KpiTileModel, RagStatus } from "@/lib/types";

const STROKE_KEY: Record<RagStatus | "neutral", keyof ReturnType<typeof useChartPalette>> = {
  green: "good",
  amber: "warn",
  red: "bad",
  neutral: "muted",
};

export function KpiTile({
  tile,
  expanded,
  onToggle,
  usedRowCount,
  sourceRowCount,
}: {
  tile: KpiTileModel;
  expanded: boolean;
  onToggle: () => void;
  usedRowCount?: number;
  sourceRowCount?: number;
}) {
  const palette = useChartPalette();
  const reduced = useReducedMotion();
  const stroke = palette[STROKE_KEY[tile.status]];
  const deltaClass =
    tile.status === "green"
      ? "text-good"
      : tile.status === "red"
        ? "text-bad"
        : tile.status === "amber"
          ? "text-warn"
          : "text-muted";

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusDot status={tile.status} />
          <p className="text-sm font-medium text-muted">{tile.label}</p>
        </div>
        <ChevronDown
          size={16}
          className={`text-muted transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </div>

      <div>
        <p
          className="text-[32px] font-semibold leading-none tracking-tight text-foreground tabular-nums"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <CountUp display={tile.display} />
        </p>
        <p className={`mt-2 text-sm ${deltaClass}`}>{tile.context}</p>
      </div>

      <div className="h-10 min-w-0 rounded-lg bg-track/60">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={tile.sparkline} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
            <Line
              type="monotone"
              dataKey="value"
              stroke={stroke}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={!reduced}
              animationDuration={700}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {usedRowCount != null && sourceRowCount != null ? (
        <div className="mt-1 flex items-center gap-2 border-t border-border pt-3 text-xs text-muted">
          <LogoMark size={16} />
          <span>
            {usedRowCount.toLocaleString("en-US")} of {sourceRowCount.toLocaleString("en-US")} rows used
          </span>
        </div>
      ) : null}
    </>
  );

  return (
    <button
      type="button"
      className="btn-press flex w-full min-w-0 flex-col gap-3 p-0 text-left"
      onClick={onToggle}
      aria-expanded={expanded}
    >
      {body}
    </button>
  );
}

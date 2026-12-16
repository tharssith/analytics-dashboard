"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import type { GenericPoint } from "@/lib/dataset";
import { useReducedMotion } from "@/lib/motion";
import { useChartPalette } from "@/lib/theme-colors";

export function GenericTrendChart({
  title,
  points,
  selected = false,
  onInspect,
}: {
  title: string;
  points: GenericPoint[];
  selected?: boolean;
  onInspect?: () => void;
}) {
  const palette = useChartPalette();
  const reduced = useReducedMotion();

  if (points.length < 2) {
    return (
      <div className="card-hover flex h-72 items-center justify-center rounded-2xl border border-border bg-surface p-5 text-sm text-muted">
        Need a date column and at least two periods to draw a trend.
      </div>
    );
  }
  const lastIndex = points.length - 1;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onInspect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onInspect?.();
      }}
      className={`card-hover w-full rounded-2xl border bg-surface p-5 text-left ${
        selected ? "border-accent" : "border-border"
      }`}
    >
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-[11px] text-muted">Click for a second opinion on this trend.</p>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={palette.border} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: palette.muted, fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: palette.border }}
            />
            <YAxis
              tick={{ fill: palette.muted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip
              contentStyle={{
                background: palette.surface,
                border: `1px solid ${palette.border}`,
                borderRadius: 10,
                color: palette.text,
                fontSize: 12,
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={palette.accent}
              strokeWidth={2}
              isAnimationActive={!reduced}
              animationDuration={700}
              animationEasing="ease-out"
              dot={(props) => {
                const { cx, cy, index, key } = props;
                if (index !== lastIndex || cx == null || cy == null) return <g key={key} />;
                return <circle key={key} cx={cx} cy={cy} r={4} fill={palette.spark} />;
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function GenericBreakdownChart({
  title,
  points,
  selected = false,
  onInspect,
}: {
  title: string;
  points: GenericPoint[];
  selected?: boolean;
  onInspect?: () => void;
}) {
  const palette = useChartPalette();
  const reduced = useReducedMotion();

  if (points.length === 0) {
    return (
      <Card className="flex h-72 items-center justify-center p-5 text-sm text-muted">
        Pick a category column to see a breakdown.
      </Card>
    );
  }
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onInspect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onInspect?.();
      }}
      className={`card-hover w-full rounded-2xl border bg-surface p-5 text-left ${
        selected ? "border-accent" : "border-border"
      }`}
    >
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-[11px] text-muted">Click for a second opinion on this breakdown.</p>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} layout="vertical" margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
            <CartesianGrid stroke={palette.border} horizontal={false} />
            <XAxis type="number" tick={{ fill: palette.muted, fontSize: 11 }} />
            <YAxis
              type="category"
              dataKey="label"
              width={88}
              tick={{ fill: palette.muted, fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                background: palette.surface,
                border: `1px solid ${palette.border}`,
                borderRadius: 10,
                color: palette.text,
                fontSize: 12,
              }}
            />
            <Bar
              dataKey="value"
              fill={palette.accent}
              radius={[0, 4, 4, 0]}
              isAnimationActive={!reduced}
              animationDuration={420}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

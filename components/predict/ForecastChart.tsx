"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { forecastHeadcount } from "@/lib/forecast";
import { useReducedMotion } from "@/lib/motion";
import { useChartPalette } from "@/lib/theme-colors";
import type { MonthlyPoint } from "@/lib/types";

export function ForecastChart({
  series,
  selected = false,
  onInspect,
}: {
  series: MonthlyPoint[];
  selected?: boolean;
  onInspect?: () => void;
}) {
  const forecast = forecastHeadcount(series);
  const palette = useChartPalette();
  const reduced = useReducedMotion();

  if (!forecast) {
    return (
      <div className="card-hover flex h-72 items-center justify-center rounded-2xl border border-border bg-surface p-5 text-sm text-muted">
        Need at least three months in the current filter to draw a trend line.
      </div>
    );
  }

  const lastActualIndex = forecast.points.reduce((last, point, index) => {
    return point.actual == null ? last : index;
  }, -1);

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
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-foreground">Headcount outlook</h2>
        <p className="mt-1 text-xs text-muted">
          Six-month trend line with a 95% prediction band that widens further out.
          Click to see the rows that swing this forecast.
        </p>
      </div>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={forecast.points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={palette.border} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: palette.muted, fontSize: 11 }}
              axisLine={{ stroke: palette.border }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={28}
            />
            <YAxis
              tick={{ fill: palette.muted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={44}
              domain={["dataMin - 8", "dataMax + 8"]}
            />
            <Tooltip
              contentStyle={{
                background: palette.surface,
                border: `1px solid ${palette.border}`,
                borderRadius: 10,
                color: palette.text,
                fontSize: 12,
              }}
              formatter={(value, name) => {
                if (value == null || typeof value !== "number") return ["—", String(name)];
                const label =
                  name === "actual"
                    ? "Actual"
                    : name === "forecast"
                      ? "Trend"
                      : name === "range"
                        ? "Band width"
                        : String(name);
                return [
                  value.toLocaleString("en-US", { maximumFractionDigits: 1 }),
                  label,
                ];
              }}
            />
            <Area
              type="monotone"
              dataKey="lower"
              stackId="band"
              stroke="none"
              fill="transparent"
              isAnimationActive={!reduced}
              animationDuration={420}
              animationBegin={700}
              connectNulls={false}
            />
            <Area
              type="monotone"
              dataKey="range"
              stackId="band"
              stroke="none"
              fill={palette.band}
              fillOpacity={1}
              isAnimationActive={!reduced}
              animationDuration={420}
              animationBegin={700}
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="actual"
              stroke={palette.accent}
              strokeWidth={2}
              isAnimationActive={!reduced}
              animationDuration={700}
              animationEasing="ease-out"
              dot={(props) => {
                const { cx, cy, index, key } = props;
                if (index !== lastActualIndex || cx == null || cy == null) {
                  return <g key={key} />;
                }
                return <circle key={key} cx={cx} cy={cy} r={4} fill={palette.spark} />;
              }}
            />
            <Line
              type="monotone"
              dataKey="forecast"
              stroke={palette.accent}
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={!reduced}
              animationDuration={700}
              animationEasing="ease-out"
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

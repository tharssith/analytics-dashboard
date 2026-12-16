"use client";

import { Component, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DiagnoseModel } from "@/lib/diagnose";
import { useIsClient, useReducedMotion } from "@/lib/motion";
import { useChartPalette } from "@/lib/theme-colors";
import type { Department, DepartmentFilter } from "@/lib/types";

function isDepartment(value: unknown): value is Department {
  return typeof value === "string" && value.length > 0 && value !== "All";
}

function fills(palette: ReturnType<typeof useChartPalette>) {
  return {
    green: palette.good,
    amber: palette.warn,
    red: palette.bad,
    neutral: palette.muted,
  } as const;
}

function departmentFromChartEvent(data: unknown): Department | null {
  if (!data || typeof data !== "object") return null;
  const row = data as {
    activeLabel?: unknown;
    payload?: { department?: unknown } | Array<{ payload?: { department?: unknown } }>;
    department?: unknown;
  };
  if (isDepartment(row.activeLabel)) return row.activeLabel;
  if (isDepartment(row.department)) return row.department;
  if (row.payload && !Array.isArray(row.payload) && isDepartment(row.payload.department)) {
    return row.payload.department;
  }
  if (Array.isArray(row.payload)) {
    const nested = row.payload[0]?.payload?.department;
    if (isDepartment(nested)) return nested;
  }
  return null;
}

class ChartBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-52 items-center justify-center text-xs text-muted">
          Chart could not render. Use the department dropdown to filter.
        </div>
      );
    }
    return this.props.children;
  }
}

export function DepartmentBreakdownChart({
  model,
  selectedDepartment = "All",
  onDepartmentClick,
}: {
  model: DiagnoseModel;
  selectedDepartment?: DepartmentFilter;
  onDepartmentClick?: (department: Department) => void;
}) {
  const interactive = Boolean(onDepartmentClick);
  const [hovered, setHovered] = useState<Department | null>(null);
  const mounted = useIsClient();
  const palette = useChartPalette();
  const reduced = useReducedMotion();
  const FILL = fills(palette);

  function selectDepartment(department: Department) {
    onDepartmentClick?.(department);
  }

  if (!mounted) {
    return <div className="h-52 w-full rounded-md bg-background" />;
  }

  return (
    <ChartBoundary>
      <div className="h-52 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart
            data={model.bars}
            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
            onClick={(state) => {
              if (!interactive) return;
              const department = departmentFromChartEvent(state);
              if (department) selectDepartment(department);
            }}
          >
            <CartesianGrid stroke={palette.border} vertical={false} />
            <XAxis
              dataKey="department"
              tick={{ fill: palette.muted, fontSize: 12 }}
              axisLine={{ stroke: palette.border }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: palette.muted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              cursor={{ fill: palette.band }}
              contentStyle={{
                background: palette.surface,
                border: `1px solid ${palette.border}`,
                borderRadius: 10,
                color: palette.text,
                fontSize: 12,
              }}
              formatter={(value) => [
                typeof value === "number"
                  ? value.toLocaleString("en-US", {
                      maximumFractionDigits: 1,
                    })
                  : value,
                model.barLabel,
              ]}
            />
            <Bar
              dataKey="value"
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
              isAnimationActive={!reduced}
              animationDuration={420}
              animationEasing="ease-out"
              cursor={interactive ? "pointer" : "default"}
              onClick={(data) => {
                if (!interactive) return;
                const department = departmentFromChartEvent(data);
                if (department) selectDepartment(department);
              }}
              onMouseLeave={() => setHovered(null)}
            >
              {model.bars.map((bar) => {
                const selected = selectedDepartment === bar.department;
                const isHovered = interactive && hovered === bar.department;
                return (
                  <Cell
                    key={bar.department}
                    cursor={interactive ? "pointer" : "default"}
                    fill={FILL[bar.status]}
                    fillOpacity={selected || isHovered ? 1 : 0.82}
                    stroke={selected ? palette.accent : "transparent"}
                    strokeWidth={selected ? 1.5 : 0}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (interactive) selectDepartment(bar.department);
                    }}
                    onMouseEnter={() => {
                      if (interactive) setHovered(bar.department);
                    }}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartBoundary>
  );
}

export function DiagnosePanel({
  open,
  model,
}: {
  open: boolean;
  model: DiagnoseModel | null;
}) {
  return (
    <div
      className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      }`}
    >
      <div className="overflow-hidden">
        {model ? (
          <div className="border-t border-border px-4 py-4">
            <p className="text-xs font-medium text-muted">Variance vs target</p>
            <p className="mt-1 text-sm leading-6 text-foreground">
              {model.varianceSentence}
            </p>
            {model.monthLabel ? (
              <p className="mt-1 text-xs text-muted">{model.monthLabel}</p>
            ) : null}

            {model.showBreakdown ? (
              <div className="mt-4">
                <p className="mb-3 text-xs font-medium text-muted">
                  Department breakdown
                </p>
                <DepartmentBreakdownChart model={model} />
                {model.contributorSentence ? (
                  <p className="mt-3 text-sm leading-6 text-foreground">
                    {model.contributorSentence}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

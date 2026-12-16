"use client";

import { Line, LineChart, ResponsiveContainer } from "recharts";
import { useReducedMotion } from "@/lib/motion";
import type { SparkPoint } from "@/lib/types";

export function KpiSpark({
  data,
  stroke,
}: {
  data: SparkPoint[];
  stroke: string;
}) {
  const reduced = useReducedMotion();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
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
  );
}

"use client";

import { useTheme } from "next-themes";

export type ChartPalette = {
  accent: string;
  border: string;
  muted: string;
  band: string;
  spark: string;
  good: string;
  bad: string;
  warn: string;
  surface: string;
  text: string;
  primary: string;
};

const DARK: ChartPalette = {
  accent: "#A5A6FF",
  border: "#262A42",
  muted: "#A3A8C3",
  band: "rgba(165,166,255,0.18)",
  spark: "#FF6B4A",
  good: "#4ADE80",
  bad: "#FF8A70",
  warn: "#FFB4A2",
  surface: "#141729",
  text: "#F3F4F8",
  primary: "#5048E5",
};

const LIGHT: ChartPalette = {
  accent: "#5048E5",
  border: "#E5E7EB",
  muted: "#4B5563",
  band: "rgba(80,72,229,0.12)",
  spark: "#FF6B4A",
  good: "#15803D",
  bad: "#C2410C",
  warn: "#C2410C",
  surface: "#FFFFFF",
  text: "#111827",
  primary: "#5048E5",
};

export function useChartPalette(): ChartPalette {
  const { theme, resolvedTheme } = useTheme();
  const mode = theme === "light" || resolvedTheme === "light" ? "light" : "dark";
  return mode === "light" ? LIGHT : DARK;
}

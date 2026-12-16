"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

export function ThemeColor() {
  const { theme } = useTheme();

  useEffect(() => {
    const color = theme === "light" ? "#F6F6F9" : "#0B0D1A";
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", color);
  }, [theme]);

  return null;
}

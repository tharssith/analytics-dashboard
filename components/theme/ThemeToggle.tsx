"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useIsClient } from "@/lib/motion";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useIsClient();
  const isDark = !mounted || theme !== "light";
  const next = isDark ? "light" : "dark";
  const label = isDark ? "Light theme" : "Dark theme";

  function switchTheme() {
    const apply = () => setTheme(next);
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && typeof doc.startViewTransition === "function") {
      doc.startViewTransition(apply);
      return;
    }
    apply();
  }

  return (
    <button
      type="button"
      onClick={switchTheme}
      aria-label="Switch theme"
      className="btn-press btn-secondary min-h-11 gap-2 px-3 text-sm"
    >
      <span className="relative inline-flex h-4 w-4 items-center justify-center">
        <Sun
          size={16}
          className={`absolute transition-[opacity,transform] duration-[var(--dur-base)] ease-[var(--ease-out)] ${
            isDark ? "rotate-90 opacity-0" : "rotate-0 opacity-100"
          }`}
        />
        <Moon
          size={16}
          className={`absolute transition-[opacity,transform] duration-[var(--dur-base)] ease-[var(--ease-out)] ${
            isDark ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"
          }`}
        />
      </span>
      {label}
    </button>
  );
}

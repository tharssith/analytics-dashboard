import type { CSSProperties, ReactNode } from "react";

export function Card({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`card-hover rounded-2xl border border-border bg-surface p-5 ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

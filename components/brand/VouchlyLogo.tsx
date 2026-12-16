import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";

type Variant = "mark" | "wordmark" | "lockup" | "stacked";

const MARK = {
  sm: 24,
  md: 32,
  lg: 72,
} as const;

const WORDMARK = {
  sm: 28,
  md: 36,
  lg: 44,
} as const;

export function VouchlyLogo({
  href = "/",
  variant = "lockup",
  size = "md",
  theme = "dark",
  className = "",
}: {
  href?: string | null;
  variant?: Variant;
  size?: keyof typeof MARK;
  theme?: "dark" | "light";
  className?: string;
}) {
  const markPx = MARK[size];
  const wordPx = WORDMARK[size];
  const nameColor = theme === "dark" ? "text-white" : "text-foreground";

  const mark = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo-mark.png"
      alt=""
      width={markPx}
      height={markPx}
      className="shrink-0 rounded-[22%] object-contain"
      style={{ width: markPx, height: markPx }}
    />
  );

  const wordmark = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo-wordmark.png"
      alt={BRAND_NAME}
      width={Math.round(wordPx * (1200 / 444))}
      height={wordPx}
      className="object-contain"
      style={{ height: wordPx, width: "auto" }}
    />
  );

  let inner;
  if (variant === "wordmark") {
    inner = wordmark;
  } else if (variant === "mark") {
    inner = mark;
  } else if (variant === "stacked") {
    inner = (
      <span className="inline-flex flex-col items-center gap-3">
        {mark}
        <span className={`text-2xl font-semibold tracking-tight ${nameColor}`}>
          {BRAND_NAME}
        </span>
      </span>
    );
  } else {
    inner = (
      <span className="inline-flex items-center gap-2">
        {mark}
        <span className={`text-[15px] font-semibold tracking-tight ${nameColor}`}>
          {BRAND_NAME}
        </span>
      </span>
    );
  }

  const wrapClass = `inline-flex items-center ${className}`.trim();

  if (!href) {
    return (
      <span className={wrapClass} aria-label={BRAND_NAME}>
        {inner}
      </span>
    );
  }

  return (
    <Link href={href} className={wrapClass} aria-label={BRAND_NAME}>
      {inner}
    </Link>
  );
}

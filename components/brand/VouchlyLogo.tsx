import Image from "next/image";
import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";

type Variant = "mark" | "wordmark" | "lockup";

const sizes = {
  sm: { mark: 28, wordmark: 28 },
  md: { mark: 36, wordmark: 36 },
  lg: { mark: 44, wordmark: 44 },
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
  size?: keyof typeof sizes;
  theme?: "dark" | "light";
  className?: string;
}) {
  const px = sizes[size];
  const mark = (
    <Image
      src="/logo-mark.png"
      alt={BRAND_NAME}
      width={px.mark}
      height={px.mark}
      className="h-full w-auto rounded-[22%]"
      priority
      unoptimized
    />
  );

  const inner =
    variant === "wordmark" ? (
      <Image
        src="/logo-wordmark.png"
        alt={BRAND_NAME}
        width={px.wordmark * 5}
        height={px.wordmark}
        className="h-full w-auto"
        priority
        unoptimized
      />
    ) : variant === "mark" ? (
      mark
    ) : (
      <span className="inline-flex items-center gap-2.5">
        {mark}
        <span
          className={`text-[15px] font-semibold tracking-tight ${
            theme === "dark" ? "text-white" : "text-foreground"
          }`}
        >
          {BRAND_NAME}
        </span>
      </span>
    );

  const wrapClass =
    variant === "wordmark"
      ? `inline-flex h-9 items-center ${className}`
      : `inline-flex h-9 items-center ${className}`;

  if (!href) {
    return <span className={wrapClass}>{inner}</span>;
  }

  return (
    <Link href={href} className={wrapClass} aria-label={BRAND_NAME}>
      {inner}
    </Link>
  );
}

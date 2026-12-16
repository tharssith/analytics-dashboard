import Link from "next/link";

export function LogoMark({ size = 30, className = "" }: { size?: number; className?: string }) {
  const height = Math.round((size * 40) / 44);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 44 40"
      fill="none"
      aria-hidden
      className={className}
    >
      <rect x="2" y="5" width="26" height="8" rx="4" fill="var(--logo-rows)" />
      <rect x="2" y="16" width="34" height="8" rx="4" fill="var(--logo-rows)" fillOpacity="0.55" />
      <rect x="2" y="27" width="20" height="8" rx="4" fill="var(--logo-rows)" fillOpacity="0.3" />
      <circle cx="37" cy="9" r="6" fill="#FF6B4A" />
      <path
        d="M34.3 9.2 L36.3 11.2 L39.8 7.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  href = "/",
  stacked = false,
  className = "",
}: {
  href?: string | null;
  stacked?: boolean;
  className?: string;
}) {
  const inner = stacked ? (
    <span className="inline-flex flex-col items-center gap-3">
      <LogoMark size={72} />
      <span
        className="font-display text-[28px] font-bold lowercase tracking-[-0.035em] text-foreground"
        style={{ fontFamily: "var(--font-display)" }}
      >
        vouchly
      </span>
    </span>
  ) : (
    <span className="inline-flex items-center" style={{ gap: 10 }}>
      <LogoMark size={30} />
      <span
        className="text-[24px] font-bold lowercase leading-none tracking-[-0.035em] text-foreground"
        style={{ fontFamily: "var(--font-display)" }}
      >
        vouchly
      </span>
    </span>
  );

  if (!href) {
    return (
      <span className={className} aria-label="Vouchly">
        {inner}
      </span>
    );
  }

  return (
    <Link href={href} className={`btn-press ${className}`.trim()} aria-label="Vouchly">
      {inner}
    </Link>
  );
}

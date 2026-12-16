import { Logo } from "@/components/brand/Logo";

export function VouchlyLogo({
  href = "/",
  variant = "lockup",
  className = "",
}: {
  href?: string | null;
  variant?: "mark" | "wordmark" | "lockup" | "stacked";
  size?: "sm" | "md" | "lg";
  theme?: "dark" | "light";
  className?: string;
}) {
  return <Logo href={href} stacked={variant === "stacked"} className={className} />;
}

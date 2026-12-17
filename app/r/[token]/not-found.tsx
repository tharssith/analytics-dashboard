import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function SharedResultsNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <Logo href="/" />
      <h1
        className="mt-8 text-xl font-semibold text-foreground"
        style={{ fontFamily: "var(--font-display)" }}
      >
        This results link is not valid
      </h1>
      <p className="mt-2 max-w-sm text-center text-sm text-muted">
        It may have expired, or the token is wrong. Ask the person who shared it to send a new link.
      </p>
      <Link href="/" className="btn-press btn-secondary mt-6 min-h-11 px-4 text-sm">
        Home
      </Link>
    </main>
  );
}

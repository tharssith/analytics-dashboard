import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { LoggedInRedirect } from "@/components/auth/LoggedInRedirect";
import { LoginForm } from "@/components/auth/LoginForm";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { isNeonAuthConfigured } from "@/lib/auth/env";
import { Skeleton } from "@/components/ui/Skeleton";

export const dynamic = "force-static";

export const metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="flex h-screen flex-col items-center justify-center overflow-hidden bg-background px-6">
      <LoggedInRedirect />
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Link
        href="/"
        className="mb-8 text-[11px] font-medium uppercase tracking-[0.18em] text-muted hover:text-accent"
      >
        ← Home
      </Link>
      <Logo href={null} stacked />
      <p className="mt-3 max-w-sm text-center text-sm text-muted">
        Log in or create an account
      </p>
      {!isNeonAuthConfigured() ? (
        <p className="mt-6 max-w-sm text-center text-sm text-rag-red">
          Add NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET, then reload.
        </p>
      ) : (
        <Suspense fallback={<Skeleton className="mt-8 h-48 w-full max-w-sm" />}>
          <LoginForm />
        </Suspense>
      )}
    </main>
  );
}

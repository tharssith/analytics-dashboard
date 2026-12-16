import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/auth/LoginForm";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { auth } from "@/lib/auth/server";
import { isNeonAuthConfigured } from "@/lib/auth/env";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next =
    params.next?.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/dashboard";

  if (isNeonAuthConfigured()) {
    try {
      const { data: session } = await auth.getSession();
      if (session?.user) redirect(next);
    } catch {
      // Show the form if session lookup fails.
    }
  }

  return (
    <main className="flex h-screen flex-col items-center justify-center overflow-hidden bg-background px-6">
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
        <LoginForm next={next} />
      )}
    </main>
  );
}

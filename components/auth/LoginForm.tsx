"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, signupAction } from "@/app/login/actions";

const inputClass =
  "h-11 w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-foreground outline-none transition-[border-color,background-color] duration-[var(--dur-fast)] ease-[var(--ease-out)] placeholder:text-muted focus:border-accent";

export function LoginForm() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const next =
    nextParam?.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";
  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, null);
  const [signupState, signupFormAction, signupPending] = useActionState(signupAction, null);
  const pending = loginPending || signupPending;
  const error = loginState?.error || signupState?.error;

  return (
    <form className="mt-8 w-full max-w-sm space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
        Email
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          minLength={8}
          required
          className={inputClass}
        />
      </label>
      {error ? <p className="text-sm text-rag-red">{error}</p> : null}
      <button
        type="submit"
        formAction={loginFormAction}
        disabled={pending}
        className="btn-press btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loginPending ? "Continuing…" : "Log In"}
      </button>
      <button
        type="submit"
        formAction={signupFormAction}
        disabled={pending}
        className="btn-press btn-secondary w-full disabled:cursor-not-allowed disabled:opacity-40"
      >
        {signupPending ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-xs leading-5 text-muted">
        Click Create account first. After that, use Log In with the same
        email and password (at least 8 characters).
      </p>
    </form>
  );
}

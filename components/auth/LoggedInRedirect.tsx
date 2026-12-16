"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

function safeNext(value: string | null): string {
  if (value?.startsWith("/") && !value.startsWith("//")) return value;
  return "/dashboard";
}

export function LoggedInRedirect() {
  const router = useRouter();

  useEffect(() => {
    const next = safeNext(new URLSearchParams(window.location.search).get("next"));
    let cancelled = false;
    void fetch("/api/auth/get-session", { credentials: "include" })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { user?: { id?: string } } | { data?: { user?: { id?: string } } } | null) => {
        if (cancelled) return;
        const user =
          payload && "user" in payload
            ? payload.user
            : payload && "data" in payload
              ? payload.data?.user
              : undefined;
        if (user?.id) router.replace(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [router]);

  return null;
}

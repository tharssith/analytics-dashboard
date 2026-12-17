"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { useFilters } from "@/lib/filters-context";
import { flushAllPersists } from "@/lib/persist-queue";

export function ShareButton() {
  const { filters } = useFilters();
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function share() {
    if (pending) return;
    setError(null);
    setPending(true);
    try {
      await flushAllPersists();
      const response = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!response.ok || !payload.token) {
        setError(payload.error ?? "Could not create a share link.");
        return;
      }
      const nextUrl = `${window.location.origin}/r/${payload.token}`;
      setUrl(nextUrl);
      try {
        if (typeof navigator.share === "function") {
          await navigator.share({
            title: "Vouchly results",
            text: "View-only results from Vouchly.",
            url: nextUrl,
          });
        } else {
          await navigator.clipboard.writeText(nextUrl);
        }
      } catch {
        await navigator.clipboard.writeText(nextUrl).catch(() => undefined);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 4000);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => void share()}
        disabled={pending}
        className="btn-press btn-secondary min-h-11 px-3 text-sm disabled:opacity-40"
      >
        {copied ? <Check size={16} className="text-good" /> : <Link2 size={16} className="text-accent" />}
        {pending ? "Sharing…" : copied ? "Link copied" : "Share"}
      </button>
      {error ? (
        <p className="absolute right-0 top-full z-30 mt-1 w-56 rounded-[10px] border border-border bg-surface px-3 py-2 text-xs text-rag-red">
          {error}
        </p>
      ) : null}
      {copied && url ? (
        <p className="absolute right-0 top-full z-30 mt-1 w-64 rounded-[10px] border border-border bg-surface px-3 py-2 text-xs leading-5 text-foreground">
          View-only link copied.{" "}
          <a href={url} target="_blank" rel="noreferrer" className="font-medium text-accent">
            Open
          </a>
        </p>
      ) : null}
    </div>
  );
}

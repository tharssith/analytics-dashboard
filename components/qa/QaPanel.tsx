"use client";

import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { ChevronDown, ChevronUp, MessageSquare, Send } from "lucide-react";
import { useFilters } from "@/lib/filters-context";
import type { QaChatMessage } from "@/lib/qa-messages";

export function QaPanel({ configured }: { configured: boolean }) {
  const { filters, dateRangeLabel, departmentLabel } = useFilters();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<QaChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/qa-history")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { messages?: QaChatMessage[] } | null) => {
        if (cancelled || !payload?.messages) return;
        setMessages(payload.messages);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function persist(next: QaChatMessage[]) {
    setMessages(next);
    void fetch("/api/qa-history", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: next }),
      keepalive: true,
    }).catch(() => undefined);
  }

  const basedOn = `Based on: ${dateRangeLabel} · ${departmentLabel}`;

  async function submit() {
    const trimmed = question.trim();
    if (!trimmed || pending || !configured) return;

    setError(null);
    setQuestion("");
    const withUser: QaChatMessage[] = [...messages, { role: "user", text: trimmed }];
    persist(withUser);
    setPending(true);
    if (!mobileOpen) setMobileOpen(true);

    try {
      const response = await fetch("/api/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          startMonth: filters.startMonth,
          endMonth: filters.endMonth,
          department: departmentLabel,
        }),
      });

      const payload = (await response.json()) as {
        answer?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "The assistant could not answer.");
      }

      persist([
        ...withUser,
        {
          role: "assistant",
          text: payload.answer ?? "",
          basedOn,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void submit();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Dismiss ask panel"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-background/70 backdrop-blur-[12px] xl:hidden"
        />
      ) : null}

      <aside
        className={`fixed inset-x-0 bottom-0 z-40 flex flex-col border-t border-border bg-surface transition-[height] duration-[var(--dur-base)] ease-[var(--ease-out)] xl:sticky xl:top-0 xl:z-auto xl:w-[340px] xl:shrink-0 xl:border-t-0 xl:border-l ${
          mobileOpen ? "h-[min(72vh,36rem)]" : "h-12"
        } xl:h-[calc(100vh-3.5rem)]`}
      >
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="flex h-12 w-full items-center justify-between px-4 text-left transition-colors duration-150 hover:bg-background/80 xl:hidden"
          aria-expanded={mobileOpen}
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
            <MessageSquare size={16} className="text-accent" />
            Ask the data
          </span>
          {mobileOpen ? (
            <ChevronDown size={16} className="text-accent" />
          ) : (
            <ChevronUp size={16} className="text-accent" />
          )}
        </button>

        <div
          className={`min-h-0 flex-1 flex-col ${
            mobileOpen ? "flex" : "hidden"
          } xl:flex`}
        >
          <div className="hidden border-b border-border px-4 py-4 xl:block">
            <h2 className="text-sm font-semibold text-foreground">Ask the data</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Answers use only the currently filtered records.
            </p>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {!configured ? (
              <div className="rounded-md border border-border bg-background px-3 py-3 text-xs leading-5 text-muted">
                Add your Grok key as{" "}
                <code className="font-medium text-foreground">GROK_API_KEY</code> in{" "}
                <code className="font-medium text-foreground">.env.local</code>, then
                restart the dev server.
              </div>
            ) : messages.length === 0 ? (
              <p className="text-xs leading-5 text-muted">
                Try “Which department is furthest from target?” or “Is attrition in
                the red?”
              </p>
            ) : null}

            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={
                  message.role === "user"
                    ? "ml-6 rounded-[10px] bg-primary px-3 py-2 text-xs leading-5 text-primary-text"
                    : "mr-2 rounded-md border border-border bg-background px-3 py-2 text-xs leading-5 text-foreground"
                }
              >
                <p className="whitespace-pre-wrap">{message.text}</p>
                {message.role === "assistant" && message.basedOn ? (
                  <p className="mt-2 inline-flex rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted">
                    {message.basedOn}
                  </p>
                ) : null}
              </div>
            ))}

            {pending ? (
              <div className="mr-2 animate-pulse rounded-md border border-border bg-background px-3 py-3">
                <div className="h-2.5 w-3/4 rounded bg-track" />
                <div className="mt-2 h-2.5 w-1/2 rounded bg-track" />
              </div>
            ) : null}

            {error ? <p className="text-xs text-rag-red">{error}</p> : null}
          </div>

          <form onSubmit={onSubmit} className="border-t border-border p-4">
            <div className="flex items-end gap-2">
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={onKeyDown}
                rows={3}
                disabled={!configured || pending}
                placeholder={
                  configured ? "Ask about the current slice…" : "API key required"
                }
                className="min-h-[72px] w-full resize-none rounded-[10px] border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent disabled:bg-background disabled:text-muted"
              />
              <button
                type="submit"
                disabled={!configured || pending || !question.trim()}
                className="btn-press btn-primary h-11 w-11 shrink-0 p-0 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send question"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="mt-2 text-[10px] text-muted">{basedOn}</p>
          </form>
        </div>
      </aside>
    </>
  );
}

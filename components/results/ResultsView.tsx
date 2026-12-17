import { Logo } from "@/components/brand/Logo";
import { ResultsDownloads } from "@/components/results/ResultsDownloads";
import { Card } from "@/components/ui/Card";
import { StatusDot } from "@/components/ui/StatusDot";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type { SharedBrief } from "@/lib/share";
import type { SparkPoint } from "@/lib/types";

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Chicago",
  });
}

function MiniSpark({ points }: { points: SparkPoint[] }) {
  if (points.length < 2) return <div className="h-10" />;
  const values = points.map((point) => point.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  return (
    <div className="flex h-10 items-end gap-0.5" aria-hidden>
      {points.map((point, index) => (
        <div
          key={`${point.month}-${index}`}
          className="min-h-1 flex-1 rounded-sm bg-accent/45"
          style={{ height: `${Math.max(8, ((point.value - min) / span) * 100)}%` }}
        />
      ))}
    </div>
  );
}

function claimClass(status: string): string {
  if (status === "holds") return "text-good";
  if (status === "broken") return "text-bad";
  return "text-muted";
}

export function ResultsView({ brief }: { brief: SharedBrief }) {
  const { model, tiles } = brief;
  const swing = model.brief?.swingRows.slice(0, 8) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 py-2 backdrop-blur-md">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-24 sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
          View only · snapshot
        </p>
        <h1
          className="mt-2 text-2xl font-semibold tracking-tight text-foreground"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {model.filename}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {model.kindLabel} · {model.dateRangeLabel}
          {model.categoryLabel && model.categoryLabel !== "All" ? ` · ${model.categoryLabel}` : ""}
        </p>
        <p className="mt-1 text-xs text-muted">
          Frozen {formatWhen(brief.createdAt)} CT in the Neon database. This page
          does not update if the file changes.
        </p>

        <p className="mt-5 text-base leading-7 text-foreground">{model.outcome.headline}</p>

        <div className="mt-6">
          <ResultsDownloads model={model} />
        </div>

        {tiles.length > 0 ? (
          <section className="mt-8 grid grid-cols-12 gap-4">
            {tiles.map((tile) => (
              <Card
                key={tile.id}
                className="col-span-12 min-h-[148px] sm:col-span-6 lg:col-span-3"
              >
                <div className="flex items-center gap-2">
                  <StatusDot status={tile.status} />
                  <p className="text-sm font-medium text-muted">{tile.label}</p>
                </div>
                <p
                  className="mt-4 text-[32px] font-semibold leading-none tracking-tight text-foreground tabular-nums"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {tile.display}
                </p>
                <p className="mt-2 text-sm text-muted">{tile.context}</p>
                <div className="mt-4 h-10 rounded-lg bg-track/60 px-1 pt-1">
                  <MiniSpark points={tile.sparkline} />
                </div>
              </Card>
            ))}
          </section>
        ) : null}

        <section className="cv-auto mt-6 grid grid-cols-12 gap-4">
          <Card className="col-span-12 lg:col-span-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
              Why this number
            </p>
            <p className="mt-2 text-sm leading-6 text-foreground">
              {model.brief?.excludeNarrative ?? model.insight.prediction}
            </p>
            {model.brief ? (
              <p className="mt-3 text-xs text-muted">
                {model.brief.sourceRowCount.toLocaleString("en-US")} source rows ·{" "}
                {model.brief.usedRowCount.toLocaleString("en-US")} used
              </p>
            ) : null}
            {swing.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {swing.map((row) => (
                  <li key={`${row.label}-${row.hint}`} className="text-sm">
                    <p className="font-medium text-foreground">{row.label}</p>
                    <p className="text-xs text-muted">{row.hint}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted">No single row moves this number.</p>
            )}
          </Card>
          <Card className="col-span-12 lg:col-span-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
              Claim
            </p>
            <p className={`mt-2 text-sm font-semibold ${claimClass(model.brief?.claimStatus ?? "unsaved")}`}>
              {model.brief?.claimStatus === "holds"
                ? "Still holds"
                : model.brief?.claimStatus === "broken"
                  ? "Broken"
                  : "Not saved as a claim"}
            </p>
            <p className="mt-2 text-sm leading-6 text-foreground">
              {model.brief?.claimStatement ?? model.insight.prediction}
            </p>
            <p className="mt-4 text-sm text-muted">{model.brief?.action ?? model.forecast.localNarrative}</p>
          </Card>
        </section>
      </main>
    </div>
  );
}

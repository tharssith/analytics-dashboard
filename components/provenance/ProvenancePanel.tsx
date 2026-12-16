"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Check } from "lucide-react";
import type { DatasetClaim } from "@/lib/claims";
import { claimFromProvenance } from "@/lib/claims";
import type { ProvenanceResult } from "@/lib/provenance";
import { useFilters } from "@/lib/filters-context";
import type { CustomMeasure, SheetSpec } from "@/lib/analysis-workspace";

export function ProvenancePanel({
  provenance,
  open = true,
  spec,
  custom,
  compact = false,
}: {
  provenance: ProvenanceResult | null;
  open?: boolean;
  spec?: SheetSpec | null;
  custom?: CustomMeasure[];
  compact?: boolean;
}) {
  const { saveClaim } = useFilters();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rowCap, setRowCap] = useState(8);
  const [, startTransition] = useTransition();

  if (!open || !provenance) return null;

  function persist() {
    if (!provenance || busy) return;
    setSaved(true);
    setBusy(true);
    const claim: DatasetClaim = claimFromProvenance(provenance, { spec, custom });
    startTransition(() => {
      void saveClaim(claim).then((ok) => {
        if (!ok) setSaved(false);
        setBusy(false);
      });
    });
  }

  return (
    <div className={compact ? "border-t border-border px-3 py-2" : "border-t border-border px-1 py-4"}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
            Provenance
          </p>
          <p className="mt-1 text-sm leading-6 text-foreground">{provenance.narrative}</p>
        </div>
        <button
          type="button"
          onClick={persist}
          disabled={busy}
          className="btn-press btn-secondary h-8 px-2 text-[11px]"
        >
          {saved ? "Claim saved" : busy ? "Saving…" : "Watch this claim"}
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">
        {provenance.sourceRowCount.toLocaleString("en-US")} source rows ·{" "}
        {provenance.usedRowCount.toLocaleString("en-US")} used ·{" "}
        {provenance.unusedRowCount.toLocaleString("en-US")} outside this number ·{" "}
        {provenance.flaggedCount.toLocaleString("en-US")} flagged
      </p>
      {provenance.swingRows.length > 0 ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] uppercase tracking-wide text-muted">
                <th className="pb-1 font-medium">Swing row</th>
                <th className="pb-1 font-medium">Value</th>
                <th className="pb-1 font-medium">Without it</th>
              </tr>
            </thead>
            <tbody>
              {provenance.swingRows.slice(0, rowCap).map((row) => (
                <tr key={row.id} className="border-t border-border/80">
                  <td className="py-1.5 pr-3">
                    <p className="font-medium text-foreground">{row.label}</p>
                    <p className="text-[11px] text-muted">{row.hint}</p>
                  </td>
                  <td className="py-1.5 tabular-nums">
                    {row.value.toLocaleString("en-US", { maximumFractionDigits: 1 })}
                  </td>
                  <td className="py-1.5 tabular-nums">
                    {row.withoutValue.toLocaleString("en-US", { maximumFractionDigits: 1 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {provenance.swingRows.length > rowCap ? (
            <button
              type="button"
              className="btn-press mt-2 text-xs font-medium text-accent"
              onClick={() => setRowCap((current) => current + 24)}
            >
              Show more rows
            </button>
          ) : null}
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted">No single row moves this number.</p>
      )}
      <p className="mt-3 text-xs font-medium text-foreground">
        Exclude these {provenance.swingRows.length || 0} row
        {provenance.swingRows.length === 1 ? "" : "s"} and the number becomes{" "}
        {provenance.excludeKFormatted}.
      </p>
      {provenance.flaggedRows.length > 0 ? (
        <p className="mt-2 text-xs text-muted">
          Flagged and kept: {provenance.flaggedRows.slice(0, 4).map((row) => row.label).join("; ")}
          {provenance.flaggedRows.length > 4 ? "…" : ""}
        </p>
      ) : null}
    </div>
  );
}

export function SecondOpinionCard({
  provenance,
  spec,
  custom,
}: {
  provenance: ProvenanceResult | null;
  spec?: SheetSpec | null;
  custom?: CustomMeasure[];
}) {
  if (!provenance) {
    return (
      <p className="text-xs text-muted">Add a category and a measure, then click the chart.</p>
    );
  }
  return (
    <div className="card-hover rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-active">
          <Check size={18} className="text-active-text" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
            Second opinion
          </p>
          <p className="mt-1 text-sm font-medium leading-6 text-foreground">
            {provenance.metricLabel} is {provenance.formatted}.
          </p>
          <p className="mt-1 text-sm leading-6 text-foreground">{provenance.narrative}</p>
          <p className="mt-2 text-xs text-muted">
            Story now: {provenance.storyBefore}. Without swing rows: {provenance.storyAfter}.
          </p>
        </div>
      </div>
      <ProvenancePanel provenance={provenance} spec={spec} custom={custom} compact />
    </div>
  );
}

export function ContradictionWatchCard() {
  const { claimAlerts } = useFilters();
  const broken = claimAlerts.filter((item) => !item.stillTrue);
  const items = broken.length > 0 ? broken : claimAlerts;

  return (
    <div className="card-hover rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-warn-bg">
          <AlertTriangle size={18} className="text-warn" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-warn">
            Contradiction watch
          </p>
          <p className="mt-1 text-sm leading-6 text-foreground">
            {items.length > 0
              ? items.map((item) => item.message).join(" ")
              : "Save a claim to recheck it on the next upload."}
          </p>
        </div>
      </div>
    </div>
  );
}

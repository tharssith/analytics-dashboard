"use client";

import dynamic from "next/dynamic";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Pencil, Upload } from "lucide-react";
import { FilterBar, toolbarButtonClass } from "@/components/filters/FilterBar";
import { KpiTile } from "@/components/monitor/KpiTile";
import { WhatIfSlider } from "@/components/predict/WhatIfSlider";
import { GenericAnalyticsView } from "@/components/dataset/GenericAnalyticsView";
import { Card } from "@/components/ui/Card";
import { ChartSkeleton } from "@/components/ui/PageSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusChangeToast } from "@/components/ui/StatusChangeToast";
import {
  ContradictionWatchCard,
  ProvenancePanel,
  SecondOpinionCard,
} from "@/components/provenance/ProvenancePanel";
import { dataset as company } from "@/lib/data";
import { KIND_LABELS } from "@/lib/dataset";
import { diagnoseKpi } from "@/lib/diagnose";
import { useFilters } from "@/lib/filters-context";
import { computeKpis } from "@/lib/kpis";
import type { KpiId } from "@/lib/types";
import { currentHash, scrollToSection } from "@/lib/hash-section";
import { filterKeyOf, hrKpiProvenance } from "@/lib/provenance";

const ForecastChart = dynamic(
  () =>
    import("@/components/predict/ForecastChart").then((mod) => ({
      default: mod.ForecastChart,
    })),
  { ssr: false, loading: () => <ChartSkeleton /> },
);
const DiagnosePanel = dynamic(
  () =>
    import("@/components/diagnose/DiagnosePanel").then((mod) => ({
      default: mod.DiagnosePanel,
    })),
  { ssr: false, loading: () => <Skeleton className="h-40 w-full" /> },
);
const QaPanel = dynamic(
  () =>
    import("@/components/qa/QaPanel").then((mod) => ({ default: mod.QaPanel })),
  { ssr: false, loading: () => null },
);

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-12 gap-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="col-span-12 sm:col-span-6 xl:col-span-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-8 w-20" />
          <Skeleton className="mt-2 h-3 w-36" />
          <Skeleton className="mt-4 h-10 w-full" />
        </Card>
      ))}
      <Card className="col-span-12 lg:col-span-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-4 h-64 w-full" />
      </Card>
      <Card className="col-span-12 lg:col-span-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-6 h-24 w-full" />
      </Card>
    </div>
  );
}

function DashboardBody({ qaConfigured }: { qaConfigured: boolean }) {
  const {
    records,
    sourceRecords,
    loading,
    dataError,
    dataset,
    isHrDashboard,
    genericRows,
    filters,
  } = useFilters();
  const [expanded, setExpanded] = useState<KpiId | "forecast" | null>(null);
  const deferredRecords = useDeferredValue(records);
  const key = filterKeyOf(filters);
  const stagger = true;

  const kpis = useMemo(() => computeKpis(deferredRecords), [deferredRecords]);
  const diagnoses = useMemo(() => {
    const next: Partial<Record<KpiId, ReturnType<typeof diagnoseKpi>>> = {};
    for (const tile of kpis.tiles) {
      next[tile.id as KpiId] = diagnoseKpi(tile.id as KpiId, deferredRecords);
    }
    return next;
  }, [kpis.tiles, deferredRecords]);
  const tilesRef = useRef(kpis.tiles);
  tilesRef.current = kpis.tiles;

  useEffect(() => {
    if (loading) return;
    function applyHash() {
      const id = currentHash("");
      if (!id) return;
      const tiles = tilesRef.current;
      if (id === "diagnose") {
        const focus =
          tiles.find((tile) => tile.status !== "green" && tile.status !== "neutral") ??
          tiles[0];
        if (focus) setExpanded(focus.id as KpiId);
      }
      if (id === "forecast") setExpanded("forecast");
      if (id === "monitor") setExpanded(null);
      scrollToSection(id);
    }
    applyHash();
    window.addEventListener("hashchange", applyHash);
    window.addEventListener("popstate", applyHash);
    return () => {
      window.removeEventListener("hashchange", applyHash);
      window.removeEventListener("popstate", applyHash);
    };
  }, [loading, isHrDashboard, dataset]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden bg-background xl:flex-row">
      <div className="min-w-0 flex-1 px-4 py-6 pb-20 sm:px-6 lg:px-8 xl:pb-6">
        <header className="mb-6">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
            {dataset && !isHrDashboard ? KIND_LABELS[dataset.kind] : company.company.industry}
          </p>
          <h1
            className="mt-2 text-2xl font-semibold tracking-tight text-foreground"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Operator analytics
          </h1>
          <p className="mt-1 text-sm text-muted">
            {dataset && !isHrDashboard
              ? `${dataset.filename} · ${dataset.rows.length.toLocaleString("en-US")} source rows${
                  genericRows.length !== dataset.rows.length
                    ? ` · ${genericRows.length.toLocaleString("en-US")} in current filters`
                    : ""
                } · AI matched file name to ${KIND_LABELS[dataset.typeFromName]} and columns to ${KIND_LABELS[dataset.typeFromHeaders]}`
              : `HQ ${company.company.hq} · Monitor, diagnose, and forecast any business dataset`}
          </p>
          <p className="mt-1 text-xs text-muted">
            Saved to your account. Log out and it will still be here when you log back in.
          </p>
        </header>

        <div className="mb-5">
          <FilterBar
            actionHref="/analytics"
            actionLabel="Analytics Dashboard →"
            extraActions={
              <>
                <Link href="/analytics/edit" className={toolbarButtonClass}>
                  <Pencil size={16} className="text-accent" />
                  Edit Data
                </Link>
                <Link href="/upload" className={toolbarButtonClass}>
                  <Upload size={16} className="text-accent" />
                  Upload data
                </Link>
              </>
            }
          />
        </div>

        {loading || (dataError && isHrDashboard && records.length === 0) ? (
          <DashboardSkeleton />
        ) : !isHrDashboard && dataset ? (
          <GenericAnalyticsView dataset={dataset} rows={genericRows} />
        ) : (
          <>
            <div id="monitor" className="scroll-mt-24">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Monitor
              </h2>
              <div id="diagnose" className="scroll-mt-24 grid grid-cols-12 gap-4">
              {kpis.tiles.map((tile, index) => {
                const isOpen = expanded === tile.id;
                const model = isOpen ? diagnoses[tile.id as KpiId] ?? null : null;
                const provenance = isOpen
                  ? hrKpiProvenance(
                      records,
                      sourceRecords,
                      tile.id as KpiId,
                      key,
                    )
                  : null;
                return (
                  <Card
                    key={tile.id}
                    className={`overflow-hidden p-5 ${stagger ? "card-enter" : ""} ${
                      isOpen
                        ? "col-span-12"
                        : "col-span-12 min-h-[168px] sm:col-span-6 xl:col-span-3"
                    }`}
                    style={{ animationDelay: stagger ? `${index * 40}ms` : undefined }}
                  >
                    <KpiTile
                      tile={{ ...tile, expandable: true }}
                      expanded={isOpen}
                      usedRowCount={provenance?.usedRowCount}
                      sourceRowCount={provenance?.sourceRowCount}
                      onToggle={() =>
                        setExpanded((current) =>
                          current === tile.id ? null : (tile.id as KpiId),
                        )
                      }
                    />
                    <div>
                      <ProvenancePanel open={isOpen} provenance={provenance} />
                      <DiagnosePanel open={isOpen} model={model} />
                    </div>
                  </Card>
                );
              })}
              </div>
            </div>

            <div id="forecast" className="mt-6 scroll-mt-24">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Forecast
              </h2>
              <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 lg:col-span-8">
                <ForecastChart
                  series={kpis.series}
                  selected={expanded === "forecast"}
                  onInspect={() =>
                    setExpanded((current) => (current === "forecast" ? null : "forecast"))
                  }
                />
                {expanded === "forecast" ? (
                  <div className="overflow-hidden rounded-b-2xl border border-t-0 border-border bg-surface">
                    <ProvenancePanel
                      open
                      provenance={hrKpiProvenance(records, sourceRecords, "headcount", key)}
                    />
                  </div>
                ) : null}
              </div>
              <div className="col-span-12 lg:col-span-4">
                <WhatIfSlider latest={kpis.latest} />
              </div>
              </div>
            </div>

            <div id="prove" className="mt-6 scroll-mt-24">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Prove
              </h2>
              <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 lg:col-span-8">
                <SecondOpinionCard
                  provenance={hrKpiProvenance(
                    records,
                    sourceRecords,
                    (expanded && expanded !== "forecast" ? expanded : "headcount") as KpiId,
                    key,
                  )}
                />
              </div>
              <div className="col-span-12 lg:col-span-4">
                <ContradictionWatchCard />
              </div>
              </div>
            </div>
          </>
        )}
      </div>

      {qaConfigured ? <QaPanel configured /> : null}
      <StatusChangeToast />
    </div>
  );
}

export function Dashboard({ qaConfigured }: { qaConfigured: boolean }) {
  return <DashboardBody qaConfigured={qaConfigured} />;
}

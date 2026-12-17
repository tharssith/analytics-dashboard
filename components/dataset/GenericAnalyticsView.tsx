"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { currentHash, scrollToSection } from "@/lib/hash-section";
import { KpiTile } from "@/components/monitor/KpiTile";
import { Card } from "@/components/ui/Card";
import { ChartSkeleton } from "@/components/ui/PageSkeleton";
import { ContradictionWatchCard, SecondOpinionCard, ProvenancePanel } from "@/components/provenance/ProvenancePanel";
import { KIND_LABELS, computeGenericAnalytics, type StoredDataset } from "@/lib/dataset";
import type { RawCsvRow } from "@/lib/csv";
import { useFilters } from "@/lib/filters-context";
import { filterKeyOf, genericMetricProvenance } from "@/lib/provenance";

const GenericTrendChart = dynamic(
  () =>
    import("@/components/dataset/GenericCharts").then((mod) => ({
      default: mod.GenericTrendChart,
    })),
  { ssr: false, loading: () => <ChartSkeleton /> },
);
const GenericBreakdownChart = dynamic(
  () =>
    import("@/components/dataset/GenericCharts").then((mod) => ({
      default: mod.GenericBreakdownChart,
    })),
  { ssr: false, loading: () => <ChartSkeleton className="h-72" /> },
);

export function GenericAnalyticsView({
  dataset,
  rows,
}: {
  dataset: StoredDataset;
  rows: RawCsvRow[];
}) {
  const { filters } = useFilters();
  const generic = computeGenericAnalytics(rows, dataset);
  const [inspected, setInspected] = useState<string | "trend" | "breakdown" | null>(null);
  const key = filterKeyOf(filters);
  const firstTileId = generic.tiles[0]?.id ?? null;
  const firstTileRef = useRef(firstTileId);
  firstTileRef.current = firstTileId;

  useEffect(() => {
    function applyHash() {
      const id = currentHash("");
      if (!id) return;
      if (id === "diagnose") setInspected(firstTileRef.current);
      if (id === "forecast") setInspected("trend");
      if (id === "prove" || id === "monitor") setInspected(null);
      scrollToSection(id);
    }
    applyHash();
    window.addEventListener("hashchange", applyHash);
    window.addEventListener("popstate", applyHash);
    return () => {
      window.removeEventListener("hashchange", applyHash);
      window.removeEventListener("popstate", applyHash);
    };
  }, []);
  const metricFor = (id: string) =>
    genericMetricProvenance(rows, dataset.rows, dataset, id, key);
  const primary = dataset.metricFields[0] ?? generic.tiles[0]?.id ?? "";
  const chartProvenance = useMemo(
    () => (primary ? metricFor(primary) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [primary, rows, dataset, key],
  );

  return (
    <>
      <div id="monitor" className="scroll-mt-24">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Monitor
        </h2>
        <div id="diagnose" className="scroll-mt-24 grid grid-cols-12 gap-4">
        {generic.tiles.map((tile) => {
          const isOpen = inspected === tile.id;
          return (
            <Card
              key={tile.id}
              className={`overflow-hidden ${isOpen ? "col-span-12" : "col-span-12 sm:col-span-6 xl:col-span-3"}`}
            >
              <KpiTile
                tile={{ ...tile, expandable: true }}
                expanded={isOpen}
                usedRowCount={metricFor(tile.id)?.usedRowCount}
                sourceRowCount={metricFor(tile.id)?.sourceRowCount}
                onToggle={() => setInspected((current) => (current === tile.id ? null : tile.id))}
              />
              <ProvenancePanel open={isOpen} provenance={metricFor(tile.id)} />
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
          <GenericTrendChart
            title={generic.seriesLabel}
            points={generic.series}
            selected={inspected === "trend"}
            onInspect={() => setInspected((current) => (current === "trend" ? null : "trend"))}
          />
          {inspected === "trend" ? (
            <div className="mt-3">
              <SecondOpinionCard provenance={chartProvenance} />
            </div>
          ) : null}
        </div>
        <div className="col-span-12 lg:col-span-4">
          <GenericBreakdownChart
            title={generic.breakdownLabel}
            points={generic.breakdown}
            selected={inspected === "breakdown"}
            onInspect={() =>
              setInspected((current) => (current === "breakdown" ? null : "breakdown"))
            }
          />
          {inspected === "breakdown" ? (
            <div className="mt-3">
              <SecondOpinionCard provenance={chartProvenance} />
            </div>
          ) : null}
        </div>
        </div>
      </div>
      <div id="prove" className="mt-6 scroll-mt-24">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Prove
        </h2>
        <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8">
          <SecondOpinionCard provenance={chartProvenance} />
        </div>
        <div className="col-span-12 lg:col-span-4">
          <ContradictionWatchCard />
        </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted">
        {KIND_LABELS[dataset.kind]} · {generic.rowCount.toLocaleString("en-US")} rows
        {dataset.timeField ? ` · time: ${dataset.timeField}` : ""}
        {dataset.categoryField ? ` · grouped by ${dataset.categoryField}` : ""}
      </p>
    </>
  );
}

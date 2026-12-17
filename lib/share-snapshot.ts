import { listClaims } from "@/lib/claims-store";
import { defaultFilters, filterRecords, formatDateRange } from "@/lib/data";
import {
  computeGenericAnalytics,
  filterGenericRows,
  type StoredDataset,
} from "@/lib/dataset";
import { getStoredDataset } from "@/lib/dataset-store";
import { buildExportModel } from "@/lib/export-model";
import { getOrSeedHrRecords } from "@/lib/hr-store";
import { computeKpis } from "@/lib/kpis";
import { dashboardProvenance, filterKeyOf } from "@/lib/provenance";
import { slimExportModel } from "@/lib/share";
import type { FilterState, KpiTileModel } from "@/lib/types";

export function asFilters(value: unknown): FilterState {
  const fallback = defaultFilters();
  if (!value || typeof value !== "object") return fallback;
  const row = value as Record<string, unknown>;
  return {
    startMonth:
      typeof row.startMonth === "string" && row.startMonth ? row.startMonth : fallback.startMonth,
    endMonth:
      typeof row.endMonth === "string" && row.endMonth ? row.endMonth : fallback.endMonth,
    department:
      typeof row.department === "string" && row.department ? row.department : fallback.department,
  };
}

export async function buildShareSnapshot(filters: FilterState): Promise<{
  tiles: KpiTileModel[];
  model: ReturnType<typeof slimExportModel> | null;
  error: string | null;
}> {
  const [{ records, error: recordsError }, stored, claims] = await Promise.all([
    getOrSeedHrRecords(),
    getStoredDataset(),
    listClaims(),
  ]);
  if (recordsError && records.length === 0 && !stored.dataset) {
    return { tiles: [], model: null, error: recordsError };
  }

  const dataset: StoredDataset | null = stored.dataset;
  const isHr = !dataset || dataset.kind === "hr";
  const key = filterKeyOf(filters);
  const filteredRecords = isHr ? filterRecords(records, filters) : [];
  const genericRows =
    !isHr && dataset
      ? filterGenericRows(
          dataset.rows,
          dataset,
          filters.startMonth,
          filters.endMonth,
          filters.department,
        )
      : [];

  const tiles = isHr
    ? computeKpis(filteredRecords).tiles
    : dataset
      ? computeGenericAnalytics(genericRows, dataset).tiles
      : [];

  const provenance = dashboardProvenance({
    isHr,
    records: filteredRecords,
    sourceRecords: records,
    dataset,
    genericRows,
    sourceRows: dataset?.rows ?? genericRows,
    filterKey: key,
  });

  const model = slimExportModel(
    buildExportModel({
      dataset,
      isHr,
      records: filteredRecords,
      genericRows,
      dateRangeLabel: formatDateRange(filters.startMonth, filters.endMonth),
      categoryLabel: filters.department,
      provenance,
      claim: claims.claims[0] ?? null,
    }),
  );

  return { tiles, model, error: null };
}

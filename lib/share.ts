import type { ExportModel } from "@/lib/export-model";
import type { KpiTileModel } from "@/lib/types";

export type SharedBrief = {
  token: string;
  createdAt: string;
  tiles: KpiTileModel[];
  model: ExportModel;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asTiles(value: unknown): KpiTileModel[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is KpiTileModel => {
    if (!isRecord(item)) return false;
    return typeof item.id === "string" && typeof item.label === "string" && typeof item.display === "string";
  });
}

export function slimExportModel(model: ExportModel): ExportModel {
  return {
    ...model,
    allRows: [],
    previewRows: model.previewRows.slice(0, 20),
    movements: model.movements.slice(-24),
    ups: model.ups.slice(0, 8),
    downs: model.downs.slice(0, 8),
    series: model.series.slice(-24),
  };
}

export function asSharedBrief(value: unknown): SharedBrief | null {
  if (!isRecord(value)) return null;
  const token = typeof value.token === "string" ? value.token : "";
  const createdAt = typeof value.createdAt === "string" ? value.createdAt : "";
  const model = value.model;
  if (!token || !createdAt || !isRecord(model)) return null;
  if (typeof model.filename !== "string" || !isRecord(model.outcome)) return null;
  if (typeof model.outcome.headline !== "string") return null;
  return {
    token,
    createdAt,
    tiles: asTiles(value.tiles),
    model: model as unknown as ExportModel,
  };
}

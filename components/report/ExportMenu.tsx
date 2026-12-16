"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, Presentation, ScrollText } from "lucide-react";
import { recordsToRawRows, type RawCsvRow } from "@/lib/csv";
import { buildExportModel, type AnalysisExportSlice } from "@/lib/export-model";
import { useFilters } from "@/lib/filters-context";
import { dashboardProvenance, filterKeyOf, vizProvenance } from "@/lib/provenance";
import type { CustomMeasure, SheetSpec } from "@/lib/analysis-workspace";

type Format = "xlsx" | "pptx" | "pdf" | "brief";

function yieldToPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export function ExportMenu({
  fileName,
  headers,
  rows,
  metricHint,
  analysis,
  sheetSpec,
  customMeasures,
}: {
  fileName?: string;
  headers?: string[];
  rows?: RawCsvRow[];
  metricHint?: string;
  analysis?: AnalysisExportSlice;
  sheetSpec?: SheetSpec;
  customMeasures?: CustomMeasure[];
}) {
  const {
    dataset,
    isHrDashboard,
    records,
    sourceRecords,
    genericRows,
    dateRangeLabel,
    departmentLabel,
    filters,
  } = useFilters();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<Format | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  async function exportAs(format: Format) {
    if (busy) return;
    setBusy(format);
    setOpen(false);
    await yieldToPaint();
    try {
      const key = filterKeyOf(filters);
      const provenance = sheetSpec
        ? vizProvenance(
            dataset && !isHrDashboard ? dataset.rows : recordsToRawRows(sourceRecords),
            rows ?? genericRows,
            sheetSpec,
            customMeasures ?? [],
            key,
            headers,
          )
        : dashboardProvenance({
            isHr: isHrDashboard,
            records,
            sourceRecords,
            dataset,
            genericRows,
            sourceRows: dataset?.rows ?? genericRows,
            filterKey: key,
          });
      const model = buildExportModel({
        filename: fileName,
        dataset,
        isHr: isHrDashboard,
        records,
        genericRows,
        headers,
        rows,
        dateRangeLabel,
        categoryLabel: departmentLabel,
        metricHint,
        analysis,
        provenance,
      });
      const files = await import("@/lib/export-files");
      if (format === "xlsx") await files.downloadExcelReport(model);
      else if (format === "pptx") await files.downloadPptReport(model);
      else if (format === "brief") await files.downloadDecisionBrief(model);
      else await files.downloadPdfReport(model);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div ref={rootRef} className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={() => void exportAs("brief")}
        disabled={Boolean(busy)}
        className="btn-press btn-primary min-h-11 px-3 text-sm"
      >
        <ScrollText size={16} />
        {busy === "brief" ? "Brief…" : "Decision brief"}
      </button>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={Boolean(busy)}
        className="btn-press btn-secondary min-h-11 px-3 text-sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More export formats"
      >
        <Download size={16} className="text-accent" />
        {busy && busy !== "brief" ? "Export…" : "Export"}
        <ChevronDown size={14} className="text-muted" />
      </button>
      {open ? (
        <div
          role="menu"
          className="menu-enter absolute right-0 top-full z-30 mt-1 w-52 overflow-hidden rounded-[10px] border border-border bg-surface py-1"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => void exportAs("xlsx")}
            className="btn-press flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-background"
          >
            <FileSpreadsheet size={15} className="text-accent" />
            Excel
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => void exportAs("pptx")}
            className="btn-press flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-background"
          >
            <Presentation size={15} className="text-accent" />
            PowerPoint
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => void exportAs("pdf")}
            className="btn-press flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-background"
          >
            <FileText size={15} className="text-accent" />
            PDF
          </button>
        </div>
      ) : null}
    </div>
  );
}

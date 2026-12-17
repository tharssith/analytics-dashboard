"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, Presentation, ScrollText } from "lucide-react";
import type { ExportModel } from "@/lib/export-model";

type Format = "brief" | "pdf" | "xlsx" | "pptx";

export function ResultsDownloads({ model }: { model: ExportModel }) {
  const [busy, setBusy] = useState<Format | null>(null);

  async function exportAs(format: Format) {
    if (busy) return;
    setBusy(format);
    try {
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
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      <button
        type="button"
        onClick={() => void exportAs("brief")}
        disabled={Boolean(busy)}
        className="btn-press btn-primary min-h-11 w-full px-3 text-sm sm:w-auto"
      >
        <ScrollText size={16} />
        {busy === "brief" ? "Brief…" : "Decision brief"}
      </button>
      <button
        type="button"
        onClick={() => void exportAs("pdf")}
        disabled={Boolean(busy)}
        className="btn-press btn-secondary min-h-11 w-full px-3 text-sm sm:w-auto"
      >
        <FileText size={16} className="text-accent" />
        {busy === "pdf" ? "PDF…" : "PDF"}
      </button>
      <button
        type="button"
        onClick={() => void exportAs("xlsx")}
        disabled={Boolean(busy)}
        className="btn-press btn-secondary min-h-11 w-full px-3 text-sm sm:w-auto"
      >
        <FileSpreadsheet size={16} className="text-accent" />
        {busy === "xlsx" ? "Excel…" : "Excel"}
      </button>
      <button
        type="button"
        onClick={() => void exportAs("pptx")}
        disabled={Boolean(busy)}
        className="btn-press btn-secondary min-h-11 w-full px-3 text-sm sm:w-auto"
      >
        <Presentation size={16} className="text-accent" />
        {busy === "pptx" ? "PowerPoint…" : "PowerPoint"}
      </button>
    </div>
  );
}

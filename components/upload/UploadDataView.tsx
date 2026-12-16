"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilterBar, toolbarButtonClass } from "@/components/filters/FilterBar";
import { Card } from "@/components/ui/Card";
import { AiFixReview, type SuggestedFix } from "@/components/upload/AiFixReview";
import { ChoiceStep } from "@/components/upload/ChoiceStep";
import { ColumnMappingForm } from "@/components/upload/ColumnMappingForm";
import { DatasetTypeCard } from "@/components/upload/DatasetTypeCard";
import { navyButtonClass } from "@/components/upload/upload-ui";
import {
  applyColumnMapping,
  emptyMapping,
  isMappingComplete,
  mappingFillCount,
  sanitizeColumnMapping,
  skippedRowsMessage,
  suggestColumnMapping,
  writeMappedCellsToRaw,
  type ColumnMapping,
  type DroppedSourceRow,
  type RawCsvRow,
  type RequiredHeader,
} from "@/lib/csv";
import { uniqueDepartments } from "@/lib/data";
import {
  buildLocalProfile,
  isNumericColumn,
  withKind,
  type DatasetKind,
  type DatasetProfile,
} from "@/lib/dataset";
import { useFilters } from "@/lib/filters-context";
import {
  clearUploadDraft,
  discardUploadDraft,
  loadSavedUploadDraft,
  persistUploadDraft,
  type UploadDraft,
} from "@/lib/upload-draft";
import {
  aiUsesHrMapping,
  shouldShowChoice,
  stageAfterChoice,
  type UploadPrepMode,
  type UploadStage,
} from "@/lib/upload-flow";
import {
  applyRawFieldFixes,
  applyValueFixes,
  failingRowIds,
  groupIssues,
  inspectGenericRows,
  inspectRows,
  mappedRowsFromRaw,
  rowsToRecords,
  type CellIssue,
  type MappedRow,
} from "@/lib/upload-validate";

function remainingIssuesMessage(issues: CellIssue[]): string {
  const rowCount = failingRowIds(issues).size;
  const issueCount = issues.length;
  return `${rowCount} row${rowCount === 1 ? "" : "s"} still ${
    rowCount === 1 ? "has" : "have"
  } ${issueCount} validation issue${issueCount === 1 ? "" : "s"}. Fix the highlighted cells before saving.`;
}

type Mode = UploadPrepMode;
type Stage = UploadStage;

export function UploadDataView() {
  const router = useRouter();
  const { replaceSourceRecords, replaceDataset, deleteSavedData, dataset } = useFilters();
  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawCsvRow[]>([]);
  const [sourceDataRows, setSourceDataRows] = useState(0);
  const [droppedRows, setDroppedRows] = useState<DroppedSourceRow[]>([]);
  const [mode, setMode] = useState<Mode | null>(null);
  const [stage, setStage] = useState<Stage>("choice");
  const [mapping, setMapping] = useState<ColumnMapping>(emptyMapping);
  const [mappingLoading, setMappingLoading] = useState(false);
  const [mappedRows, setMappedRows] = useState<MappedRow[]>([]);
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<SuggestedFix[]>([]);
  const [aiSkipped, setAiSkipped] = useState(0);
  const [audit, setAudit] = useState<string[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [mappingError, setMappingError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [savedLabel, setSavedLabel] = useState<string | null>(null);
  const [profile, setProfile] = useState<DatasetProfile | null>(null);
  const [typeLoading, setTypeLoading] = useState(false);
  const mapRequest = useRef(0);
  const [savedDraft, setSavedDraft] = useState<UploadDraft | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void loadSavedUploadDraft().then((draft) => {
      if (draft) setSavedDraft(draft);
    });
  }, []);

  function resetWorking() {
    setMode(null);
    setStage("choice");
    setMapping(emptyMapping());
    setMappingLoading(false);
    setMappedRows([]);
    setFlaggedIds(new Set());
    setAiSuggestions([]);
    setAiSkipped(0);
    setAiLoading(false);
    setAudit([]);
    setSaveError(null);
    setMappingError(null);
    setSavedLabel(null);
    setProfile(null);
    setTypeLoading(false);
    clearUploadDraft();
  }

  async function onFile(file: File) {
    setFileName(file.name);
    resetWorking();
    setParseError(null);
    setHeaders([]);
    setRawRows([]);
    setSourceDataRows(0);
    setDroppedRows([]);
    try {
      const { parseRawUpload } = await import("@/lib/spreadsheet");
      const raw = await parseRawUpload(file);
      if (raw.errors.length > 0 && raw.rows.length === 0) {
        setParseError(raw.errors[0] ?? "Could not parse that file.");
        return;
      }
      const skipMessage = skippedRowsMessage(
        raw.sourceDataRows,
        raw.rows.length,
        raw.droppedRows,
      );
      setHeaders(raw.headers);
      setRawRows(raw.rows);
      setSourceDataRows(raw.sourceDataRows);
      setDroppedRows(raw.droppedRows);
      setProfile(buildLocalProfile(file.name, raw.headers, raw.rows));
      setStage("choice");
      if (skipMessage) {
        setParseError(skipMessage);
      }
    } catch {
      setParseError("Could not read that file. Use a CSV or Excel (.xlsx) spreadsheet.");
    }
  }

  async function detectProfile(current: DatasetProfile): Promise<DatasetProfile> {
    try {
      const response = await fetch("/api/detect-dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: current.filename,
          headers,
          rows: rawRows.slice(0, 25),
        }),
      });
      const detected = (await response.json()) as DatasetProfile;
      if (detected?.kind) {
        return { ...detected, filename: current.filename, headers };
      }
    } catch {
      // Keep the local profile if detection fails.
    }
    return current;
  }

  async function fetchAiColumnMapping(fileHeaders: string[]): Promise<ColumnMapping> {
    const local = suggestColumnMapping(fileHeaders);
    if (fileHeaders.length === 0) return local;
    const requestId = mapRequest.current + 1;
    mapRequest.current = requestId;
    console.info("[upload] map-columns request", {
      count: fileHeaders.length,
      headers: fileHeaders,
    });
    try {
      const response = await fetch("/api/map-columns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headers: fileHeaders }),
      });
      const payload = (await response.json()) as Record<string, unknown>;
      console.info("[upload] map-columns response", {
        ok: response.ok,
        status: response.status,
        payload,
      });
      if (mapRequest.current !== requestId) return local;
      if (!response.ok) return local;
      const next = sanitizeColumnMapping(payload, fileHeaders);
      return mappingFillCount(next) >= mappingFillCount(local) ? next : local;
    } catch (error) {
      console.info("[upload] map-columns failed", error);
      return local;
    }
  }

  async function startHrMapping(nextMode: Mode) {
    const fileHeaders = headers;
    setStage("mapping");
    setSaveError(null);
    setMappingError(null);
    setMapping(emptyMapping());
    if (nextMode === "manual") {
      setMapping(suggestColumnMapping(fileHeaders));
      return;
    }
    setMappingLoading(true);
    const next = await fetchAiColumnMapping(fileHeaders);
    setMapping(next);
    setMappingLoading(false);
    if (isMappingComplete(next, fileHeaders)) {
      await continueMapping(next, "ai");
      return;
    }
    setMappingError("AI couldn't determine matches — please map manually below");
  }

  async function chooseMode(nextMode: Mode) {
    setMode(nextMode);
    setSaveError(null);
    setMappingError(null);
    const local =
      profile ??
      (fileName ? buildLocalProfile(fileName, headers, rawRows) : null);
    if (!local) return;
    setProfile(local);
    if (nextMode === "manual") {
      const initialStage = stageAfterChoice(local.kind);
      setStage(initialStage);
      if (initialStage === "mapping") await startHrMapping(nextMode);
      return;
    }

    setTypeLoading(true);
    setMappingLoading(true);
    setStage("roles");
    const nextProfile = await detectProfile(local);
    setProfile(nextProfile);

    if (nextProfile.kind === "hr" || nextProfile.typeFromHeaders === "hr") {
      const aiMapping = await fetchAiColumnMapping(headers);
      setMapping(aiMapping);
      setTypeLoading(false);
      setMappingLoading(false);
      if (aiUsesHrMapping(nextProfile.kind, isMappingComplete(aiMapping, headers))) {
        await continueMapping(aiMapping, "ai");
        return;
      }
      if (nextProfile.kind === "hr" && nextProfile.typeFromHeaders === "hr") {
        setStage("mapping");
        setMappingError("AI couldn't determine matches — please map manually below");
        return;
      }
    }

    const genericProfile =
      nextProfile.kind === "hr"
        ? withKind(
            nextProfile,
            nextProfile.typeFromHeaders !== "hr"
              ? nextProfile.typeFromHeaders
              : "generic",
          )
        : nextProfile;
    setProfile(genericProfile);
    setTypeLoading(false);
    setMappingLoading(false);
    await saveGenericDataset(genericProfile, "ai");
  }

  function metricsFor(timeField: string | null, categoryField: string | null): string[] {
    return headers.filter(
      (header) =>
        header !== timeField &&
        header !== categoryField &&
        isNumericColumn(rawRows, header),
    );
  }

  function onKindChange(kind: DatasetKind) {
    setProfile((current) => (current ? withKind(current, kind) : current));
    if (!mode) return;
    if (kind === "hr" && stage === "roles") {
      void startHrMapping(mode);
    } else if (kind !== "hr" && stage === "mapping") {
      setStage("roles");
    }
  }

  async function saveGenericDataset(
    activeProfile = profile,
    activeMode: Mode = mode ?? "manual",
  ) {
    if (!activeProfile || !fileName) return;
    const skipMessage = skippedRowsMessage(sourceDataRows, rawRows.length, droppedRows);
    if (skipMessage) {
      setSaveError(skipMessage);
      return;
    }
    const issues = inspectGenericRows(rawRows, activeProfile.timeField);
    if (issues.length > 0) {
      const ids = failingRowIds(issues);
      setFlaggedIds(ids);
      setSaveError(remainingIssuesMessage(issues));
      const nextAudit = [
        `Parsed ${rawRows.length} of ${sourceDataRows} source rows`,
        `${ids.size} row${ids.size === 1 ? "" : "s"} flagged for invalid ${activeProfile.timeField ?? "date"} values`,
      ];
      setAudit(nextAudit);
      if (activeMode === "ai") {
        setStage("ai-fixes");
        await requestAiFixes(issues);
        return;
      }
      goToEditor(nextAudit, ids, [], rawRows, "generic");
      return;
    }
    setBusy(true);
    setSaveError(null);
    const ok = await replaceDataset({
      ...activeProfile,
      filename: fileName,
      rows: rawRows,
    });
    setBusy(false);
    if (!ok) {
      setSaveError("Could not save this dataset.");
      return;
    }
    await discardUploadDraft();
    setSavedDraft(null);
    setSavedLabel(`Loaded ${rawRows.length} rows from ${fileName}.`);
    setStage("saved");
  }

  function goToEditor(
    nextAudit: string[],
    ids: Set<string>,
    mapped: MappedRow[],
    raw = rawRows,
    kind: "hr" | "generic" = "hr",
  ) {
    void persistUploadDraft({
      fileName: fileName ?? "File",
      headers,
      rawRows:
        kind === "generic" ? raw : writeMappedCellsToRaw(raw, mapping, mapped),
      mapping,
      mode: mode ?? "manual",
      audit: nextAudit,
      flaggedIds: [...ids],
      kind,
      profile: kind === "generic" ? profile : undefined,
      sourceDataRows,
    });
    router.push("/upload/edit");
  }

  async function requestAiFixes(issues: CellIssue[]) {
    setAiLoading(true);
    try {
      const response = await fetch("/api/fix-values", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groups: groupIssues(issues) }),
      });
      const payload = (await response.json()) as {
        groups?: Array<{
          field?: string;
          fixes?: Array<{ original?: string; suggested?: string | null }>;
        }>;
      };
      const suggestions: SuggestedFix[] = [];
      let skipped = 0;
      for (const group of payload.groups ?? []) {
        if (!group.field) continue;
        for (const fix of group.fixes ?? []) {
          if (typeof fix.original !== "string") continue;
          if (typeof fix.suggested === "string" && fix.suggested.length > 0) {
            suggestions.push({
              field: group.field,
              original: fix.original,
              suggested: fix.suggested,
            });
          } else {
            skipped += 1;
          }
        }
      }
      setAiSuggestions(suggestions);
      setAiSkipped(skipped);
    } catch {
      setAiSuggestions([]);
      setAiSkipped(issues.length);
    } finally {
      setAiLoading(false);
    }
  }

  async function continueMapping(
    activeMapping = mapping,
    activeMode: Mode = mode ?? "manual",
  ) {
    if (!isMappingComplete(activeMapping, headers)) return;
    setMapping(activeMapping);
    const rows = mappedRowsFromRaw(applyColumnMapping(rawRows, activeMapping));
    setMappedRows(rows);
    const mappedCount = Object.values(activeMapping).filter(Boolean).length;
    const prefix = activeMode === "ai" ? "AI" : "Manual";
    const nextAudit = [`${prefix}: mapped ${mappedCount} columns`];
    const issues = inspectRows(rows);
    if (activeMode === "manual") {
      setAudit(nextAudit);
      if (issues.length === 0) {
        await persistRows(rows);
        return;
      }
      setSaveError(null);
      goToEditor(nextAudit, failingRowIds(issues), rows);
      return;
    }
    setAudit(nextAudit);
    if (issues.length === 0) {
      await persistRows(rows);
      return;
    }
    setFlaggedIds(failingRowIds(issues));
    setStage("ai-fixes");
    await requestAiFixes(issues);
  }

  async function applyAiFixes() {
    const generic = Boolean(profile && profile.kind !== "hr");
    if (generic) {
      let nextRows = rawRows;
      const counts = new Map<string, number>();
      for (const field of new Set(aiSuggestions.map((fix) => fix.field))) {
        const fixes = aiSuggestions.filter((fix) => fix.field === field);
        const before = inspectGenericRows(nextRows, field).length;
        nextRows = applyRawFieldFixes(nextRows, field, fixes);
        const after = inspectGenericRows(nextRows, field).length;
        const fixed = Math.max(0, before - after);
        if (fixed > 0) counts.set(field, fixed);
      }
      setRawRows(nextRows);
      const remaining = inspectGenericRows(nextRows, profile?.timeField ?? null);
      setFlaggedIds(failingRowIds(remaining));
      const fixNotes = [...counts.entries()].map(
        ([field, count]) => `fixed ${count} ${field} value${count === 1 ? "" : "s"}`,
      );
      const nextAudit =
        fixNotes.length > 0 ? [...audit, `AI: ${fixNotes.join(", ")}`] : audit;
      setAudit(nextAudit);
      if (remaining.length === 0) {
        await saveGenericDataset(profile, "ai");
        return;
      }
      goToEditor(nextAudit, failingRowIds(remaining), [], nextRows, "generic");
      return;
    }
    let nextRows = mappedRows;
    const counts = new Map<string, number>();
    for (const field of new Set(aiSuggestions.map((fix) => fix.field))) {
      const fixes = aiSuggestions.filter((fix) => fix.field === field);
      const before = inspectRows(nextRows).filter((issue) => issue.field === field)
        .length;
      nextRows = applyValueFixes(nextRows, field as RequiredHeader, fixes);
      const after = inspectRows(nextRows).filter((issue) => issue.field === field)
        .length;
      const fixed = Math.max(0, before - after);
      if (fixed > 0) counts.set(field, fixed);
    }
    setMappedRows(nextRows);
    const remaining = inspectRows(nextRows);
    setFlaggedIds(failingRowIds(remaining));
    const fixNotes = [...counts.entries()].map(
      ([field, count]) => `fixed ${count} ${field} value${count === 1 ? "" : "s"}`,
    );
    setAudit((current) =>
      fixNotes.length > 0 ? [...current, `AI: ${fixNotes.join(", ")}`] : current,
    );
    if (remaining.length === 0) {
      await persistRows(nextRows);
      return;
    }
    goToEditor(
      fixNotes.length > 0
        ? [...audit, `AI: ${fixNotes.join(", ")}`]
        : audit,
      failingRowIds(remaining),
      nextRows,
    );
  }

  function openManualFix() {
    if (profile && profile.kind !== "hr") {
      const ids = failingRowIds(inspectGenericRows(rawRows, profile.timeField));
      goToEditor(audit, ids, [], rawRows, "generic");
      return;
    }
    const ids = failingRowIds(inspectRows(mappedRows));
    goToEditor(audit, ids, mappedRows);
  }

  async function persistRows(rows: MappedRow[]) {
    setMappedRows(rows);
    const skipMessage = skippedRowsMessage(sourceDataRows, rows.length, droppedRows);
    if (skipMessage) {
      setSaveError(skipMessage);
      goToEditor(audit, failingRowIds(inspectRows(rows)), rows);
      return false;
    }
    const issues = inspectRows(rows);
    if (issues.length > 0) {
      const failing = failingRowIds(issues);
      setFlaggedIds((current) => {
        const next = new Set(current);
        for (const id of failing) next.add(id);
        return next;
      });
      setSaveError(remainingIssuesMessage(issues));
      goToEditor(audit, failing, rows);
      return false;
    }

    const converted = rowsToRecords(rows);
    if (converted.errors.length > 0) {
      setSaveError(converted.errors[0] ?? "Some rows still fail validation.");
      setFlaggedIds(failingRowIds(inspectRows(rows)));
      goToEditor(audit, failingRowIds(inspectRows(rows)), rows);
      return false;
    }

    setBusy(true);
    setSaveError(null);
    const ok = await replaceSourceRecords(converted.records);
    setBusy(false);
    if (!ok) {
      setSaveError("Could not save records.");
      setStage("ready");
      return false;
    }

    const remainingFlagged = [...flaggedIds].filter((id) =>
      inspectRows(rows).some((issue) => issue.rowId === id),
    ).length;
    const manualFixed = Math.max(0, flaggedIds.size - remainingFlagged);
    if (mode === "manual" && flaggedIds.size > 0) {
      setAudit((current) => [
        ...current,
        `Manual: fixed ${manualFixed} row${manualFixed === 1 ? "" : "s"} by hand`,
      ]);
    } else if (mode === "ai" && manualFixed > 0) {
      setAudit((current) => [
        ...current,
        `AI: ${manualFixed} remaining cell group${manualFixed === 1 ? "" : "s"} fixed manually`,
      ]);
    }
    const depts = uniqueDepartments(converted.records);
    if (converted.records.length !== rows.length) {
      setSaveError(
        skippedRowsMessage(rows.length, converted.records.length) ??
          "Some rows were dropped during conversion.",
      );
      goToEditor(audit, failingRowIds(inspectRows(rows)), rows);
      return false;
    }
    await discardUploadDraft();
    setSavedDraft(null);
    setSavedLabel(
      `Loaded ${converted.records.length} of ${sourceDataRows} source rows for ${depts.length} department${
        depts.length === 1 ? "" : "s"
      }.`,
    );
    setStage("saved");
    return true;
  }

  const issuesLeft = inspectRows(mappedRows).length;
  const canSave = mappedRows.length > 0 && issuesLeft === 0 && !busy;
  const aiPreparing =
    mode === "ai" &&
    (typeLoading || mappingLoading) &&
    stage !== "ai-fixes" &&
    stage !== "saved";

  return (
    <div className="min-h-screen overflow-x-hidden bg-background px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <div className="mt-1">
          <h1 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            Upload data
          </h1>
        </div>
        <p className="mt-1 text-sm text-muted">
          Upload data — it is saved to your account automatically. Log out and
          back in and the same file is still there until you delete it.
        </p>
      </header>

      <div className="mb-5">
        <FilterBar
          actionHref="/dashboard"
          actionLabel="← Back to Dashboard"
          actionIcon="back"
        />
      </div>

      {dataset?.filename ? (
        <Card className="mb-5 max-w-xl p-5">
          <p className="text-sm text-foreground">
            Saved for this account: <span className="font-medium">{dataset.filename}</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            This stays after logout. Only delete if you want to start over with the demo file.
          </p>
          <button
            type="button"
            disabled={deleting}
            className={`${toolbarButtonClass} mt-3`}
            onClick={() => {
              if (!window.confirm("Delete your saved file from this account?")) return;
              setDeleting(true);
              void deleteSavedData().finally(() => setDeleting(false));
            }}
          >
            {deleting ? "Deleting…" : "Delete saved data"}
          </button>
        </Card>
      ) : null}

      {savedDraft ? (
        <Card className="mb-5 max-w-xl p-5">
          <p className="text-sm text-foreground">
            Unfinished spreadsheet: <span className="font-medium">{savedDraft.fileName}</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            Kept from your last session. Continue editing or discard it.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/upload/edit" className={toolbarButtonClass}>
              Continue
            </Link>
            <button
              type="button"
              className={toolbarButtonClass}
              onClick={() => {
                void discardUploadDraft();
                setSavedDraft(null);
              }}
            >
              Discard draft
            </button>
          </div>
        </Card>
      ) : null}

      <Card className="mb-5 max-w-xl p-5">
        <label className="flex cursor-pointer flex-col gap-2">
          <span className="text-xs font-medium text-muted">CSV or Excel file</span>
          <input
            type="file"
            accept=".csv,.xlsx,.xls,.xlsm,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            className="text-sm text-foreground file:mr-3 file:h-11 file:rounded-[10px] file:border file:border-border file:bg-surface file:px-3 file:text-sm file:font-medium file:text-foreground file:transition-colors file:duration-150 hover:file:border-accent/40 hover:file:bg-background/80"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void onFile(file);
            }}
          />
        </label>
        {fileName ? (
          <p className="mt-3 text-sm text-foreground">
            {fileName}
            {rawRows.length > 0
              ? ` · parsed ${rawRows.length.toLocaleString("en-US")} of ${sourceDataRows.toLocaleString("en-US")} source rows`
              : ""}
          </p>
        ) : null}
        {parseError ? <p className="mt-3 text-sm text-rag-red">{parseError}</p> : null}
      </Card>

      {shouldShowChoice(stage, rawRows.length) ? (
        <ChoiceStep
          fileName={fileName ?? "File"}
          rowCount={rawRows.length}
          onChoose={(next) => void chooseMode(next)}
        />
      ) : null}

      {aiPreparing ? (
        <Card className="mb-5 max-w-xl p-5">
          <p className="text-sm font-medium text-foreground">AI is preparing your file…</p>
          <p className="mt-1 text-xs leading-5 text-muted">
            Matching columns and checking values. You will only be asked to
            review leftover errors the AI cannot fix.
          </p>
        </Card>
      ) : null}

      {profile &&
      rawRows.length > 0 &&
      mode === "manual" &&
      stage !== "choice" &&
      stage !== "saved" ? (
        <DatasetTypeCard
          profile={profile}
          loading={typeLoading}
          aiAssisted={false}
          onKindChange={onKindChange}
          onTimeChange={(field) =>
            setProfile((current) =>
              current
                ? {
                    ...current,
                    timeField: field || null,
                    metricFields: metricsFor(field || null, current.categoryField),
                  }
                : current,
            )
          }
          onCategoryChange={(field) =>
            setProfile((current) =>
              current
                ? {
                    ...current,
                    categoryField: field || null,
                    metricFields: metricsFor(current.timeField, field || null),
                  }
                : current,
            )
          }
        />
      ) : null}

      {stage === "roles" && mode === "manual" && profile && profile.kind !== "hr" ? (
        <div className="mb-5 max-w-xl">
          {saveError ? <p className="mb-3 text-sm text-rag-red">{saveError}</p> : null}
          <button
            type="button"
            disabled={busy || typeLoading}
            onClick={() => void saveGenericDataset()}
            className={navyButtonClass}
          >
            {busy ? "Saving…" : "Load this dataset on the dashboard"}
          </button>
        </div>
      ) : null}

      {stage === "mapping" &&
      mode &&
      !aiPreparing &&
      (!profile || profile.kind === "hr") ? (
        <ColumnMappingForm
          key={`${fileName}:${headers.join("|")}`}
          headers={headers}
          mapping={mapping}
          loading={mappingLoading}
          busy={busy}
          error={mappingError}
          aiAssisted={mode === "ai"}
          onChange={setMapping}
          onContinue={() => void continueMapping()}
        />
      ) : null}
      {stage === "mapping" && saveError ? (
        <p className="mt-3 max-w-xl text-sm text-rag-red">{saveError}</p>
      ) : null}

      {stage === "ai-fixes" ? (
        <AiFixReview
          loading={aiLoading}
          suggestions={aiSuggestions}
          skipped={aiSkipped}
          onApply={() => void applyAiFixes()}
          onSkip={openManualFix}
        />
      ) : null}

      {stage === "ready" ? (
        <div className="mt-5 max-w-xl">
          {saveError ? <p className="mb-3 text-sm text-rag-red">{saveError}</p> : null}
          <button
            type="button"
            disabled={!canSave}
            onClick={() => void persistRows(mappedRows)}
            className={navyButtonClass}
          >
            {busy ? "Saving…" : "Save and Continue"}
          </button>
        </div>
      ) : null}

      {stage === "saved" && savedLabel ? (
        <Card className="mt-5 max-w-xl p-5">
          <p className="text-sm text-foreground">{savedLabel}</p>
          <Link href="/dashboard" className={`${toolbarButtonClass} mt-4`}>
            View Dashboard →
          </Link>
        </Card>
      ) : null}

      {audit.length > 0 ? (
        <p className="mt-6 max-w-2xl text-xs leading-5 text-muted">
          {audit.join(" · ")}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowLeft, BarChart3, X } from "lucide-react";
import type { ReactNode } from "react";
import { dataset as companyDataset, uniqueMonths } from "@/lib/data";
import { uniqueGenericMonths, KIND_LABELS } from "@/lib/dataset";
import { useFilters } from "@/lib/filters-context";
import type { DepartmentFilter } from "@/lib/types";

export const toolbarButtonClass =
  "btn-press btn-secondary min-h-11 px-3 text-sm";

const selectClass =
  "h-11 w-full rounded-[10px] border border-border bg-surface px-2.5 text-sm font-medium text-foreground outline-none transition-[border-color,background-color] duration-[var(--dur-fast)] ease-[var(--ease-out)] focus:border-accent";

export function FilterBar({
  actionHref,
  actionLabel,
  actionIcon = "forward",
  extraActions,
}: {
  actionHref: string;
  actionLabel: string;
  actionIcon?: "forward" | "back";
  extraActions?: ReactNode;
}) {
  const {
    filters,
    setFilters,
    setDepartment,
    sourceRecords,
    dataset,
    isHrDashboard,
    categoryFieldLabel,
    departments,
  } = useFilters();
  const months = isHrDashboard
    ? uniqueMonths(sourceRecords)
    : uniqueGenericMonths(dataset?.rows ?? [], dataset?.timeField ?? null);
  const clickFiltered = filters.department !== "All";

  return (
    <div className="flex flex-wrap items-end gap-3 sm:gap-4">
      {months.length > 0 ? (
      <>
      <label className="flex min-w-0 flex-1 basis-[calc(50%-0.4rem)] flex-col gap-1.5 text-xs font-medium text-muted sm:min-w-[140px] sm:flex-none sm:basis-auto">
        From
        <select
          value={filters.startMonth}
          onChange={(event) => {
            const startMonth = event.target.value;
            setFilters({
              ...filters,
              startMonth,
              endMonth:
                startMonth > filters.endMonth ? startMonth : filters.endMonth,
            });
          }}
          className={selectClass}
        >
          {months.map((month) => (
            <option key={month} value={month} disabled={month > filters.endMonth}>
              {month}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-0 flex-1 basis-[calc(50%-0.4rem)] flex-col gap-1.5 text-xs font-medium text-muted sm:min-w-[140px] sm:flex-none sm:basis-auto">
        To
        <select
          value={filters.endMonth}
          onChange={(event) => {
            const endMonth = event.target.value;
            setFilters({
              ...filters,
              endMonth,
              startMonth:
                endMonth < filters.startMonth ? endMonth : filters.startMonth,
            });
          }}
          className={selectClass}
        >
          {months.map((month) => (
            <option key={month} value={month} disabled={month < filters.startMonth}>
              {month}
            </option>
          ))}
        </select>
      </label>
      </>
      ) : null}

      <label className="flex min-w-0 flex-1 basis-full flex-col gap-1.5 text-xs font-medium text-muted sm:min-w-[160px] sm:flex-none sm:basis-auto">
        {categoryFieldLabel}
        <select
          value={filters.department}
          onChange={(event) =>
            setDepartment(event.target.value as DepartmentFilter)
          }
          className={selectClass}
        >
          <option value="All">All</option>
          {departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>
      </label>

      {clickFiltered ? (
        <button
          type="button"
          onClick={() => setDepartment("All")}
          className="btn-press btn-primary min-h-11 px-3 text-xs"
        >
          Filtered: {filters.department}
          <X size={14} strokeWidth={2} />
        </button>
      ) : null}

      <div className="flex w-full flex-wrap items-center gap-3 sm:ml-auto sm:w-auto">
        <Link href={actionHref} className={toolbarButtonClass}>
          {actionIcon === "back" ? (
            <ArrowLeft size={16} className="text-accent" />
          ) : (
            <BarChart3 size={16} className="text-accent" />
          )}
          {actionLabel}
        </Link>
        {extraActions}
        <p className="text-xs text-muted">
          {dataset?.filename
            ? `${KIND_LABELS[dataset.kind]} · ${dataset.filename}`
            : `${companyDataset.company.name} · ${companyDataset.period.start} to ${companyDataset.period.end}`}
        </p>
      </div>
    </div>
  );
}

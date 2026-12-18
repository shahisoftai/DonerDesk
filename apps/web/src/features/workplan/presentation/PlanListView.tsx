"use client";

import { useState } from "react";
import Link from "next/link";
import { countOf } from "@donordesk/domain/core/plural.js";
import { WORKPLAN_COPY, formatShortDate } from "@donordesk/domain/contexts/workplan/index.js";
import type { WorkPlanRow } from "@/lib/server/schemas";
import { Badge } from "@/components/data/Badge";
import { groupPlanList } from "../domain/plan-list-view";
import { waitingLine } from "../domain/dependency-view";
import { BulkPlanBar } from "./BulkPlanBar";
import { UndoBulkBanner } from "./UndoBulkBanner";
import type { BulkPlanResult } from "@/lib/server/schemas";
import { MarkDoneButton } from "./MarkDoneButton";
import { PlanStatusControl } from "./PlanStatusControl";

import { Tx } from "@/components/i18n/Tx";
const SIGNAL_TONE = { ON_TIME: "success", LATE: "danger", DONE: "neutral", CANCELLED: "neutral" } as const;

function dates(row: WorkPlanRow, today: string): string {
  return row.plannedStart === row.plannedEnd ? formatShortDate(row.plannedStart, today) : `${formatShortDate(row.plannedStart, today)} to ${formatShortDate(row.plannedEnd, today)}`;
}

function leadName(row: WorkPlanRow, userId: string, names: Record<string, string>): string {
  if (!row.ownerUserId) return "No lead yet";
  if (row.ownerUserId === userId) return "You";
  return names[row.ownerUserId] ?? "A team member";
}

/** The List view: grouped This week / Next week / Later / Done. Buttons the person cannot use are not rendered. */
export function PlanListView({ projectId, rows, today, userId, names, defaultMine, changeableIds, fieldChips = {}, canExport = true }: {
  projectId: string;
  rows: WorkPlanRow[];
  today: string;
  userId: string;
  names: Record<string, string>;
  defaultMine: boolean;
  /** Ids of the activities this person may change the status of (decided on the server; plain data so it can cross to the browser). */
  changeableIds: string[];
  fieldChips?: Record<string, string[]>;
  /** The spreadsheet of the whole plan is for people who see the project's analysis (Phase 63b). */
  canExport?: boolean;
}) {
  const [mineOnly, setMineOnly] = useState(defaultMine);
  const [completedOnly, setCompletedOnly] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [lastChange, setLastChange] = useState<{ applied: number; undo: BulkPlanResult["undo"] } | null>(null);
  const groups = groupPlanList(rows, today, { mineOnly, userId, completedOnly });

  return (
    <div className="space-y-6">
      {canExport && <a href={`/projects/${projectId}/activities/plan/export`} className="float-right text-sm text-brand-700 underline dark:text-brand-300"><Tx s="Download as a spreadsheet (CSV)" /></a>}
      <div className="flex flex-wrap gap-4">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} className="h-4 w-4" /><Tx s="Only mine" /></label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={completedOnly} onChange={(e) => setCompletedOnly(e.target.checked)} className="h-4 w-4" />
          {WORKPLAN_COPY.tabCompleted}
        </label>
      </div>
      {selected.length > 0 && (
        <BulkPlanBar projectId={projectId} selected={selected} leads={Object.entries(names).map(([id, label]) => ({ id, label }))} onClear={() => setSelected([])} onApplied={setLastChange} />
      )}
      {lastChange && <UndoBulkBanner projectId={projectId} applied={lastChange.applied} undo={lastChange.undo} onDone={() => setLastChange(null)} />}
      {groups.length === 0 && <p className="text-sm text-slate-500">{completedOnly ? "Nothing completed yet." : mineOnly ? "Nothing planned for you." : "Nothing planned yet."}</p>}
      {groups.map((group) => (
        <section key={group.key} aria-labelledby={`plan-${group.key}`}>
          <details open={!group.collapsed}>
            <summary id={`plan-${group.key}`} className="cursor-pointer text-sm font-semibold text-slate-800 dark:text-slate-100">
              {group.label} <span className="font-normal text-slate-500">({group.items.length})</span>
            </summary>
            <ul className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-white/10 dark:border-white/10">
              {group.items.map((row) => (
                <li key={row.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                  {changeableIds.includes(row.id) && (
                    <input
                      type="checkbox"
                      className="h-4 w-4 self-start"
                      aria-label={`Select ${row.title}`}
                      checked={selected.includes(row.id)}
                      onChange={(e) => setSelected(e.target.checked ? [...selected, row.id] : selected.filter((x) => x !== row.id))}
                    />
                  )}
                  <div className="min-w-0">
                    <Link href={`/projects/${projectId}/activities/plan/${row.id}`} data-panel-item className="link-quiet">{row.title}</Link>
                    {waitingLine(row.waitingFor) && <p className="text-xs font-medium text-amber-700 dark:text-amber-400">{waitingLine(row.waitingFor)}</p>}
                    {(fieldChips[row.id] ?? []).length > 0 && <p className="text-xs text-slate-600 dark:text-slate-300">{(fieldChips[row.id] ?? []).join(" · ")}</p>}
                    <p className="text-xs text-slate-500">
                      {dates(row, today)}
                      {row.originalStart && row.originalEnd && (row.originalStart !== row.plannedStart || row.originalEnd !== row.plannedEnd) && (
                        <> · moved from {formatShortDate(row.originalStart, today)}</>
                      )}
                      {" · "}{leadName(row, userId, names)}
                      {row.completedActivities > 0 && <> · {countOf(row.completedActivities, "completed activity", "completed activities")}</>}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={SIGNAL_TONE[row.signal]} title={row.signalReason}>{row.signalLabel}</Badge>
                    {changeableIds.includes(row.id) && (row.status === "PLANNED" || row.status === "IN_PROGRESS") && <MarkDoneButton projectId={projectId} itemId={row.id} />}
                    <PlanStatusControl itemId={row.id} status={row.status} suggested={row.suggestedStatus} canChange={changeableIds.includes(row.id)} />
                  </div>
                </li>
              ))}
            </ul>
          </details>
        </section>
      ))}
    </div>
  );
}

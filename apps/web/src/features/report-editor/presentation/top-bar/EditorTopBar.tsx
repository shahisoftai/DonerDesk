"use client";

import Link from "next/link";
import { Badge } from "@/components/data/Badge";
import { Button } from "@/components/ui/Button";
import { reportDraftStatusTone } from "@/lib/shared/tone";
import { REPORT_DRAFT_STATUS_LABEL } from "@/lib/labels";
import type { PrimaryAction } from "../../application/primary-action";
import { MoreActionsMenu, type MenuItem } from "./MoreActionsMenu";
import { ReadinessButton } from "./ReadinessButton";
import { IssueNavigator } from "./IssueNavigator";

import { Tx } from "@/components/i18n/Tx";
export function EditorTopBar({
  backHref,
  eyebrow,
  title,
  draftStatus,
  version,
  saveStatus,
  readinessPercent,
  todo,
  checksOpen,
  onOpenChecks,
  primary,
  primaryPending,
  onPrimary,
  secondary,
  issues,
  menuItems,
  generation,
}: {
  backHref: string;
  eyebrow: string;
  title: string;
  draftStatus: string | null;
  version: number | null;
  /** Autosave state of the section being edited (null when not editing). */
  saveStatus: "idle" | "dirty" | "saving" | "saved" | "failed" | "conflict" | null;
  readinessPercent: number;
  todo: number;
  checksOpen: boolean;
  onOpenChecks: () => void;
  primary: PrimaryAction;
  primaryPending: boolean;
  onPrimary: () => void;
  /** A second visible action next to the primary one (reviewer: "Request changes"). */
  secondary?: { label: string; onClick: () => void };
  issues: { position: number; total: number; onPrev: () => void; onNext: () => void };
  menuItems: MenuItem[];
  generation: { active: boolean; done: number; total: number; etaLabel: string | null; stopping: boolean; onStop: () => void };
}) {
  return (
    <div className="sticky top-16 z-30 -mx-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-slate-950/90 sm:-mx-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 basis-[18rem] items-center gap-3">
        <Link
          href={backHref}
          aria-label="Back to reports"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{eyebrow}</p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-base font-semibold tracking-tight">{title}</h1>
            {draftStatus && (
              <Badge tone={reportDraftStatusTone(draftStatus)}>
                {REPORT_DRAFT_STATUS_LABEL[draftStatus] ?? draftStatus.toLowerCase().replace(/_/g, " ")}
              </Badge>
            )}
            {version !== null && <span className="text-xs text-slate-500 dark:text-slate-400"><Tx s="Version {version}" v={{ version }} /></span>}
            {saveStatus && <SaveIndicator status={saveStatus} />}
          </div>
        </div>
        </div>

        {generation.active ? (
          <div role="status" aria-live="polite" className="flex items-center gap-2 text-sm">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand-500" aria-hidden="true" />
            <span className="font-medium"><Tx s="Writing sections {done} of {total}" v={{ done: generation.done, total: generation.total }} /></span>
            {generation.etaLabel && <span className="text-slate-500 dark:text-slate-400">· {generation.etaLabel}</span>}
            <Button size="sm" variant="ghost" onClick={generation.onStop} pending={generation.stopping}><Tx s="Stop" /></Button>
          </div>
        ) : (
          draftStatus && (
            <>
              <ReadinessButton percent={readinessPercent} todo={todo} expanded={checksOpen} onClick={onOpenChecks} />
              <IssueNavigator {...issues} />
            </>
          )
        )}

        <MoreActionsMenu items={menuItems} />

        {secondary && (
          <Button variant="secondary" onClick={secondary.onClick} className="whitespace-nowrap">
            {secondary.label}
          </Button>
        )}

        {primary.kind !== "none" && (
          <Button onClick={onPrimary} pending={primaryPending} disabled={primary.kind === "waiting"} className="whitespace-nowrap">
            {primary.label}
          </Button>
        )}
      </div>
    </div>
  );
}

const SAVE_LABEL: Record<string, { text: string; className: string }> = {
  idle: { text: "No changes", className: "text-slate-500 dark:text-slate-400" },
  dirty: { text: "Unsaved changes", className: "text-slate-500 dark:text-slate-400" },
  saving: { text: "Saving…", className: "text-slate-500 dark:text-slate-400" },
  saved: { text: "All changes saved", className: "text-success-700 dark:text-success-400" },
  failed: { text: "Couldn't save", className: "text-danger-700 dark:text-danger-400" },
  conflict: { text: "Edited elsewhere", className: "text-warning-700 dark:text-warning-500" },
};

function SaveIndicator({ status }: { status: string }) {
  const label = SAVE_LABEL[status] ?? SAVE_LABEL.idle!;
  return (
    <span role="status" aria-live="polite" className={`text-xs ${label.className}`}>
      · {label.text}
    </span>
  );
}

import type { PlainDate } from "../workplan/plain-date.js";
import { daysBetween } from "../workplan/plain-date.js";

/** One observation: what was reported for a site, indicator and period, and what the assessor found in the source documents. */
export interface DqaObservation {
  id: string; siteKey: string; indicatorId: string; periodId: string;
  reported: number | null;
  /** The figure the assessor recounted from the source (register, tally sheet, receipt). Null = not recounted. */
  recounted: number | null;
  hasSourceDocument: boolean | null;
  reportedOn: PlainDate | null; dueOn: PlainDate | null;
  /** A value outside what is possible for the indicator (negative count, over 100 %) was entered. */
  impossibleValue: boolean | null;
}
export type Outcome = "PASS" | "FAIL" | "NOT_ASSESSED";
export interface CheckResult { outcome: Outcome; reason: string }
export interface DqaSettings { /** Share of the reported figure the recount may differ by (0.1 = 10 %). */ tolerance: number }
export const DEFAULT_SETTINGS: DqaSettings = { tolerance: 0.1 };

/** The five dimensions, one row each. A check that lacks what it needs is NOT_ASSESSED: it never passes by default. */
export interface DqaCheckDef { key: string; label: string; run: (o: DqaObservation, s: DqaSettings) => CheckResult }
export const DQA_CHECKS = {
  ACCURACY: { key: "ACCURACY", label: "Accuracy", run: (o, s) => {
    if (o.reported === null || o.recounted === null) return { outcome: "NOT_ASSESSED", reason: "The figure was not recounted from the source." };
    if (o.reported === 0 && o.recounted === 0) return { outcome: "PASS", reason: "Both are zero." };
    const gap = Math.abs(o.reported - o.recounted) / Math.max(Math.abs(o.reported), Math.abs(o.recounted));
    return gap <= s.tolerance ? { outcome: "PASS", reason: `The recount is within ${Math.round(s.tolerance * 100)} % of the report.` } : { outcome: "FAIL", reason: `The recount (${o.recounted}) differs from the report (${o.reported}) by more than ${Math.round(s.tolerance * 100)} %.` };
  } },
  COMPLETENESS: { key: "COMPLETENESS", label: "Source document", run: (o) =>
    o.hasSourceDocument === null ? { outcome: "NOT_ASSESSED", reason: "Whether a source document exists was not checked." }
    : o.hasSourceDocument ? { outcome: "PASS", reason: "A source document supports the figure." } : { outcome: "FAIL", reason: "No source document could be shown for this figure." } },
  TIMELINESS: { key: "TIMELINESS", label: "Timeliness", run: (o) => {
    if (!o.reportedOn || !o.dueOn) return { outcome: "NOT_ASSESSED", reason: "The report day or the due day is not known." };
    const late = daysBetween(o.dueOn, o.reportedOn);
    return late <= 0 ? { outcome: "PASS", reason: "Reported on time." } : { outcome: "FAIL", reason: `Reported ${late} day${late === 1 ? "" : "s"} after the due day.` };
  } },
  VALIDITY: { key: "VALIDITY", label: "Possible value", run: (o) =>
    o.impossibleValue === null ? { outcome: "NOT_ASSESSED", reason: "Not checked." }
    : o.impossibleValue ? { outcome: "FAIL", reason: "The figure is not possible for this indicator." } : { outcome: "PASS", reason: "The figure is possible for this indicator." } },
} as const satisfies Record<string, DqaCheckDef>;
export type CheckKey = keyof typeof DQA_CHECKS;
export const CHECK_KEYS = Object.keys(DQA_CHECKS) as CheckKey[];

export function runDqaChecks(o: DqaObservation, s: DqaSettings = DEFAULT_SETTINGS): Record<CheckKey, CheckResult> {
  return Object.fromEntries(CHECK_KEYS.map((k) => [k, (DQA_CHECKS[k] as DqaCheckDef).run(o, s)])) as Record<CheckKey, CheckResult>;
}

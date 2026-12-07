import { proportionEstimate, meanEstimate, type Estimate, type StatResult } from "../statistics/index.js";
import { roundStatuses } from "./status.js";
import type { PlainDate } from "../workplan/plain-date.js";
import type { Cohort, TrackedPerson, Visit } from "./model.js";

export interface Retention { roundKey: string; /** People whose window for this round has closed and who did not exit before it: the fair denominator. */ eligible: number; seen: number; estimate: StatResult<Estimate>; stillOpen: number }

/** Of those whose time to be seen has passed, how many were seen. People whose window is still open are not counted against the round. */
export function retention(cohort: Cohort, people: ReadonlyArray<TrackedPerson>, visits: ReadonlyArray<Visit>, roundKey: string, today: PlainDate): Retention {
  let eligible = 0, seen = 0, stillOpen = 0;
  for (const p of people) {
    const s = roundStatuses(p, cohort, visits, today).find((r) => r.round.key === roundKey);
    if (!s || s.state === "EXITED") continue;
    if (s.state === "DONE") { eligible++; seen++; }
    else if (s.state === "OVERDUE" || s.state === "NOT_SEEN") eligible++;
    else stillOpen++;
  }
  return { roundKey, eligible, seen, estimate: proportionEstimate(seen, eligible), stillOpen };
}

export interface PairedChange { pairs: number; leftOut: number; estimate: StatResult<Estimate> }
/** The average change between two rounds for the people measured in both. People missing either measure are left out and counted, never treated as 0. */
export function pairedChange(people: ReadonlyArray<TrackedPerson>, visits: ReadonlyArray<Visit>, fromKey: string, toKey: string): PairedChange {
  const valueOf = (pid: string, key: string) => visits.find((v) => v.personId === pid && v.roundKey === key)?.value ?? null;
  const diffs: number[] = [];
  let leftOut = 0;
  for (const p of people) { const a = valueOf(p.id, fromKey), b = valueOf(p.id, toKey); if (a === null || b === null) leftOut++; else diffs.push(b - a); }
  return { pairs: diffs.length, leftOut, estimate: meanEstimate(diffs) };
}

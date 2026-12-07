import { addDays, daysBetween, type PlainDate } from "../workplan/plain-date.js";
import { slaFor } from "./sla-rules.js";
import type { FeedbackCase } from "./case-model.js";

export type ClockState = "MET" | "ON_TRACK" | "DUE_SOON" | "BREACHED";
export interface Clock {
  dueOn: PlainDate; state: ClockState; /** Negative when overdue. */ daysLeft: number;
  /** The step has been taken. A step taken after its day is done AND late (state BREACHED): that is history, not something still to do. */
  done: boolean;
}
export interface CaseClocks { acknowledge: Clock; resolve: Clock }

export const CASE_DUE_SOON_DAYS = 2;

function clock(dueOn: PlainDate, doneOn: PlainDate | null, today: PlainDate): Clock {
  if (doneOn) return { dueOn, state: doneOn <= dueOn ? "MET" : "BREACHED", daysLeft: daysBetween(doneOn, dueOn), done: true };
  const left = daysBetween(today, dueOn);
  return { dueOn, state: left < 0 ? "BREACHED" : left <= CASE_DUE_SOON_DAYS ? "DUE_SOON" : "ON_TRACK", daysLeft: left, done: false };
}

/** The two time limits of a case, worked out from its category and what has happened. Never stored, so a rule change applies at once. */
export function caseClocks(c: Pick<FeedbackCase, "category" | "receivedOn" | "acknowledgedOn" | "resolvedOn">, today: PlainDate): CaseClocks {
  const cat = slaFor(c.category);
  return {
    acknowledge: clock(addDays(c.receivedOn, cat.acknowledgeDays), c.acknowledgedOn, today),
    resolve: clock(addDays(c.receivedOn, cat.resolveDays), c.resolvedOn, today),
  };
}

/** The state of the clock that is still running (the most urgent one), or MET when both steps are taken. A step taken late is history: see `lateSteps`. */
export function worstClock(clocks: CaseClocks): ClockState {
  const rank: Record<ClockState, number> = { BREACHED: 3, DUE_SOON: 2, ON_TRACK: 1, MET: 0 };
  const running = [clocks.acknowledge, clocks.resolve].filter((c) => !c.done);
  if (running.length === 0) return "MET";
  return running.reduce((a, b) => (rank[b.state] > rank[a.state] ? b : a)).state;
}

/** Which steps were taken after their day. Shown as a note, never as something still to do. */
export function lateSteps(clocks: CaseClocks): { acknowledgedLate: boolean; answeredLate: boolean } {
  return { acknowledgedLate: clocks.acknowledge.done && clocks.acknowledge.state === "BREACHED", answeredLate: clocks.resolve.done && clocks.resolve.state === "BREACHED" };
}

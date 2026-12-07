import { addDays, type PlainDate } from "../workplan/plain-date.js";
import type { Cohort, Round, TrackedPerson, Visit } from "./model.js";

export type RoundState = "DONE" | "UPCOMING" | "DUE" | "OVERDUE" | "NOT_SEEN" | "EXITED";
export interface RoundStatus { round: Round; state: RoundState; opensOn: PlainDate; closesOn: PlainDate }

/** Where a person stands in each round. Someone who misses a round is "not seen" only after the stated days; the word "lost" is never used. */
export function roundStatuses(person: TrackedPerson, cohort: Cohort, visits: ReadonlyArray<Visit>, today: PlainDate): RoundStatus[] {
  const mine = new Set(visits.filter((v) => v.personId === person.id).map((v) => v.roundKey));
  return cohort.rounds.map((round) => {
    const opensOn = addDays(person.enrolledOn, round.fromDay), closesOn = addDays(person.enrolledOn, round.toDay);
    let state: RoundState;
    if (mine.has(round.key)) state = "DONE";
    else if (person.exitedOn && person.exitedOn <= closesOn) state = "EXITED";
    else if (today < opensOn) state = "UPCOMING";
    else if (today <= closesOn) state = "DUE";
    else state = today > addDays(closesOn, cohort.notSeenAfterDays) ? "NOT_SEEN" : "OVERDUE";
    return { round, state, opensOn, closesOn };
  });
}
export const nextVisit = (s: ReadonlyArray<RoundStatus>) => s.find((r) => r.state === "DUE" || r.state === "OVERDUE") ?? s.find((r) => r.state === "UPCOMING") ?? null;

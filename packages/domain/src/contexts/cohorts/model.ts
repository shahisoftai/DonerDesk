import type { PlainDate } from "../workplan/plain-date.js";
import type { CohortProtection } from "./protection.js";

/** A cohort: people followed over ordered rounds. A round has a window, in days from enrolment, in which the visit is expected. */
export interface Round { key: string; label: string; fromDay: number; toDay: number }
export interface Cohort { id: string; projectId: string; name: string; rounds: Round[]; /** Days past a round's window after which a person is "not seen" (never "dropped out"). */ notSeenAfterDays: number;
  /** How the people's information is protected. Absent on cohorts made before Phase 70 follow-up: nobody can be enrolled until it is set. */
  protection?: CohortProtection | null }
/** A person is known by a code, never a name here. */
export interface TrackedPerson { id: string; cohortId: string; code: string; enrolledOn: PlainDate; placeId: string | null; consent: boolean; exitedOn: PlainDate | null; exitReason: string | null }
export interface Visit { id: string; personId: string; roundKey: string; on: PlainDate; /** One recorded number, for before/after comparisons (null = not measured). */ value: number | null }

export function checkCohort(c: Pick<Cohort, "name" | "rounds" | "notSeenAfterDays">): { ok: true } | { ok: false; message: string } {
  if (!c.name.trim()) return { ok: false, message: "Give the cohort a name." };
  if (c.rounds.length < 2) return { ok: false, message: "A cohort needs at least two rounds." };
  const keys = new Set<string>();
  let prevTo = -1;
  for (const r of c.rounds) {
    if (!r.key.trim() || keys.has(r.key)) return { ok: false, message: "Each round needs its own key." };
    keys.add(r.key);
    if (!(Number.isInteger(r.fromDay) && Number.isInteger(r.toDay)) || r.fromDay < 0 || r.toDay < r.fromDay) return { ok: false, message: `The window of "${r.label}" is not valid.` };
    if (r.fromDay <= prevTo) return { ok: false, message: `"${r.label}" starts before the round before it ends.` };
    prevTo = r.toDay;
  }
  if (!(Number.isInteger(c.notSeenAfterDays) && c.notSeenAfterDays >= 0)) return { ok: false, message: "Days before someone counts as not seen must be zero or more." };
  return { ok: true };
}

export function checkEnrolment(i: { code: string; enrolledOn: string; consent: boolean }, today: PlainDate, existingCodes: ReadonlyArray<string>): { ok: true } | { ok: false; message: string } {
  const code = i.code.trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{1,30}$/.test(code)) return { ok: false, message: "Use a short code of letters, numbers and dashes, not a name." };
  if (existingCodes.some((c) => c.toLowerCase() === code.toLowerCase())) return { ok: false, message: "That code is already used in this cohort." };
  if (!i.consent) return { ok: false, message: "Confirm the person agreed to be followed before enrolling them." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.enrolledOn) || i.enrolledOn > today) return { ok: false, message: "Give a real enrolment day that is not in the future." };
  return { ok: true };
}

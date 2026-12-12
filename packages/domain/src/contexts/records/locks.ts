/**
 * Close a period, or close by a rule (Phase 72.4). A closed entry cannot be added, changed or retired by anyone but a manager, who can
 * reopen with a reason. Pure; the write path asks `lockedBy` on every write.
 */
export type LockKind = "DATE_RANGE" | "UNTIL_DATE" | "ANSWER_IS";

export interface EntryLock {
  id: string;
  kind: LockKind;
  active: boolean;
  /** The date question the lock reads (DATE_RANGE, UNTIL_DATE). */
  dateField?: string | undefined;
  /** DATE_RANGE: from and to (inclusive), as YYYY-MM-DD. UNTIL_DATE: `to` only (everything up to and including it). */
  from?: string | undefined;
  to?: string | undefined;
  /** ANSWER_IS: the question and the answer that closes an entry ("Status is Closed"). */
  field?: string | undefined;
  equals?: string | undefined;
  reason: string;
}

/** One row per kind: whether an entry's answers fall under the lock, and how it reads. */
export const LOCK_KINDS: Readonly<Record<LockKind, { holds(lock: EntryLock, values: Readonly<Record<string, unknown>>): boolean; sentence(lock: EntryLock, labels: Readonly<Record<string, string>>): string }>> = {
  DATE_RANGE: {
    holds: (l, v) => { const d = String(v[l.dateField ?? ""] ?? ""); return d !== "" && (!l.from || d >= l.from) && (!l.to || d <= l.to); },
    sentence: (l, lab) => `Entries whose ${lab[l.dateField ?? ""] ?? "date"} is from ${l.from ?? "the start"} to ${l.to ?? "the end"}`,
  },
  UNTIL_DATE: {
    holds: (l, v) => { const d = String(v[l.dateField ?? ""] ?? ""); return d !== "" && !!l.to && d <= l.to; },
    sentence: (l, lab) => `Entries whose ${lab[l.dateField ?? ""] ?? "date"} is on or before ${l.to ?? "the date"}`,
  },
  ANSWER_IS: {
    holds: (l, v) => String(v[l.field ?? ""] ?? "") === (l.equals ?? "\u0000"),
    sentence: (l, lab) => `Entries where ${lab[l.field ?? ""] ?? "the answer"} is ${l.equals ?? ""}`,
  },
};

/** The first active lock an entry's answers fall under, or null. */
export function lockedBy(locks: ReadonlyArray<EntryLock>, values: Readonly<Record<string, unknown>>): EntryLock | null {
  return locks.find((l) => l.active && LOCK_KINDS[l.kind].holds(l, values)) ?? null;
}

export function lockProblems(lock: Omit<EntryLock, "id" | "active">, fieldKeys: ReadonlySet<string>): string[] {
  const out: string[] = [];
  if (lock.reason.trim().length < 5) out.push("Say why it is closed, in a few words.");
  if (lock.kind === "ANSWER_IS") { if (!lock.field || !fieldKeys.has(lock.field)) out.push("Choose the question that closes an entry."); if (!lock.equals) out.push("Say which answer closes an entry."); }
  else {
    if (!lock.dateField || !fieldKeys.has(lock.dateField)) out.push("Choose the date question the period is read from.");
    if (lock.kind === "DATE_RANGE" && !lock.from && !lock.to) out.push("Give a start day, an end day, or both.");
    if (lock.kind === "UNTIL_DATE" && !lock.to) out.push("Give the last day that is closed.");
    if (lock.from && lock.to && lock.from > lock.to) out.push("The start day is after the end day.");
  }
  return out;
}

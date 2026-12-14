import { blank } from "./answer-values.js";

/**
 * Merging duplicate form records (Phase 74.3b). Two or more records about the same thing are folded into one primary record. Pure: the
 * scan is `findDuplicates` (shared with lists); this plans the merged answers. Where records disagree the person chooses which record's
 * answer to keep; with no choice the primary's answer stays, and every disagreement is listed so nothing is decided silently. A record
 * that is merged away is set aside with a note that names the primary (never deleted), so counts read the primary once.
 */
export const MERGED_NOTE_PREFIX = "Merged into record ";

export const mergedNote = (primaryId: string): string => `${MERGED_NOTE_PREFIX}${primaryId}`;

/** The primary a set-aside record was merged into, or null for any other reviewer note. */
export function mergedIntoOf(note: string | undefined | null): string | null {
  return note && note.startsWith(MERGED_NOTE_PREFIX) ? note.slice(MERGED_NOTE_PREFIX.length).trim() || null : null;
}

export interface FormMergeSource { id: string; answers: Readonly<Record<string, unknown>> }
export interface FormMergePlan {
  /** The primary's answers after the merge. */
  values: Record<string, unknown>;
  /** Questions the primary had no answer to, filled from another record. */
  filled: string[];
  /** Questions where records disagree and the person has not chosen: the primary's answer stays. */
  unresolved: string[];
  /** Questions where the person's choice replaced the primary's answer. */
  replaced: string[];
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** `choices` maps a question to the id of the record whose answer to keep (the primary's own id is a valid choice). */
export function planFormMerge(primary: FormMergeSource, others: ReadonlyArray<FormMergeSource>, choices: Readonly<Record<string, string>> = {}): FormMergePlan {
  const all = [primary, ...others];
  const values: Record<string, unknown> = { ...primary.answers };
  const filled: string[] = [];
  const unresolved: string[] = [];
  const replaced: string[] = [];
  const keys = [...new Set(all.flatMap((r) => Object.keys(r.answers)))];
  for (const k of keys) {
    const chosen = choices[k] !== undefined ? all.find((r) => r.id === choices[k]) : undefined;
    if (chosen) {
      const v = chosen.answers[k];
      if (!blank(v) && !same(v, primary.answers[k])) { values[k] = v; replaced.push(k); }
      continue;
    }
    const held = all.filter((r) => !blank(r.answers[k]));
    if (blank(primary.answers[k])) {
      if (held[0]) { values[k] = held[0].answers[k]; filled.push(k); if (held.some((r) => !same(r.answers[k], held[0]!.answers[k]))) unresolved.push(k); }
    } else if (held.some((r) => !same(r.answers[k], primary.answers[k]))) unresolved.push(k);
  }
  return { values, filled, unresolved, replaced };
}

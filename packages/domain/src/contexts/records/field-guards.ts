import type { FormField } from "../collection/form-model.js";
import type { RecordList } from "./list-schema.js";

const blank = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** A new entry starts with each question's default answer; an answer already given is never replaced. */
export function withDefaults(list: Pick<RecordList, "definition">, answers: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...answers };
  for (const f of list.definition.fields) if (f.defaultValue !== undefined && blank(out[f.key])) out[f.key] = f.defaultValue;
  return out;
}

export interface GuardResult { problems: string[]; /** Answers to put back (a reviewer-only answer an ordinary person tried to give). */ restore: Record<string, unknown> }

/**
 * "Set once" and "Filled by the reviewer" (Phase 72.2). A set-once answer cannot change after it was saved; a reviewer-only answer can be
 * given or changed only by someone who may review. Pure; the write path calls it on every path.
 */
export function guardFields(list: Pick<RecordList, "definition">, before: Readonly<Record<string, unknown>> | null, answers: Readonly<Record<string, unknown>>, mayReview: boolean): GuardResult {
  const problems: string[] = [];
  const restore: Record<string, unknown> = {};
  for (const f of list.definition.fields as ReadonlyArray<FormField>) {
    const was = before?.[f.key];
    if (f.setOnce && before && !blank(was) && !same(was, answers[f.key])) problems.push(`${f.label} is set once and cannot be changed.`);
    if (f.reviewerOnly && !mayReview && !same(was, answers[f.key])) {
      problems.push(`${f.label} is filled by the reviewer.`);
      restore[f.key] = was;
    }
  }
  return { problems, restore };
}

import type { FormDefinition } from "../collection/form-model.js";
import { validateSubmission } from "../collection/form-rules.js";

export interface ImpactReason { fieldKey: string; code: string; count: number; sentence: string }
export interface ChangeImpact {
  total: number;
  /** Entries that were fine before this change and would need something now. */
  affected: number;
  reasons: ImpactReason[];
  /** What the person may do about it, in words. */
  choices: string[];
}

/**
 * What a design change would mean for the entries already saved (Phase 72.2). A form change never silently invalidates old entries:
 * the screen shows this before saving, so the person decides knowing the count.
 */
export function impactOf(before: FormDefinition, after: FormDefinition, entries: ReadonlyArray<Readonly<Record<string, unknown>>>): ChangeImpact {
  const reasons = new Map<string, ImpactReason>();
  const labels = new Map(after.fields.map((f) => [f.key, f.label]));
  let affected = 0;
  for (const values of entries) {
    if (validateSubmission(before, values).problems.length) continue;
    const problems = validateSubmission(after, values).problems;
    if (!problems.length) continue;
    affected += 1;
    for (const p of problems) {
      const key = `${p.field}|${p.code ?? "OTHER"}`;
      const found = reasons.get(key);
      if (found) found.count += 1;
      else reasons.set(key, { fieldKey: p.field, code: p.code ?? "OTHER", count: 1, sentence: sentenceFor(p.code, labels.get(p.field.split(/[.[]/)[0]!) ?? p.field) });
    }
  }
  return {
    total: entries.length, affected, reasons: [...reasons.values()].sort((a, b) => b.count - a.count),
    choices: affected === 0 ? [] : ["Ask for the missing answers the next time each entry is opened", "Leave the entries as they are", "Fill in the missing answers now, one by one"],
  };
}

function sentenceFor(code: string | undefined, label: string): string {
  switch (code) {
    case "REQUIRED": return `${label} would need an answer.`;
    case "OPTION": return `${label} holds a choice that is no longer offered.`;
    case "FORMAT": return `${label} does not match the new format.`;
    case "MIN": case "MAX": return `${label} is outside the new range.`;
    default: return `${label} would no longer be accepted as it is.`;
  }
}

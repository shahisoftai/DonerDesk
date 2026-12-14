import { referencedFields } from "./conditions.js";
import type { FieldGate } from "./field-gate.js";
import type { ScoreRules } from "./scoring.js";

/** The top-level questions a score is built from: every item's answers and every section's "counts only when" condition. */
export function scoredQuestionKeys(rules: ScoreRules): Set<string> {
  const keys = new Set<string>();
  for (const s of rules.sections) {
    if (s.relevantWhen) for (const k of referencedFields(s.relevantWhen)) keys.add(k);
    for (const item of s.items) keys.add(item.path.split(/[.[]/)[0]!);
  }
  return keys;
}

/**
 * A score built partly from questions a person may not view cannot be shown to them: leaving those items out would lower it and show a
 * misleading figure, and showing it would hint at the hidden answers. So it is not shown at all (Phase 74.1).
 */
export function scoreNeedsHiddenQuestion(rules: ScoreRules, gate: FieldGate): boolean {
  if (gate.hidden.size === 0) return false;
  for (const k of scoredQuestionKeys(rules)) if (gate.hidden.has(k)) return true;
  return false;
}

import { resolvePath } from "./answer-values.js";
import { asTruth, evaluateAnswerFormula, parseAnswerFormula, type ParsedAnswerFormula } from "./formula/index.js";
import type { Answers } from "./form-model.js";

/**
 * Formulas used as rules (Phase 74.6): when a question is shown, when it is required, and whether its answer is acceptable. A formula is
 * read once and kept (the same text is asked for every record). What the formula cannot say because an input is missing is `null`:
 * a question is then asked, not required, and the answer not refused, so a blank never blocks a form and never invents a failure.
 */
const parsed = new Map<string, ParsedAnswerFormula>();
function read(text: string): ParsedAnswerFormula {
  let p = parsed.get(text);
  if (!p) { p = parseAnswerFormula(text); if (parsed.size > 2000) parsed.clear(); parsed.set(text, p); }
  return p;
}

/** TRUE, FALSE, or null when the formula cannot be worked out from these answers. */
export function formulaHolds(text: string, answers: Answers): boolean | null {
  const p = read(text);
  if (!p.ok) return null;
  return asTruth(evaluateAnswerFormula(p.ast, { read: (path) => resolvePath(answers, path).map((n) => n.value) }));
}

/** Problems with a formula written as a rule: it must read, and name only earlier questions. */
export function formulaRuleProblems(text: string, label: string, earlier: ReadonlySet<string>, self: string, allowSelf = false): string[] {
  const p = read(text);
  if (!p.ok) return [`${label}: ${p.reason}`];
  const bad = p.refs.find((r) => (r === self ? !allowSelf : !earlier.has(r)));
  return bad ? [`${label}: "${bad}" must be an earlier question of the form.`] : [];
}

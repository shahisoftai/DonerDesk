import type { Condition, ConditionLeaf, ConditionOp } from "../collection/form-model.js";
import { conditionHolds } from "../collection/conditions.js";

/**
 * Rules written as sentences (Phase 72.2): "Show Reason not visited when Visited? is No". The sentence is the only way a rule is shown
 * to people; the condition the form engine runs is the same thing. Round trips: sentence -> rule -> sentence gives the same words.
 */
export type RuleKind = "SHOW" | "REQUIRE";

/** One row per operator: how it reads, and whether it needs a value. A new operator is a row. */
export const ENTRY_RULE_OPERATORS: Readonly<Partial<Record<ConditionOp, { words: string; needsValue: boolean }>>> = {
  EQ: { words: "is", needsValue: true }, NEQ: { words: "is not", needsValue: true },
  GT: { words: "is above", needsValue: true }, GTE: { words: "is at least", needsValue: true },
  LT: { words: "is below", needsValue: true }, LTE: { words: "is at most", needsValue: true },
  FILLED: { words: "is answered", needsValue: false }, EMPTY: { words: "is not answered", needsValue: false },
  CONTAINS: { words: "includes", needsValue: true },
};

export const RULE_VERBS: Readonly<Record<RuleKind, string>> = { SHOW: "Show", REQUIRE: "Require" };

export interface RuleDraft { kind: RuleKind; target: string; when: ConditionLeaf }

const word = (v: ConditionLeaf["value"]): string => (Array.isArray(v) ? v.join(" or ") : v === undefined ? "" : v === true || v === "yes" ? "Yes" : v === false || v === "no" ? "No" : String(v));

/** The sentence for a rule; `labels` maps a question key to its wording. */
export function ruleToSentence(rule: RuleDraft, labels: Readonly<Record<string, string>>): string {
  const op = ENTRY_RULE_OPERATORS[rule.when.op];
  const tail = op?.needsValue ? ` ${word(rule.when.value)}` : "";
  return `${RULE_VERBS[rule.kind]} "${labels[rule.target] ?? rule.target}" when "${labels[rule.when.field] ?? rule.when.field}" ${op?.words ?? rule.when.op}${tail}`.trim();
}

const OPERATORS_BY_LENGTH = Object.entries(ENTRY_RULE_OPERATORS).sort((a, b) => b[1]!.words.length - a[1]!.words.length) as Array<[ConditionOp, { words: string; needsValue: boolean }]>;

/** Reads a sentence back; null when it is not one of ours. Questions are found by their wording. */
export function sentenceToRule(sentence: string, labels: Readonly<Record<string, string>>): RuleDraft | null {
  const m = /^(Show|Require) "(.+?)" when "(.+?)" (.+)$/.exec(sentence.trim());
  if (!m) return null;
  const kind = (Object.entries(RULE_VERBS).find(([, v]) => v === m[1]) ?? [])[0] as RuleKind | undefined;
  const keyOf = (text: string) => Object.entries(labels).find(([, l]) => l === text)?.[0];
  const target = keyOf(m[2]!);
  const field = keyOf(m[3]!);
  if (!kind || !target || !field) return null;
  const rest = m[4]!;
  for (const [op, def] of OPERATORS_BY_LENGTH) {
    if (rest === def.words && !def.needsValue) return { kind, target, when: { field, op } };
    if (def.needsValue && rest.startsWith(`${def.words} `)) {
      const raw = rest.slice(def.words.length + 1).trim();
      const value = raw === "Yes" ? "yes" : raw === "No" ? "no" : raw !== "" && Number.isFinite(Number(raw)) && ["GT", "GTE", "LT", "LTE"].includes(op) ? Number(raw) : raw;
      return { kind, target, when: { field, op, value } };
    }
  }
  return null;
}

/** "Test it": does the rule's condition hold for these sample answers? */
export function testRule(rule: RuleDraft, answers: Readonly<Record<string, unknown>>): { holds: boolean; says: string } {
  const holds = conditionHolds(rule.when as Condition, answers);
  const verb = rule.kind === "SHOW" ? (holds ? "shown" : "hidden") : holds ? "required" : "not required";
  return { holds, says: `With these answers the question is ${verb}.` };
}

import { repeatKeysOf, repeatSentence, noRepeatsProblems, type RepeatKey } from "../records/no-repeats.js";
import { accessRuleProblems } from "../records/access-rules.js";
import { isNotApplicable } from "./answer-values.js";
import type { FormDefinition, FormProblem } from "./form-model.js";

/** The keys a record claims, one per rule. A "not applicable" answer is not an answer: a rule that names one claims nothing. */
export function formRepeatKeys(form: Pick<FormDefinition, "noRepeats">, values: Readonly<Record<string, unknown>>): RepeatKey[] {
  const rules = form.noRepeats ?? [];
  if (rules.length === 0) return [];
  const plain: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) plain[k] = isNotApplicable(v) ? undefined : v;
  return repeatKeysOf(rules, plain);
}

/** The sentence for the rule that was hit, in the form's own words ("Another visit already has the same Facility in the same month"). */
export function formRepeatSentence(form: FormDefinition, ruleId: string): string {
  const rule = (form.noRepeats ?? []).find((r) => r.id === ruleId);
  if (!rule) return "Another record already has the same answers.";
  return repeatSentence(rule, Object.fromEntries(form.fields.map((f) => [f.key, f.label])), "record");
}

/** Problems with a form's "no repeats" and "who sees what" settings, as plain sentences. */
export function formSettingProblems(form: FormDefinition): FormProblem[] {
  const out: FormProblem[] = [];
  const ids = new Set<string>();
  for (const rule of form.noRepeats ?? []) {
    if (ids.has(rule.id)) out.push({ field: "", message: "Two \"no repeats\" rules share an id." });
    ids.add(rule.id);
    for (const message of noRepeatsProblems(rule, form.fields)) out.push({ field: "", message });
  }
  if ((form.noRepeats?.length ?? 0) > 5) out.push({ field: "", message: "A form can have at most 5 \"no repeats\" rules." });
  const keys = new Set(form.fields.map((f) => f.key));
  for (const rule of form.access ?? []) for (const message of accessRuleProblems(rule, keys)) out.push({ field: "", message });
  for (const f of form.fields) {
    if (f.type !== "LOOKED_UP" || !f.lookup) continue;
    const from = form.fields.find((x) => x.key === f.lookup!.from);
    if (!from || from.type !== "REFERENCE") out.push({ field: f.key, message: `"${f.label}" can only copy from a "choose from a list" question that takes one entry.` });
  }
  return out;
}

export interface RepeatGroup { ruleId: string; sentence: string; recordIds: string[] }

/**
 * Records that already share the answers a rule forbids repeating (Phase 73.1 "Check existing records"). It only lists them: nothing is
 * deleted, rejected or changed, and a rejected record is not counted (it gave up its keys).
 */
export function findFormRepeats(form: FormDefinition, records: ReadonlyArray<{ id: string; status: string; answers: Readonly<Record<string, unknown>> }>): RepeatGroup[] {
  const groups = new Map<string, string[]>();
  for (const r of records) {
    if (r.status === "REJECTED") continue;
    for (const k of formRepeatKeys(form, r.answers)) {
      const id = `${k.ruleId}\u0000${k.key}`;
      groups.set(id, [...(groups.get(id) ?? []), r.id]);
    }
  }
  return [...groups].filter(([, ids]) => ids.length > 1).map(([id, ids]) => ({ ruleId: id.split("\u0000")[0]!, sentence: formRepeatSentence(form, id.split("\u0000")[0]!), recordIds: ids }));
}

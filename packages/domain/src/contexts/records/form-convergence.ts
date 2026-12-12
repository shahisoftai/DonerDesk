import type { FormField, FormFieldType } from "../collection/form-model.js";
import type { NoRepeatsRule } from "./no-repeats.js";

/**
 * Moving a collection form's records onto a list (Phase 72.10, second module). The list takes the form's own questions (they are the same
 * engine); each ACCEPTED record becomes an entry whose id IS the record's id, so running it twice stores nothing twice and every entry traces
 * back. Only a plan: nothing is written until a person applies it after reading what is left out.
 *
 * Left out, and said so: photo, signature and place questions (they hold file or place ids that mean something only inside the form), the
 * facility the record was about, the score, and the rules across answers. Waiting and refused records are not brought in.
 */
export interface FormToConvert {
  name: string;
  definition: { fields: ReadonlyArray<FormField> };
  /** Whether the form is about a facility or place (that link is not carried over). */
  subject?: string | undefined;
  hasScore?: boolean | undefined;
}
export interface RecordToConvert { id: string; status: "PENDING" | "ACCEPTED" | "REJECTED"; answers: Record<string, unknown> }

export interface FormListPlan {
  design: { name: string; noun: string; fields: FormField[]; noRepeats: NoRepeatsRule[]; displayFields: string[] };
  entries: Array<{ entryId: string; values: Record<string, unknown> }>;
  leftOutQuestions: Array<{ key: string; label: string; why: string }>;
  notCarried: string[];
  notAccepted: number;
}

const LEFT_OUT: Partial<Record<FormFieldType, string>> = {
  FILE: "It holds photos or files that belong to the form.",
  SIGNATURE: "It holds a signature that belongs to the form.",
  PLACE: "It names a place by its own wording; lists choose places differently.",
};

export function planFormConvergence(form: FormToConvert, records: ReadonlyArray<RecordToConvert>): FormListPlan {
  const leftOutQuestions: FormListPlan["leftOutQuestions"] = [];
  const dropped = new Set<string>();
  const keep = (fields: ReadonlyArray<FormField>, top: boolean): FormField[] => {
    const out: FormField[] = [];
    for (const f of fields) {
      const why = LEFT_OUT[f.type];
      if (why) { if (top) leftOutQuestions.push({ key: f.key, label: f.label, why }); dropped.add(f.key); continue; }
      const { relevantWhen, requiredWhen, ...rest } = f;
      const clean: FormField = { ...rest, ...(f.fields ? { fields: keep(f.fields, false) } : {}) };
      // A condition that looks at a question that is not brought over would never hold, so it is dropped rather than left to hide the question.
      const refs = (c: unknown): boolean => JSON.stringify(c ?? {}).includes('"field"') && [...dropped].some((k) => JSON.stringify(c).includes(`"${k}"`));
      if (relevantWhen && !refs(relevantWhen)) (clean as { relevantWhen?: unknown }).relevantWhen = relevantWhen;
      if (requiredWhen && !refs(requiredWhen)) (clean as { requiredWhen?: unknown }).requiredWhen = requiredWhen;
      out.push(clean);
    }
    return out;
  };
  const fields = keep(form.definition.fields, true);
  const asked = fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE" && f.type !== "CALCULATED");
  const first = asked.find((f) => f.type === "TEXT") ?? asked[0];
  const design = { name: form.name, noun: "record", fields, noRepeats: [] as NoRepeatsRule[], displayFields: first ? [first.key] : [] };
  const kept = new Set(fields.map((f) => f.key));
  const entries: FormListPlan["entries"] = [];
  let notAccepted = 0;
  for (const r of records) {
    if (r.status !== "ACCEPTED") { notAccepted += 1; continue; }
    const values: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r.answers)) if (kept.has(k)) values[k] = v;
    entries.push({ entryId: r.id, values });
  }
  const notCarried = [
    ...(form.subject && form.subject !== "NONE" ? ["The facility or place each record was about."] : []),
    ...(form.hasScore ? ["The score and band worked out for each record."] : []),
  ];
  return { design, entries, leftOutQuestions, notCarried, notAccepted };
}

import { isNotApplicable } from "../answer-values.js";
import type { FormDefinition, FormField } from "../form-model.js";
import { visibleFields } from "../form-rules.js";

/** Small readers over a stored answer set, shared by the status report's parts. A missing answer is `undefined`, never 0. */
export type Answers = Readonly<Record<string, unknown>>;
export type Row = Record<string, unknown>;

export function num(v: unknown): number | undefined {
  if (v === undefined || v === null || v === "" || isNotApplicable(v)) return undefined;
  const n = typeof v === "number" ? v : Number(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : undefined;
}

export function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : v === undefined || v === null || isNotApplicable(v) ? "" : String(v).trim();
}

export function rowsOf(answers: Answers, key: string): Row[] {
  const v = answers[key];
  return Array.isArray(v) ? (v as Row[]).filter((r) => r && typeof r === "object") : [];
}

export function optionLabel(field: Pick<FormField, "options"> | undefined, value: unknown): string {
  const v = text(value);
  return field?.options?.find((o) => o.value === v)?.label ?? v;
}

export function fieldsByKey(form: FormDefinition, answers: Answers): Map<string, FormField> {
  return new Map(visibleFields(form, answers).map((f) => [f.key, f]));
}

/** "Module F: Human Resources And Workforce Deployment" -> "Human Resources And Workforce Deployment". */
export function moduleName(label: string): string {
  return label.replace(/^Module\s+[A-Z]+:\s*/i, "").trim();
}

/** The short name of a checklist item: "F-01 Approved staffing establishment: Repeatable cadre..." -> "F-01 Approved staffing establishment". */
export function itemName(label: string): string {
  const i = label.indexOf(": ");
  return (i > 0 ? label.slice(0, i) : label).trim();
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

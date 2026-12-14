import { blank } from "./answer-values.js";
import { FIELD_TYPE_DEFS } from "./field-types/index.js";
import type { FormDefinition, FormField } from "./form-model.js";

/** The most photos or files one question takes. */
export const MAX_FILES_PER_QUESTION = 10;

/** The file ids an answer holds: one id (the usual answer, and every answer given before several were allowed) or a list of them. */
export function fileIdsOf(v: unknown): string[] {
  if (typeof v === "string") return v.trim() === "" ? [] : [v.trim()];
  if (Array.isArray(v)) return v.filter((x): x is string => typeof x === "string" && x.trim() !== "").map((x) => x.trim());
  return [];
}

/** The stored shape: nothing, one id as plain text (so everything that read a single file still does), or a list for two or more. */
export const fileAnswerOf = (ids: ReadonlyArray<string>): string | string[] | undefined => (ids.length === 0 ? undefined : ids.length === 1 ? ids[0]! : [...ids]);

/** The key a file is listed under: the question's own key for the first file, then `key#2`, `key#3`… */
export const fileKeyOf = (key: string, index: number): string => (index === 0 ? key : `${key}#${index + 1}`);

/**
 * Every uploaded file a set of answers names, with the question it answers: a photo or document question, a drawn signature, a file column
 * of a table, and the same inside a repeat's rows. Used to check that each file was uploaded to this very form. Pure.
 */
export function collectFileIds(form: Pick<FormDefinition, "fields">, values: Readonly<Record<string, unknown>>): Array<{ key: string; label: string; id: string }> {
  const out: Array<{ key: string; label: string; id: string }> = [];
  const walk = (fields: ReadonlyArray<FormField>, answers: Readonly<Record<string, unknown>>, prefix: string): void => {
    for (const f of fields) {
      const v = answers[f.key];
      if (blank(v)) continue;
      const kind = FIELD_TYPE_DEFS[f.type].files;
      if (kind === "MANY") fileIdsOf(v).forEach((id, i) => out.push({ key: fileKeyOf(prefix + f.key, i), label: f.label, id }));
      else if (kind === "ONE" && typeof v === "string") out.push({ key: prefix + f.key, label: f.label, id: v });
      else if (f.type === "GRID" && typeof v === "object" && !Array.isArray(v)) {
        for (const row of f.rows ?? []) for (const c of f.columns ?? []) {
          const cell = (v as Record<string, Record<string, unknown>>)[row.key]?.[c.key];
          if (c.type === "FILE" && typeof cell === "string") out.push({ key: `${prefix}${f.key}.${row.key}.${c.key}`, label: `${f.label}: ${row.label} — ${c.label}`, id: cell });
        }
      } else if (f.type === "REPEAT" && Array.isArray(v)) v.forEach((item, i) => { if (typeof item === "object" && item !== null) walk(f.fields ?? [], item as Record<string, unknown>, `${prefix}${f.key}[${i}].`); });
    }
  };
  walk(form.fields, values, "");
  return out;
}

/** True when a form can take an uploaded file at all (a photo, document, signature or a file column), so the upload route can refuse early. */
export function formTakesFiles(form: Pick<FormDefinition, "fields">): boolean {
  const has = (fields: ReadonlyArray<FormField>): boolean => fields.some((f) => FIELD_TYPE_DEFS[f.type].files !== undefined || (f.type === "GRID" && (f.columns ?? []).some((c) => c.type === "FILE")) || (f.type === "REPEAT" && has(f.fields ?? [])));
  return has(form.fields);
}

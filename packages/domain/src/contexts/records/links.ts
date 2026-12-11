import type { FormField } from "../collection/form-model.js";

/** One chosen entry: the question it was chosen in (a path inside a repeat), the list it belongs to, and its id. */
export interface EntryLink { path: string; list: string; entryId: string }

const LINKING = new Set<FormField["type"]>(["REFERENCE", "MULTI_REFERENCE"]);

/** Every entry an entry's answers point at, including inside repeating groups. Pure: the write path checks they exist. */
export function linksOf(fields: ReadonlyArray<FormField>, values: Readonly<Record<string, unknown>>, prefix = ""): EntryLink[] {
  const out: EntryLink[] = [];
  for (const f of fields) {
    const v = values[f.key];
    if (v === undefined || v === null) continue;
    if (LINKING.has(f.type) && f.list) {
      for (const id of Array.isArray(v) ? v : [v]) out.push({ path: prefix + f.key, list: f.list, entryId: String(id) });
    } else if (f.type === "REPEAT" && Array.isArray(v)) {
      v.forEach((row, i) => { if (row && typeof row === "object") out.push(...linksOf(f.fields ?? [], row as Record<string, unknown>, `${prefix}${f.key}[${i}].`)); });
    }
  }
  return out;
}

/** The lists a list's questions point at (for "what points here" and for the order a list can be removed in). */
export const listsPointedAt = (fields: ReadonlyArray<FormField>): string[] =>
  [...new Set(fields.flatMap((f) => (LINKING.has(f.type) && f.list ? [f.list] : f.type === "REPEAT" ? listsPointedAt(f.fields ?? []) : [])))];

/** Choices narrowed by an earlier answer: a district chosen narrows the facilities to that district. Nothing chosen yet = all. */
export function narrowChoices<E extends { id: string; values: Readonly<Record<string, unknown>> }>(
  field: Pick<FormField, "narrowBy">, answers: Readonly<Record<string, unknown>>, entries: ReadonlyArray<E>,
): E[] {
  if (!field.narrowBy) return [...entries];
  const chosen = answers[field.narrowBy.by];
  if (chosen === undefined || chosen === null || chosen === "") return [...entries];
  return entries.filter((e) => e.values[field.narrowBy!.field] === chosen);
}

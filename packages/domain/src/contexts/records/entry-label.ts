import type { RecordList } from "./list-schema.js";

const plain = (v: unknown): string => (Array.isArray(v) ? v.map(plain).join(", ") : v === undefined || v === null ? "" : String(v).trim());

/**
 * What names an entry in a picker, a linked count or a heading: the list's display questions joined with " · ", else its first text
 * question, else "Entry <short id>". Never the raw id alone, which would mean nothing to a person.
 */
export function entryLabel(list: Pick<RecordList, "displayFields" | "definition">, entry: { id: string; values: Readonly<Record<string, unknown>> }): string {
  const keys = list.displayFields?.length ? list.displayFields : list.definition.fields.filter((f) => f.type === "TEXT").slice(0, 1).map((f) => f.key);
  const text = keys.map((k) => plain(entry.values[k])).filter((s) => s !== "").join(" · ");
  return text !== "" ? text : `Entry ${entry.id.slice(-6)}`;
}

/** The words that name an entry, folded for matching: case, accents and spacing never matter. */
export const entryLabelFold = (s: string): string => s.normalize("NFKD").replace(/\p{Diacritic}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

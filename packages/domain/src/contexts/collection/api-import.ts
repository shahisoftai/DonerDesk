import type { FormDefinition, FormField } from "./form-model.js";

/**
 * Bringing in records from another system's web address (Phase 74.10). The other system answers with JSON; this turns what it says into
 * the form's own record sheet (one column per question, headed by its label) and nothing else: the sheet is then checked and stored by
 * the ordinary record-sheet import, so every rule of the form, "no repeats" and closed periods apply and one bad row stops the whole
 * import. Pure: it never fetches anything. A nested value becomes a dotted column ("funder.name"); a list becomes its items joined by ";".
 */
export const MAX_API_ROWS = 2000;
export const MAX_API_COLUMNS = 80;

/** The questions a sheet can carry (the same set the record sheet reads). */
const SHEET_TYPES: ReadonlySet<string> = new Set(["NUMBER", "TEXT", "DATE", "SELECT", "MULTI_SELECT", "YES_NO", "PLACE", "GPS", "WEEK", "FORTNIGHT", "MONTH"]);
export const sheetQuestions = (def: Pick<FormDefinition, "fields">): FormField[] => def.fields.filter((f) => SHEET_TYPES.has(f.type));

const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The array of items in an answer: the answer itself, or the array at a path such as `data.items`; else a plain sentence about what was found. */
export function findItems(json: unknown, path?: string): { items: Array<Record<string, unknown>> } | { problem: string } {
  let node: unknown = json;
  if (path?.trim()) for (const part of path.trim().split(".")) { node = isObject(node) ? node[part] : undefined; }
  if (!Array.isArray(node)) return { problem: path?.trim() ? `Nothing at "${path.trim()}" is a list of items.` : "The other system did not answer with a list of items. If the list is inside the answer, say where (for example data.items)." };
  if (node.length === 0) return { problem: "The list of items is empty." };
  if (node.length > MAX_API_ROWS) return { problem: `The list has ${node.length} items; at most ${MAX_API_ROWS} can be brought in at once.` };
  if (!node.every(isObject)) return { problem: "Every item in the list must be a record with named values." };
  return { items: node as Array<Record<string, unknown>> };
}

/** One item as flat text columns. Nested records become dotted names; a list becomes its values joined by ";". Nothing is invented for a missing value. */
export function flattenItem(item: Record<string, unknown>, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(item)) {
    const name = prefix ? `${prefix}.${k}` : k;
    if (v === null || v === undefined) continue;
    if (isObject(v)) Object.assign(out, flattenItem(v, name));
    else if (Array.isArray(v)) out[name] = v.map((x) => (isObject(x) ? JSON.stringify(x) : String(x))).join(";");
    else out[name] = typeof v === "boolean" ? (v ? "yes" : "no") : String(v);
  }
  return out;
}

export interface ApiColumnMatch {
  /** Question key -> the name of the column that fills it. */
  map: Record<string, string>;
  /** Columns of the other system that fill nothing. */
  unused: string[];
  /** Required questions nothing fills. */
  missingRequired: string[];
}

/** Match columns to questions by the question's key or label (case, spacing and punctuation ignored), unless the person says which. Never guesses further. */
export function matchApiColumns(def: Pick<FormDefinition, "fields">, columns: ReadonlyArray<string>, chosen: Readonly<Record<string, string>> = {}): ApiColumnMatch {
  const questions = sheetQuestions(def);
  const map: Record<string, string> = {};
  const used = new Set<string>();
  for (const q of questions) {
    const pick = chosen[q.key];
    if (pick && columns.includes(pick)) { map[q.key] = pick; used.add(pick); }
  }
  for (const q of questions) {
    if (map[q.key]) continue;
    const hit = columns.find((c) => !used.has(c) && (norm(c) === norm(q.key) || norm(c) === norm(q.label)));
    if (hit) { map[q.key] = hit; used.add(hit); }
  }
  return { map, unused: columns.filter((c) => !used.has(c)), missingRequired: questions.filter((q) => q.required === true && !map[q.key]).map((q) => q.label) };
}

const cell = (v: string): string => (/[",;\t\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** The record sheet text: the question labels as headings, one line per item. A value that is missing is an empty cell, never a made-up one. */
export function itemsToSheet(def: Pick<FormDefinition, "fields">, items: ReadonlyArray<Record<string, string>>, map: Readonly<Record<string, string>>): string {
  const questions = sheetQuestions(def).filter((q) => map[q.key]);
  const lines = [questions.map((q) => cell(q.label)).join(",")];
  for (const item of items) lines.push(questions.map((q) => cell(item[map[q.key]!] ?? "")).join(","));
  return lines.join("\n") + "\n";
}

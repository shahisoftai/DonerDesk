import { relevantToCondition } from "../records/sheet-proposal.js";
import type { Condition, FormField } from "./form-model.js";

/**
 * An XLSForm (the `survey` and `choices` sheets, as rows of columns) read into the questions of a form (Phase 73.4). Deterministic, no model:
 * it returns a PROPOSAL. Nothing is saved here; the person edits it and saves through the one form-save handler. What cannot be read is
 * listed with the row it came from, never dropped silently.
 */
type Row = Readonly<Record<string, string | undefined>>;

export interface XlsFormProposal {
  fields: FormField[];
  /** What could not be read, each with the sheet row (1 = the first data row) and the original text. */
  skipped: Array<{ row: number; text: string; reason: string }>;
  /** Shown, never applied: for example a long choice list that could be a list of entries. */
  suggestions: Array<{ field: string; sentence: string }>;
}

/** A choice list longer than this is suggested as "choose from a list" instead of options inside the form. */
export const LONG_CHOICE_LIST = 30;

const SIMPLE: Readonly<Record<string, FormField["type"]>> = {
  text: "TEXT", integer: "NUMBER", decimal: "NUMBER", date: "DATE", geopoint: "GPS", image: "FILE", file: "FILE", audio: "FILE", note: "NOTE",
  calculate: "CALCULATED", barcode: "BARCODE", signature: "SIGNATURE", acknowledge: "YES_NO",
};
const IGNORED = new Set(["start", "end", "today", "deviceid", "subscriberid", "simserial", "username", "phonenumber", "audit", "end_group", "begin_group"]);
const UNREADABLE_CALC = /pulldata|jr:|once\(|uuid\(|\bif\(/;

const keyOf = (name: string, taken: Set<string>): string => {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "q";
  let key = /^[a-z]/.test(base) ? base : `q_${base}`;
  for (let n = 2; taken.has(key); n += 1) key = `${base.slice(0, 26)}_${n}`;
  taken.add(key);
  return key;
};

/** `selected(${q}, 'x')` and the simple comparisons the form engine can run; anything else returns null. */
export function xlsRelevant(expr: string, keys: ReadonlySet<string>): Condition | null {
  const sel = /^selected\(\s*\$\{(\w+)\}\s*,\s*'([^']*)'\s*\)$/.exec(expr.trim());
  if (sel && keys.has(sel[1]!)) return { field: sel[1]!, op: "CONTAINS", value: sel[2]! };
  return relevantToCondition(expr, keys);
}

/** `. >= 0 and . <= 100` as a range; any other constraint returns null. */
export function xlsRange(expr: string): { min?: number; max?: number } | null {
  const out: { min?: number; max?: number } = {};
  for (const part of expr.split(/\s+and\s+/i)) {
    const m = /^\.\s*(>=|<=|>|<)\s*(-?\d+(?:\.\d+)?)$/.exec(part.trim());
    if (!m) return null;
    const n = Number(m[2]);
    if (m[1] === ">=" || m[1] === ">") out.min = n; else out.max = n;
  }
  return out.min === undefined && out.max === undefined ? null : out;
}

export function readXlsForm(survey: ReadonlyArray<Row>, choices: ReadonlyArray<Row>): XlsFormProposal {
  const options = new Map<string, Array<{ value: string; label: string }>>();
  for (const c of choices) { const list = c["list_name"]; if (list && c["name"]) options.set(list, [...(options.get(list) ?? []), { value: c["name"], label: c["label"] ?? c["name"] }]); }
  const taken = new Set<string>();
  const fields: FormField[] = [];
  const skipped: XlsFormProposal["skipped"] = [];
  const suggestions: XlsFormProposal["suggestions"] = [];
  const keys = new Set<string>();
  let repeat: (Omit<FormField, "fields"> & { fields: FormField[] }) | null = null;
  survey.forEach((row, i) => {
    const at = i + 1;
    const type = (row["type"] ?? "").trim();
    const name = (row["name"] ?? "").trim();
    const label = (row["label"] ?? name).trim();
    if (!type) return;
    const skip = (reason: string): void => { skipped.push({ row: at, text: [type, name, label].filter(Boolean).join(" | "), reason }); };
    if (type === "begin_repeat") { repeat = { key: keyOf(name || "group", taken), label, type: "REPEAT", fields: [] }; return; }
    if (type === "end_repeat") { if (repeat) fields.push(repeat); repeat = null; return; }
    if (type === "begin_group") { if (!repeat && label) fields.push({ key: keyOf(name || "section", taken), label, type: "SECTION" }); return; }
    if (IGNORED.has(type)) return;
    const select = /^(select_one|select_multiple)(_from_file)?\s+(\S+)/.exec(type);
    if (select?.[2]) { skip("A choice list read from a file cannot be read."); return; }
    let base: FormField | null = null;
    if (select) {
      const list = options.get(select[3]!);
      if (!list) { skip(`The choice list "${select[3]}" is not in the choices sheet.`); return; }
      base = { key: keyOf(name, taken), label, type: select[1] === "select_one" ? "SELECT" : "MULTI_SELECT", options: list };
      if (list.length > LONG_CHOICE_LIST) suggestions.push({ field: base.key, sentence: `"${label}" has ${list.length} choices. A list of entries may suit it better; it is kept as choices until you change it.` });
    } else if (SIMPLE[type]) base = { key: keyOf(name, taken), label, type: SIMPLE[type]! };
    if (!base) { skip(`"${type}" is not a kind of question that can be read.`); return; }
    if (base.type === "NOTE") { keys.add(name); (repeat ? repeat.fields : fields).push(base); return; }
    if (["yes", "true"].includes((row["required"] ?? "").toLowerCase())) base.required = true;
    if (row["hint"]) base.help = row["hint"];
    if (base.type === "CALCULATED") {
      const calc = row["calculation"] ?? "";
      if (!calc || UNREADABLE_CALC.test(calc)) { skip("This calculation uses something that cannot be read."); return; }
      base.formula = calc.replace(/\$\{(\w+)\}/g, "$1");
    }
    if (row["constraint"]) {
      const range = base.type === "NUMBER" ? xlsRange(row["constraint"]) : null;
      if (range) Object.assign(base, range); else skip(`The rule "${row["constraint"]}" is too complex to read; the question has no limit.`);
    }
    if (row["relevant"]) {
      const cond = xlsRelevant(row["relevant"], keys);
      if (cond) base.relevantWhen = cond; else skip(`The rule "${row["relevant"]}" is too complex to read; "${label}" is always shown.`);
    }
    keys.add(name);
    (repeat ? repeat.fields : fields).push(base);
  });
  return { fields, skipped, suggestions };
}

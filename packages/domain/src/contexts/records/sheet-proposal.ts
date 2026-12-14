import type { Condition, FormField } from "../collection/form-model.js";
import type { NoRepeatsRule } from "./no-repeats.js";

/**
 * Start from a file (Phase 72.8): a spreadsheet's columns become a list, an XLSForm becomes a list with its choices and rules. The reading
 * is deterministic (no model): each proposed question carries a sample of what was read, nothing is created until the person says so, and
 * what could not be read is listed, never dropped silently.
 */
export interface ProposedList {
  name: string;
  /** What one entry is called ("clinic"); proposed only by the model-based builder. */
  noun?: string | undefined;
  fields: FormField[];
  noRepeats: NoRepeatsRule[];
  displayFields: string[];
  /** Suggestions the person can accept ("Make Name unique?"); never applied by themselves. */
  suggestions: Array<{ id: string; sentence: string }>;
  /** Per question key: a few values read from the file. */
  samples: Record<string, string[]>;
  /** What was left out, with the reason. */
  skipped: string[];
}

const keyOf = (label: string, taken: Set<string>): string => {
  const base = label.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "q";
  let key = /^[a-z]/.test(base) ? base : `q_${base}`;
  for (let n = 2; taken.has(key); n += 1) key = `${base.slice(0, 26)}_${n}`;
  taken.add(key);
  return key;
};

const YESNO = new Set(["yes", "no", "y", "n", "true", "false"]);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** One row per kind of answer: whether every filled value of a column fits it. First match wins; TEXT is the catch-all. */
const GUESSES: ReadonlyArray<{ type: FormField["type"]; fits(values: string[]): boolean }> = [
  { type: "DATE", fits: (v) => v.every((x) => ISO.test(x)) },
  { type: "NUMBER", fits: (v) => v.every((x) => x.trim() !== "" && Number.isFinite(Number(x.replace(/,/g, "")))) },
  { type: "YES_NO", fits: (v) => v.every((x) => YESNO.has(x.trim().toLowerCase())) },
];

export function proposeListFromSheet(name: string, headers: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string>>): ProposedList {
  const taken = new Set<string>();
  const fields: FormField[] = [];
  const samples: Record<string, string[]> = {};
  const skipped: string[] = [];
  const suggestions: ProposedList["suggestions"] = [];
  headers.forEach((raw, i) => {
    const label = raw.trim();
    if (!label) { skipped.push(`Column ${i + 1} has no heading.`); return; }
    const values = rows.map((r) => (r[i] ?? "").trim()).filter((x) => x !== "");
    const key = keyOf(label, taken);
    const guess = values.length ? GUESSES.find((g) => g.fits(values))?.type : undefined;
    const distinct = [...new Set(values)];
    const asChoice = !guess && distinct.length >= 2 && distinct.length <= 8 && values.length >= distinct.length * 2;
    const field: FormField = guess ? { key, label, type: guess } : asChoice
      ? { key, label, type: "SELECT", options: distinct.map((d) => ({ value: d.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "x", label: d })) } : { key, label, type: "TEXT" };
    fields.push(field);
    samples[key] = values.slice(0, 3);
    if (asChoice) suggestions.push({ id: `choice_${key}`, sentence: `${label} has only ${distinct.length} different answers, so it is offered as a choice.` });
  });
  const first = fields[0];
  const noRepeats: NoRepeatsRule[] = [];
  if (first && rows.length > 1) {
    const col = headers.findIndex((h) => keyOf(h, new Set()) === first.key);
    const values = rows.map((r) => (r[col] ?? "").trim());
    if (values.every((v) => v !== "") && new Set(values.map((v) => v.toLowerCase())).size === values.length) {
      noRepeats.push({ id: `once_${first.key}`, fields: [first.key] });
      suggestions.push({ id: `once_${first.key}`, sentence: `Every ${first.label} in the file is different, so no two entries may share one.` });
    }
  }
  return { name: name.trim() || "New list", fields, noRepeats, displayFields: first ? [first.key] : [], suggestions, samples, skipped };
}

type Row = Readonly<Record<string, string | undefined>>;

const XLS_TYPES: Readonly<Record<string, FormField["type"]>> = { text: "TEXT", integer: "NUMBER", decimal: "NUMBER", date: "DATE", geopoint: "GPS", image: "FILE", file: "FILE", audio: "FILE", note: "NOTE", calculate: "CALCULATED" };

/** `${q} = 'yes'` style conditions the form engine understands; anything else is reported, not guessed. */
export function relevantToCondition(expr: string, keys: ReadonlySet<string>): Condition | null {
  const m = /^\$\{(\w+)\}\s*(=|!=|>=|<=|>|<)\s*'?([^']*)'?$/.exec(expr.trim());
  if (!m || !keys.has(m[1]!)) return null;
  const op = ({ "=": "EQ", "!=": "NEQ", ">": "GT", ">=": "GTE", "<": "LT", "<=": "LTE" } as const)[m[2] as "="]!;
  const numeric = ["GT", "GTE", "LT", "LTE"].includes(op) && Number.isFinite(Number(m[3]));
  return { field: m[1]!, op, value: numeric ? Number(m[3]) : m[3]! };
}

/** Reads an XLSForm (the survey and choices sheets as rows of columns) into a proposed list. Repeats and calculations are read; the rest is listed. */
export function parseXlsForm(name: string, survey: ReadonlyArray<Row>, choices: ReadonlyArray<Row>): ProposedList {
  const options = new Map<string, Array<{ value: string; label: string }>>();
  for (const c of choices) { const list = c["list_name"]; if (list && c["name"]) options.set(list, [...(options.get(list) ?? []), { value: c["name"], label: c["label"] ?? c["name"] }]); }
  const taken = new Set<string>();
  const fields: FormField[] = [];
  const skipped: string[] = [];
  const keys = new Set<string>();
  let repeat: (Omit<FormField, "fields"> & { fields: FormField[] }) | null = null;
  for (const row of survey) {
    const type = (row["type"] ?? "").trim();
    const nm = (row["name"] ?? "").trim();
    if (!type) continue;
    if (type === "begin_repeat") { repeat = { key: keyOf(nm || "group", taken), label: row["label"] ?? nm, type: "REPEAT", fields: [] }; continue; }
    if (type === "end_repeat") { if (repeat) fields.push(repeat); repeat = null; continue; }
    if (type === "begin_group" || type === "end_group" || ["start", "end", "today", "deviceid", "username", "phonenumber"].includes(type)) continue;
    const label = row["label"] ?? nm;
    const select = /^(select_one|select_multiple)\s+(\S+)/.exec(type);
    const base: FormField | null = select
      ? { key: keyOf(nm, taken), label, type: select[1] === "select_one" ? "SELECT" : "MULTI_SELECT", options: options.get(select[2]!) ?? [] }
      : XLS_TYPES[type] ? { key: keyOf(nm, taken), label, type: XLS_TYPES[type]! } : null;
    if (!base) { skipped.push(`"${label || nm}" (${type}) is not a kind of question that can be read.`); continue; }
    if (row["required"]?.toLowerCase() === "yes" || row["required"]?.toLowerCase() === "true") base.required = true;
    if (row["hint"]) base.help = row["hint"];
    if (base.type === "CALCULATED" && row["calculation"]) base.formula = row["calculation"].replace(/\$\{(\w+)\}/g, "$1");
    const relevant = row["relevant"];
    if (relevant) {
      const cond = relevantToCondition(relevant, keys);
      if (cond) base.relevantWhen = cond; else skipped.push(`The rule "${relevant}" for "${label}" is too complex to read; the question is always shown.`);
    }
    keys.add(nm);
    (repeat ? repeat.fields : fields).push(base);
  }
  return { name: name.trim() || "Imported form", fields, noRepeats: [], displayFields: fields[0] ? [fields[0].key] : [], suggestions: [], samples: {}, skipped };
}

import type { FormField } from "../collection/form-model.js";

/**
 * "No repeats" (a key or unique constraint, never called that on a screen): no two entries may share the answers to these questions,
 * optionally within one period of a date question ("only one visit per facility per month"). The database holds the computed key
 * (`ListUniqueKey`, UNIQUE), so every path that writes an entry is held to it: forms, tables, imports, public links, the API and offline.
 */
export interface NoRepeatsRule {
  id: string;
  fields: ReadonlyArray<string>;
  /** Count repeats within one period of this date question. */
  per?: { dateField: string; period: RepeatPeriod };
  /** The sentence shown when an entry repeats; absent = the standard one. */
  message?: string;
}

export type RepeatPeriod = "DAY" | "WEEK" | "MONTH" | "QUARTER" | "YEAR";

/** How a date becomes the period it falls in. One row per period; nothing branches on the name. */
export const REPEAT_PERIODS: Readonly<Record<RepeatPeriod, { word: string; bucket(isoDate: string): string }>> = {
  DAY: { word: "day", bucket: (d) => d.slice(0, 10) },
  WEEK: { word: "week", bucket: isoWeek },
  MONTH: { word: "month", bucket: (d) => d.slice(0, 7) },
  QUARTER: { word: "quarter", bucket: (d) => `${d.slice(0, 4)}-Q${Math.floor((Number(d.slice(5, 7)) - 1) / 3) + 1}` },
  YEAR: { word: "year", bucket: (d) => d.slice(0, 4) },
};

function isoWeek(isoDate: string): string {
  const d = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const first = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((d.getTime() - first.getTime()) / 86_400_000 - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/** Problems with a rule's design, as plain sentences. Only questions with one plain answer may be part of a rule. */
export function noRepeatsProblems(rule: NoRepeatsRule, fields: ReadonlyArray<FormField>): string[] {
  const byKey = new Map(fields.map((f) => [f.key, f]));
  const out: string[] = [];
  if (rule.fields.length === 0) out.push("A \"no repeats\" rule needs at least one question.");
  for (const k of rule.fields) {
    const f = byKey.get(k);
    if (!f) out.push(`"${k}" is not a question of this list.`);
    else if (!SINGLE_ANSWER.has(f.type)) out.push(`"${f.label}" cannot be part of a "no repeats" rule: it does not hold one plain answer.`);
  }
  if (rule.per) {
    const f = byKey.get(rule.per.dateField);
    if (!f || f.type !== "DATE") out.push("A \"per period\" rule needs a date question.");
  }
  return out;
}

const SINGLE_ANSWER = new Set<FormField["type"]>(["TEXT", "NUMBER", "DATE", "SELECT", "YES_NO", "PLACE", "REFERENCE", "CALCULATED", "BARCODE"]);

/** Folds text the way people expect ("Mardan BHU " = "mardan bhu"); numbers and ids are kept as they are. */
const fold = (v: unknown): string => String(v).normalize("NFKD").replace(/\p{Diacritic}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

export interface RepeatKey { ruleId: string; key: string }

/**
 * The keys an entry claims, one per rule. A rule with an unanswered question claims nothing (two blanks are not a repeat), as with
 * ActivityInfo's unique fields. The key is plain text; the store hashes it.
 */
export function repeatKeysOf(rules: ReadonlyArray<NoRepeatsRule>, values: Readonly<Record<string, unknown>>): RepeatKey[] {
  const out: RepeatKey[] = [];
  for (const rule of rules) {
    const parts = rule.fields.map((k) => values[k]);
    if (parts.some((p) => p === undefined || p === null || p === "")) continue;
    const pieces = parts.map(fold);
    if (rule.per) {
      const date = values[rule.per.dateField];
      if (typeof date !== "string" || date === "") continue;
      pieces.push(REPEAT_PERIODS[rule.per.period].bucket(date));
    }
    out.push({ ruleId: rule.id, key: pieces.join("\u001f") });
  }
  return out;
}

/** The sentence shown when an entry repeats another. */
export function repeatSentence(rule: NoRepeatsRule, labels: Readonly<Record<string, string>>, noun: string): string {
  if (rule.message) return rule.message;
  const names = rule.fields.map((k) => labels[k] ?? k).join(" and ");
  const per = rule.per ? ` in the same ${REPEAT_PERIODS[rule.per.period].word}` : "";
  return `Another ${noun} already has the same ${names}${per}.`;
}

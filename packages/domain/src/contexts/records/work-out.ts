import type { FormDefinition } from "../collection/form-model.js";

/**
 * "Work out" and "Combine" (Phase 72.7): counts, totals and averages of a list's entries, grouped by what people choose, with the same
 * honesty as everywhere: a blank answer is left out (never 0), a group with nothing to add has no figure, and a total is offered only for
 * a question that holds a number. Pure; the caller gives entries already narrowed by who may see them.
 */
export type Measure = { kind: "COUNT" } | { kind: "COUNT_DISTINCT" | "SUM" | "AVERAGE" | "MIN" | "MAX"; field: string };
export interface WorkOutQuery { groupBy: string[]; measures: Measure[] }
export interface WorkOutRow { group: Array<string | null>; figures: Array<number | null> }
export interface WorkOutResult { columns: string[]; rows: WorkOutRow[]; notes: string[] }

const NUMERIC = new Set(["NUMBER", "CALCULATED"]);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** One row per measure: its words and how it is worked out from the answers of one group. */
export const MEASURE_DEFS: Readonly<Record<Exclude<Measure["kind"], "COUNT">, { word: string; needsNumber: boolean; of(values: unknown[]): number | null }>> = {
  COUNT_DISTINCT: { word: "Different answers to", needsNumber: false, of: (v) => { const filled = v.filter((x) => x !== undefined && x !== null && x !== ""); return filled.length ? new Set(filled.map((x) => JSON.stringify(x))).size : null; } },
  SUM: { word: "Total of", needsNumber: true, of: (v) => { const n = v.map(num).filter((x): x is number => x !== null); return n.length ? n.reduce((a, b) => a + b, 0) : null; } },
  AVERAGE: { word: "Average of", needsNumber: true, of: (v) => { const n = v.map(num).filter((x): x is number => x !== null); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; } },
  MIN: { word: "Lowest", needsNumber: true, of: (v) => { const n = v.map(num).filter((x): x is number => x !== null); return n.length ? Math.min(...n) : null; } },
  MAX: { word: "Highest", needsNumber: true, of: (v) => { const n = v.map(num).filter((x): x is number => x !== null); return n.length ? Math.max(...n) : null; } },
};

export function workOutProblems(def: FormDefinition, q: WorkOutQuery): string[] {
  const byKey = new Map(def.fields.map((f) => [f.key, f]));
  const out: string[] = [];
  if (q.measures.length === 0) out.push("Choose what to work out.");
  for (const g of q.groupBy) if (!byKey.has(g)) out.push("A group is not a question of this list.");
  for (const m of q.measures) {
    if (m.kind === "COUNT") continue;
    const f = byKey.get(m.field);
    if (!f) out.push("A measure is not a question of this list.");
    else if (MEASURE_DEFS[m.kind].needsNumber && !NUMERIC.has(f.type)) out.push(`"${f.label}" is not a number, so it cannot be added up or averaged.`);
  }
  return out;
}

export function workOut(def: FormDefinition, entries: ReadonlyArray<Readonly<Record<string, unknown>>>, q: WorkOutQuery): WorkOutResult {
  const label = (k: string) => def.fields.find((f) => f.key === k)?.label ?? k;
  const groups = new Map<string, { group: Array<string | null>; rows: Array<Readonly<Record<string, unknown>>> }>();
  for (const e of entries) {
    const group = q.groupBy.map((g) => { const v = e[g]; return v === undefined || v === null || v === "" ? null : Array.isArray(v) ? v.join(", ") : String(v); });
    const key = JSON.stringify(group);
    const cur = groups.get(key) ?? { group, rows: [] };
    cur.rows.push(e);
    groups.set(key, cur);
  }
  const rows: WorkOutRow[] = [...groups.values()].map(({ group, rows: r }) => ({
    group, figures: q.measures.map((m) => (m.kind === "COUNT" ? r.length : MEASURE_DEFS[m.kind].of(r.map((e) => e[m.field])))),
  }));
  rows.sort((a, b) => JSON.stringify(a.group).localeCompare(JSON.stringify(b.group)));
  const missing = q.groupBy.some((_g, i) => rows.some((r) => r.group[i] === null));
  return {
    columns: [...q.groupBy.map(label), ...q.measures.map((m) => (m.kind === "COUNT" ? "Entries" : `${MEASURE_DEFS[m.kind].word} ${label(m.field)}`))],
    rows, notes: missing ? ["Entries with no answer for a group are listed under \"Not answered\"."] : [],
  };
}

export interface CombinePart { name: string; rows: ReadonlyArray<Readonly<Record<string, unknown>>>; /** For each column of the result, the question it comes from in this part. */ columns: Readonly<Record<string, string>> }

/** Stacks lists of the same shape into one table: a column a part does not have is blank (never 0); "Source" names the list. */
export function combineLists(parts: ReadonlyArray<CombinePart>): { columns: string[]; rows: Array<Record<string, unknown>> } {
  const columns = [...new Set(parts.flatMap((p) => Object.keys(p.columns)))];
  const rows = parts.flatMap((p) => p.rows.map((r) => ({ Source: p.name, ...Object.fromEntries(columns.map((c) => [c, p.columns[c] ? r[p.columns[c]!] ?? null : null])) })));
  return { columns: ["Source", ...columns], rows };
}

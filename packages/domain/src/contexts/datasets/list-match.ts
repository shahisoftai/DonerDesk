import type { CellValue, ColumnDef } from "./model.js";
import type { Finding } from "./checks/types.js";
import type { TypedRow } from "./typed-rows.js";

/**
 * A column of an uploaded table that names entries of one of the organisation's lists ("the facility of each row"). Values are matched
 * by name, folded for case, accents and spacing; only a unique match counts. A name that matches none or several is left as typed and
 * counted, never guessed, and the row is never dropped.
 */
export interface ListEntryRef { id: string; label: string }
export type ListMatch = { status: "RESOLVED"; id: string; label: string } | { status: "AMBIGUOUS" | "UNRESOLVED" };

const fold = (s: string): string => s.normalize("NFKD").replace(/\p{Diacritic}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

export function matchListValues(values: Iterable<string>, entries: ReadonlyArray<ListEntryRef>): Map<string, ListMatch> {
  const byName = new Map<string, ListEntryRef[]>();
  for (const e of entries) byName.set(fold(e.label), [...(byName.get(fold(e.label)) ?? []), e]);
  const out = new Map<string, ListMatch>();
  for (const v of values) {
    const hits = byName.get(fold(v)) ?? [];
    out.set(v, hits.length === 1 ? { status: "RESOLVED", id: hits[0]!.id, label: hits[0]!.label } : { status: hits.length === 0 ? "UNRESOLVED" : "AMBIGUOUS" });
  }
  return out;
}

export interface ListMatchOutcome { findings: Finding[]; matched: number; unmatched: number; ambiguous: number }

/** Writes each resolved entry's own name into the column (so the same entry always reads the same) and reports what did not match. */
export function applyListMatches(rows: TypedRow[], columns: readonly ColumnDef[], lists: ReadonlyMap<string, ReadonlyArray<ListEntryRef>>): ListMatchOutcome {
  const out: ListMatchOutcome = { findings: [], matched: 0, unmatched: 0, ambiguous: 0 };
  for (const c of columns) {
    if (c.semantic !== "LIST_ENTRY" || !c.matchesList) continue;
    const entries = lists.get(c.matchesList);
    if (!entries) continue;
    const typed = new Set<string>();
    for (const r of rows) { const v = r.values[c.key]; if (typeof v === "string" && v.trim()) typed.add(v); }
    const matches = matchListValues(typed, entries);
    const bad = { UNRESOLVED: [] as number[], AMBIGUOUS: [] as number[] };
    for (const r of rows) {
      const v = r.values[c.key] as CellValue;
      if (typeof v !== "string" || !v.trim()) continue;
      const m = matches.get(v)!;
      if (m.status === "RESOLVED") { r.values[c.key] = m.label; out.matched += 1; } else bad[m.status].push(r.fileRow);
    }
    out.unmatched += bad.UNRESOLVED.length; out.ambiguous += bad.AMBIGUOUS.length;
    if (bad.UNRESOLVED.length) out.findings.push({ check: "LIST_MATCH", severity: "WARN", rows: bad.UNRESOLVED, column: c.key, message: `${bad.UNRESOLVED.length} ${bad.UNRESOLVED.length === 1 ? "row has" : "rows have"} a name in "${c.label}" that matches no entry of the list. They stay as typed and are not matched.` });
    if (bad.AMBIGUOUS.length) out.findings.push({ check: "LIST_MATCH", severity: "WARN", rows: bad.AMBIGUOUS, column: c.key, message: `${bad.AMBIGUOUS.length} ${bad.AMBIGUOUS.length === 1 ? "row has" : "rows have"} a name in "${c.label}" that matches more than one entry. They stay as typed and are not matched.` });
  }
  return out;
}

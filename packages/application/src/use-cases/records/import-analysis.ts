import { checkEntry, entryLabel, entryLabelFold, repeatKeysOf, type FormField } from "@donordesk/domain";
import type { StoredList } from "../../ports/records.js";

export type ImportRowStatus = "NEW" | "DUPLICATE" | "PROBLEM";
export interface ImportRow { row: number; status: ImportRowStatus; problems: string[]; answers: Record<string, unknown>; duplicateOf?: string | undefined }
export interface ImportAnalysis { rows: ImportRow[]; unknownColumns: string[]; counts: { total: number; fresh: number; duplicates: number; problems: number } }

/** For a choose-from-a-list column: the words naming each entry of the target list, found once per sheet. */
export type TargetLabels = ReadonlyMap<string, ReadonlyMap<string, string[]>>;

const split = (s: string): string[] => s.split(/[;|]/).map((x) => x.trim()).filter(Boolean);

function answerOf(f: FormField, text: string, targets: TargetLabels, problems: string[]): unknown {
  const t = text.trim();
  if (t === "") return undefined;
  switch (f.type) {
    case "NUMBER": { const n = Number(t.replace(/,/g, "")); return Number.isFinite(n) ? n : t; }
    case "SELECT": return (f.options ?? []).find((o) => o.label.toLowerCase() === t.toLowerCase() || o.value === t)?.value ?? t;
    case "MULTI_SELECT": return split(t).map((x) => (f.options ?? []).find((o) => o.label.toLowerCase() === x.toLowerCase() || o.value === x)?.value ?? x);
    case "REFERENCE": case "MULTI_REFERENCE": {
      const index = targets.get(f.list ?? "");
      const ids = split(t).map((x) => {
        const hits = index?.get(entryLabelFold(x)) ?? [];
        if (hits.length === 1) return hits[0]!;
        problems.push(hits.length > 1 ? `${f.label}: "${x}" matches more than one entry.` : `${f.label}: "${x}" is not in the list.`);
        return "";
      }).filter(Boolean);
      return f.type === "REFERENCE" ? ids[0] : ids;
    }
    default: return t;
  }
}

/** Reads a sheet into entries and says, row by row, what would happen. Pure; nothing is stored. */
export function analyseImport(list: StoredList, sheet: ReadonlyArray<Readonly<Record<string, string>>>, targets: TargetLabels, existingKeys: ReadonlyMap<string, string>): ImportAnalysis {
  const byLabel = new Map(list.definition.fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE" && f.type !== "CALCULATED").map((f) => [entryLabelFold(f.label), f]));
  const headers = [...new Set(sheet.flatMap((r) => Object.keys(r)))];
  const unknownColumns = headers.filter((h) => !byLabel.has(entryLabelFold(h)));
  const seen = new Map<string, number>();
  const rows: ImportRow[] = sheet.map((cells, i) => {
    const problems: string[] = [];
    const answers: Record<string, unknown> = {};
    for (const h of headers) { const f = byLabel.get(entryLabelFold(h)); if (!f) continue; const v = answerOf(f, cells[h] ?? "", targets, problems); if (v !== undefined) answers[f.key] = v; }
    const checked = checkEntry(list, answers);
    problems.push(...checked.problems.map((p) => p.message));
    if (problems.length) return { row: i + 2, status: "PROBLEM", problems, answers };
    const keys = repeatKeysOf(list.noRepeats ?? [], checked.values).map((k) => `${k.ruleId}\u0000${k.key}`);
    const held = keys.map((k) => existingKeys.get(k)).find(Boolean);
    const earlier = keys.some((k) => seen.has(k));
    keys.forEach((k) => { if (!seen.has(k)) seen.set(k, i); });
    if (held || earlier) return { row: i + 2, status: "DUPLICATE", problems: [], answers: checked.values, duplicateOf: held };
    return { row: i + 2, status: "NEW", problems: [], answers: checked.values };
  });
  return { rows, unknownColumns, counts: { total: rows.length, fresh: rows.filter((r) => r.status === "NEW").length, duplicates: rows.filter((r) => r.status === "DUPLICATE").length, problems: rows.filter((r) => r.status === "PROBLEM").length } };
}

/** The words naming each entry of a list, for matching sheet cells. */
export function labelIndex(list: StoredList, entries: ReadonlyArray<{ id: string; values: Readonly<Record<string, unknown>> }>): ReadonlyMap<string, string[]> {
  const index = new Map<string, string[]>();
  for (const e of entries) { const k = entryLabelFold(entryLabel(list, e)); index.set(k, [...(index.get(k) ?? []), e.id]); }
  return index;
}

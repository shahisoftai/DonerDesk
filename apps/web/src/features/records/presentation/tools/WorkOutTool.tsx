"use client";

import { useState } from "react";
import { combineListsAction, workOutAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
type Q = { key: string; label: string; type: string };
interface Table { columns: string[]; rows: Array<{ group: Array<string | null>; figures: Array<number | null> }>; notes: string[] }
const MEASURES = [["COUNT", "How many"], ["SUM", "Total of"], ["AVERAGE", "Average of"], ["MIN", "Lowest"], ["MAX", "Highest"], ["COUNT_DISTINCT", "Different answers to"]] as const;
const fmt = (n: number | null) => (n === null ? "Not answered" : Number.isInteger(n) ? String(n) : n.toFixed(2));

/** Counts, totals and averages by what people choose. A gap is "Not answered", never 0. */
export function WorkOutTool({ listId, questions, others }: { listId: string; questions: Q[]; others: Array<{ id: string; name: string; questions: Q[] }> }) {
  const [group, setGroup] = useState<string>("");
  const [measure, setMeasure] = useState<(typeof MEASURES)[number][0]>("COUNT");
  const [field, setField] = useState<string>(questions.find((q) => q.type === "NUMBER")?.key ?? questions[0]?.key ?? "");
  const [table, setTable] = useState<Table | null>(null);
  const [other, setOther] = useState("");
  const [combined, setCombined] = useState<{ columns: string[]; rows: Array<Record<string, unknown>> } | null>(null);
  const action = useActionState();

  const run = async () => { const r = await action.run(() => workOutAction(listId, { groupBy: group ? [group] : [], measures: [measure === "COUNT" ? { kind: "COUNT" } : { kind: measure, field }] })); if (r) setTable(r as Table); };
  const combine = async () => {
    const o = others.find((x) => x.id === other);
    if (!o) return;
    // Questions with the same wording in both lists become the same column.
    const columns: Record<string, string> = {}; const mine: Record<string, string> = {};
    for (const q of questions) { const m = o.questions.find((x) => x.label.toLowerCase() === q.label.toLowerCase()); if (m) { columns[q.label] = m.key; mine[q.label] = q.key; } }
    if (Object.keys(mine).length === 0) { action.run(async () => ({ ok: false, error: { kind: "validation", message: "The two lists have no question with the same wording to line up.", fields: {} } })); return; }
    const r = await action.run(() => combineListsAction({ parts: [{ listId, columns: mine }, { listId: o.id, columns }] }));
    if (r) setCombined(r as never);
  };

  return (
    <div className="space-y-6">
      <section className="space-y-3" aria-label="Work out">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Work out"><Select value={measure} onChange={(e) => setMeasure(e.target.value as never)}>{MEASURES.map(([k, w]) => <option key={k} value={k}>{w}</option>)}</Select></Field>
          {measure !== "COUNT" && <Field label="Question"><Select value={field} onChange={(e) => setField(e.target.value)}>{questions.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select></Field>}
          <Field label="For each"><Select value={group} onChange={(e) => setGroup(e.target.value)}><option value=""><Tx s="All together" /></option>{questions.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select></Field>
        </div>
        <Button type="button" variant="secondary" disabled={action.busy} onClick={run}><Tx s="Work it out" /></Button>
        {table && (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{table.columns.map((c) => <th key={c} className="py-1 pe-4 text-start font-medium">{c}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, i) => <tr key={i} className="border-t border-border/60">{r.group.map((g, j) => <td key={`g${j}`} className="py-1 pe-4">{g ?? "Not answered"}</td>)}{r.figures.map((f, j) => <td key={`f${j}`} className="py-1 pe-4">{fmt(f)}</td>)}</tr>)}</tbody></table>
            {table.notes.map((n) => <p key={n} className="mt-2 text-xs text-muted">{n}</p>)}</div>
        )}
      </section>
      {others.length > 0 && (
        <section className="space-y-3" aria-label="Combine">
          <h3 className="section-title"><Tx s="Combine with another list" /></h3>
          <p className="text-sm text-muted"><Tx s="Stacks the two lists into one table, lining up questions with the same wording." /></p>
          <Select aria-label="Other list" value={other} onChange={(e) => setOther(e.target.value)}><option value=""><Tx s="Choose a list" /></option>{others.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select>
          <Button type="button" variant="secondary" disabled={!other || action.busy} onClick={combine}><Tx s="Combine" /></Button>
          {combined && <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{combined.columns.map((c) => <th key={c} className="py-1 pe-4 text-start font-medium">{c}</th>)}</tr></thead><tbody>{combined.rows.slice(0, 200).map((r, i) => <tr key={i} className="border-t border-border/60">{combined.columns.map((c) => <td key={c} className="py-1 pe-4">{r[c] === null || r[c] === undefined ? "" : String(r[c])}</td>)}</tr>)}</tbody></table></div>}
        </section>
      )}
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </div>
  );
}

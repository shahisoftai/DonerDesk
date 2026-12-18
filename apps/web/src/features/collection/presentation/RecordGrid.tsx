"use client";

import { useMemo, useState } from "react";
import { parseRecordSheet, sheetQuestions, type FormDefinition, type FormField } from "@donordesk/domain/contexts/collection/index.js";
import { importCollectionRecordsAction } from "@/lib/actions/collection";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

import { Tx } from "@/components/i18n/Tx";
const cell = (v: string): string => (/[",;\t\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const EMPTY_ROWS = 5;
const MAX_ROWS = 500;

/**
 * Add many records like a spreadsheet (Phase 74.7). Type in the boxes or paste rows copied from Excel or Google Sheets; each row is checked
 * by the form's own rules as you go (the same checks the server runs), and "Send" stores the rows through the ordinary record-sheet import:
 * one row with a problem stops the whole send, and sending the same rows again stores them once. Nothing here changes how a record is stored.
 */
export function RecordGrid({ formId, definition }: { formId: string; definition: FormDefinition }) {
  const questions: FormField[] = useMemo(() => sheetQuestions(definition), [definition]);
  const [rows, setRows] = useState<string[][]>(() => Array.from({ length: EMPTY_ROWS }, () => questions.map(() => "")));
  const [sent, setSent] = useState<number | null>(null);
  const act = useActionState();
  const filled = rows.filter((r) => r.some((c) => c.trim() !== ""));
  const text = useMemo(() => [questions.map((q) => cell(q.label)).join(","), ...filled.map((r) => r.map(cell).join(","))].join("\n") + "\n", [questions, filled]);
  // The form's own rules, run here as the server runs them; row numbers of the checked sheet start at 2 (after the heading).
  const checked = useMemo(() => (filled.length ? parseRecordSheet(definition, text) : null), [definition, text, filled.length]);
  const problems = new Map((checked?.rows ?? []).filter((r) => r.problems.length > 0).map((r) => [r.rowNumber, r.problems]));

  function set(r: number, c: number, v: string) { setSent(null); setRows((l) => l.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row))); }
  function paste(r: number, c: number, e: React.ClipboardEvent<HTMLInputElement>) {
    const t = e.clipboardData.getData("text");
    if (!/[\t\n]/.test(t)) return;
    e.preventDefault();
    const lines = t.replace(/\r/g, "").split("\n").filter((l, i, a) => l !== "" || i < a.length - 1);
    setSent(null);
    setRows((l) => {
      const next = l.map((row) => [...row]);
      lines.slice(0, MAX_ROWS).forEach((line, i) => { while (next.length <= r + i) next.push(questions.map(() => "")); line.split("\t").forEach((v, j) => { if (c + j < questions.length) next[r + i]![c + j] = v; }); });
      return next;
    });
  }
  async function send() {
    const r = await act.run(() => importCollectionRecordsAction(formId, { text, apply: true }));
    if (r && typeof r === "object") { setSent(r.saved); setRows(Array.from({ length: EMPTY_ROWS }, () => questions.map(() => ""))); }
  }

  if (questions.length === 0) return null;
  return (
    <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-700" data-testid="record-grid">
      <h2 className="text-base font-semibold"><Tx s="Add many records at once" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Type here or paste rows copied from a spreadsheet, in the order of the columns. Each row is checked as you go. Photos, signatures and tables are filled in the form itself." /></p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-xs text-slate-500"><th className="pr-2">#</th>{questions.map((q) => <th key={q.key} className="pr-2">{q.label}{q.required ? " *" : ""}</th>)}<th><Tx s="Check" /></th></tr></thead>
          <tbody>
            {rows.map((row, r) => {
              const idx = filled.indexOf(row);
              const bad = idx >= 0 ? problems.get(idx + 2) : undefined;
              return (
                <tr key={r} className="align-top">
                  <td className="pr-2 pt-2 text-xs text-slate-500">{r + 1}</td>
                  {questions.map((q, c) => <td key={q.key} className="pr-2 py-1"><Input aria-label={`Row ${r + 1}: ${q.label}`} value={row[c] ?? ""} onChange={(e) => set(r, c, e.target.value)} onPaste={(e) => paste(r, c, e)} /></td>)}
                  <td className="pt-2 text-xs" aria-live="polite">{idx < 0 ? "" : bad && bad.length > 0 ? <span className="text-danger-600">{String(bad[0] ?? "Check this row")}</span> : <span className="text-emerald-700 dark:text-emerald-300"><Tx s="Ready" /></span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" disabled={rows.length >= MAX_ROWS} onClick={() => setRows((l) => [...l, questions.map(() => "")])}><Tx s="Add a row" /></Button>
        <Button onClick={() => void send()} disabled={filled.length === 0 || !checked || checked.invalid > 0} pending={act.busy}>Send {filled.length} {filled.length === 1 ? "record" : "records"}</Button>
        {checked && checked.invalid > 0 && <span className="text-sm text-danger-600">{checked.invalid} {checked.invalid === 1 ? "row has a problem" : "rows have a problem"}; fix {checked.invalid === 1 ? "it" : "them"} to send.</span>}
        {sent !== null && <span role="status" className="text-sm text-emerald-700 dark:text-emerald-300">Sent {sent} {sent === 1 ? "record" : "records"}.</span>}
        {act.error && <span role="alert" className="text-sm text-danger-600">{act.error}</span>}
      </div>
    </section>
  );
}

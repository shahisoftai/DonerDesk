"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { applyImportAction, previewImportAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { parseSheetText } from "../../domain/sheet-text";

import { Tx } from "@/components/i18n/Tx";
interface Analysis { rows: Array<{ row: number; status: string; problems: string[] }>; unknownColumns: string[]; counts: { total: number; fresh: number; duplicates: number; problems: number } }

/** Bring entries in from a sheet: check it first, then add. A bad row blocks the whole sheet and names itself; a duplicate is skipped or merged, never both. */
export function ImportTool({ listId, noun }: { listId: string; noun: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [onDuplicate, setOnDuplicate] = useState<"SKIP" | "MERGE">("SKIP");
  const [done, setDone] = useState<string | null>(null);
  const action = useActionState();
  const rows = () => parseSheetText(text).rows;

  const check = async () => { setDone(null); const r = await action.run(() => previewImportAction(listId, { rows: rows(), onDuplicate })); if (r) setAnalysis(r as Analysis); };
  const apply = async () => {
    const r = await action.run(() => applyImportAction(listId, { rows: rows(), onDuplicate }));
    if (r && typeof r === "object") { const x = r as { added: number; merged: number; skipped: number }; setDone(`Added ${x.added}, merged ${x.merged}, skipped ${x.skipped}.`); setAnalysis(null); router.refresh(); }
  };
  const onFile = async (f: File | undefined) => { if (f) { setText(await f.text()); setAnalysis(null); } };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted"><Tx s="Paste a sheet copied from Excel or a comma separated file. The first row names the questions. A question that chooses from a list is written as the name of the entry." /></p>
      <input type="file" accept=".csv,.tsv,.txt" aria-label="Choose a file" onChange={(e) => void onFile(e.target.files?.[0])} />
      <Textarea rows={8} value={text} onChange={(e) => { setText(e.target.value); setAnalysis(null); }} aria-label="Sheet" placeholder="Name,District&#10;Alpha School,Mardan" />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span><Tx s="When a {noun} is already there:" v={{ noun }} /></span>
        <label className="flex items-center gap-1"><input type="radio" checked={onDuplicate === "SKIP"} onChange={() => setOnDuplicate("SKIP")} />{" "}<Tx s="Leave it as it is" /></label>
        <label className="flex items-center gap-1"><input type="radio" checked={onDuplicate === "MERGE"} onChange={() => setOnDuplicate("MERGE")} />{" "}<Tx s="Fill in what it lacks" /></label>
      </div>
      <div className="flex gap-3"><Button type="button" variant="secondary" disabled={!text.trim() || action.busy} onClick={check}><Tx s="Check the sheet" /></Button></div>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
      {done && <p className="text-sm" role="status">{done}</p>}
      {analysis && (
        <div className="space-y-2 text-sm" aria-label="Check result">
          <p><Tx s="{fresh} new, {duplicates} already there, {problems} to fix, out of {total} rows." v={{ fresh: analysis.counts.fresh, duplicates: analysis.counts.duplicates, problems: analysis.counts.problems, total: analysis.counts.total }} /></p>
          {analysis.unknownColumns.length > 0 && <p className="text-warning">Not used: {analysis.unknownColumns.join(", ")} (no question has these headings).</p>}
          <ul className="space-y-1">{analysis.rows.filter((r) => r.status === "PROBLEM").slice(0, 20).map((r) => <li key={r.row} className="text-danger">Row {r.row}: {r.problems[0]}</li>)}</ul>
          <Button type="button" disabled={analysis.counts.problems > 0 || action.busy} onClick={apply}>{analysis.counts.problems > 0 ? "Fix the rows first" : `Add ${analysis.counts.fresh} new`}</Button>
        </div>
      )}
    </div>
  );
}

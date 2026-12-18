"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { bulkPlanAction } from "@/lib/actions/workplan";
import type { BulkPlanResult } from "@/lib/server/schemas";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
/**
 * Change several selected activities at once (phase 28.1-L): move them by N days, or give them the same lead. Every change is
 * previewed first; nothing is saved until "Apply". A refusal names the reason and changes nothing.
 */
export function BulkPlanBar({ projectId, selected, leads, onClear, onApplied }: {
  projectId: string;
  selected: string[];
  leads: Array<{ id: string; label: string }>;
  onClear: () => void;
  /** Called after a change is applied, with the steps that would undo it, so the list can offer "Undo". */
  onApplied?: (result: { applied: number; undo: BulkPlanResult["undo"] }) => void;
}) {
  const router = useRouter();
  const state = useActionState();
  const [days, setDays] = useState("");
  const [lead, setLead] = useState("");
  const [status, setStatus] = useState<"" | "START" | "CANCEL">("");
  const [reason, setReason] = useState("");
  const [preview, setPreview] = useState<BulkPlanResult | null>(null);
  const [pendingInput, setPendingInput] = useState<Record<string, unknown> | null>(null);

  async function run(input: Record<string, unknown>, apply: boolean) {
    const done = await state.run(() => bulkPlanAction(projectId, { ids: selected, ...input, ...(reason.trim() ? { reason } : {}), apply }));
    if (!done) return;
    if (apply) { setPreview(null); setPendingInput(null); onApplied?.({ applied: done.applied, undo: done.undo }); onClear(); router.refresh(); } else { setPreview(done); setPendingInput(input); }
  }

  return (
    <section aria-label="Change selected activities" className="space-y-3 rounded-xl border border-brand-300 bg-brand-50 p-3 dark:border-brand-500/40 dark:bg-brand-500/10">
      <p className="text-sm font-medium"><Tx s="{length} selected" v={{ length: selected.length }} /></p>
      <div className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <label htmlFor="bulk-days" className="block text-xs"><Tx s="Move by (days, minus to go back)" /></label>
          <Input id="bulk-days" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} className="w-32" />
        </div>
        <Button size="sm" variant="secondary" disabled={state.busy || !/^-?\d+$/.test(days.trim())} onClick={() => run({ action: { kind: "SHIFT", days: Number(days) } }, false)}><Tx s="Preview move" /></Button>
        <div className="space-y-1">
          <label htmlFor="bulk-lead" className="block text-xs"><Tx s="Same lead for all" /></label>
          <Select id="bulk-lead" value={lead} onChange={(e) => setLead(e.target.value)}>
            <option value=""><Tx s="Choose a lead" /></option>
            <option value="__none__"><Tx s="No lead" /></option>
            {leads.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </Select>
        </div>
        <Button size="sm" variant="secondary" disabled={state.busy || !lead} onClick={() => run({ action: { kind: "SET_LEAD", leadUserId: lead === "__none__" ? null : lead } }, false)}><Tx s="Preview lead" /></Button>
        <div className="space-y-1">
          <label htmlFor="bulk-status" className="block text-xs"><Tx s="Change status" /></label>
          <Select id="bulk-status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value=""><Tx s="Choose" /></option>
            <option value="START"><Tx s="Start (under way)" /></option>
            <option value="CANCEL"><Tx s="Cancel (needs a reason)" /></option>
          </Select>
        </div>
        <Button size="sm" variant="secondary" disabled={state.busy || !status} onClick={() => run({ action: { kind: "SET_STATUS", status } }, false)}><Tx s="Preview status" /></Button>
        <div className="space-y-1">
          <label htmlFor="bulk-reason" className="block text-xs"><Tx s="Why (if a report uses these dates, or to cancel)" /></label>
          <Input id="bulk-reason" value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        <Button size="sm" variant="secondary" onClick={onClear}><Tx s="Clear selection" /></Button>
      </div>

      {state.error && <p role="alert" className="text-sm text-danger-600">{state.error}</p>}
      {preview && (
        <div className="space-y-2 rounded-lg bg-white p-3 text-sm dark:bg-slate-900/40" role="region" aria-label="Preview of the change">
          <ul className="space-y-1">
            {preview.preview.map((r) => <li key={r.id}>{r.title}: <span className="text-slate-500">{r.before}</span> → <b>{r.after}</b></li>)}
          </ul>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => pendingInput && run(pendingInput, true)} pending={state.busy}><Tx s="Apply to {length}" v={{ length: preview.preview.length }} /></Button>
            <Button size="sm" variant="secondary" onClick={() => setPreview(null)}><Tx s="Cancel" /></Button>
          </div>
        </div>
      )}
    </section>
  );
}

"use client";

import { useState } from "react";
import { updateAskSettingsAction } from "@/lib/actions/org";
import { useActionState } from "@/lib/client/action-state";

import { Tx } from "@/components/i18n/Tx";
/** The administrator's switch for Ask DonorDesk. Off until someone chooses to turn it on. */
export function AskSettingsCard({ initialEnabled, canEdit, inPlan = true }: { initialEnabled: boolean; canEdit: boolean; inPlan?: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const act = useActionState();
  async function toggle(next: boolean) {
    if (await act.run(() => updateAskSettingsAction({ enabled: next }))) setEnabled(next);
  }
  return (
    <section className="card mt-6 max-w-2xl" aria-labelledby="ask-title">
      <h2 id="ask-title" className="text-sm font-semibold"><Tx s="Ask DonorDesk" /></h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300"><Tx s="Lets people put a question to a project's own records and get an answer that shows where each sentence comes from. When someone asks, the question and the few records it needs (indicator values, accepted activities, the text of evidence they are allowed to open) are sent to the AI service, with personal details such as names, e-mail addresses and phone numbers removed first. Nothing is sent until someone asks. Finance figures are not used." /></p>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={enabled} disabled={!canEdit || !inPlan || act.busy} onChange={(e) => void toggle(e.target.checked)} /><Tx s="Allow Ask DonorDesk in this organisation" /></label>
      {!inPlan && <p className="mt-2 text-sm text-slate-700 dark:text-slate-200"><Tx s="Ask about your projects is part of the Team plan and above." />{" "}<a className="underline" href="/settings/billing"><Tx s="See plans" /></a>.</p>}
      {!canEdit && <p className="mt-2 text-xs text-slate-500"><Tx s="Only an administrator can change this." /></p>}
      {act.error && <p role="alert" className="mt-2 text-sm text-danger-600">{act.error}</p>}
    </section>
  );
}

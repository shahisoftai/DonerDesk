"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { applyFormConvergenceAction, planFormConvergenceAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";

import { Tx } from "@/components/i18n/Tx";
interface Plan { records: number; notAccepted: number; leftOut: Array<{ label: string; why: string }>; notCarried: string[]; listName: string; alreadyMade: boolean }

/** An administrator can copy this form's accepted records into a list. Read what is left out first; the form and its records are not changed, and running it again adds nothing twice. */
export function FormToListPanel({ formId }: { formId: string }) {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const action = useActionState();
  const look = async () => { const r = await action.run(() => planFormConvergenceAction(formId)); if (r) setPlan(r as Plan); };
  const apply = async () => { const r = await action.run(() => applyFormConvergenceAction(formId)); if (r && typeof r === "object") { const x = r as { added: number; refused: unknown[] }; setDone(`The list now holds ${x.added} records${x.refused.length ? ` (${x.refused.length} could not be brought in)` : ""}.`); router.refresh(); } };
  return (
    <section className="card space-y-3 p-4" aria-label="Copy to a list">
      <h2 className="section-title"><Tx s="Copy these records to a list" /></h2>
      <p className="text-sm text-muted"><Tx s="Makes a list with this form's questions and one entry for each accepted record, so other forms can choose from it." /></p>
      <Button type="button" variant="secondary" disabled={action.busy} onClick={look}><Tx s="See what would be copied" /></Button>
      {plan && (
        <div className="space-y-2 text-sm">
          <p>{plan.records} accepted records will be copied to "{plan.listName}".{plan.notAccepted ? ` ${plan.notAccepted} waiting or refused records stay here.` : ""}{plan.alreadyMade ? " The list already exists; records already in it are left as they are." : ""}</p>
          {(plan.leftOut.length > 0 || plan.notCarried.length > 0) && (
            <ul className="text-warning">
              {plan.leftOut.map((q, i) => <li key={i}><Tx s={"Not copied: \"{label}\". {why}"} v={{ label: q.label, why: q.why }} /></li>)}
              {plan.notCarried.map((n, i) => <li key={`n${i}`}><Tx s="Not copied: {n}" v={{ n }} /></li>)}
            </ul>
          )}
          <Button type="button" disabled={action.busy || plan.records === 0} onClick={apply}><Tx s="Make the list" /></Button>
        </div>
      )}
      {done && <p className="text-sm" role="status">{done}</p>}
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </section>
  );
}

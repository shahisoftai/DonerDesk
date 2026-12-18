"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { applyConvergenceAction, planConvergenceAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";

import { Tx } from "@/components/i18n/Tx";
interface Plan { facilities: number; skipped: Array<{ name: string; reason: string }>; fields: string[]; alreadyMade: boolean }

/** Brings the facility register into a list. Read the report first; the register itself is not changed, and running it again adds nothing twice. */
export function ConvergencePanel() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const action = useActionState();
  const look = async () => { const r = await action.run(() => planConvergenceAction()); if (r) setPlan(r as Plan); };
  const apply = async () => { const r = await action.run(() => applyConvergenceAction()); if (r && typeof r === "object") { const x = r as { added: number; skipped: number }; setDone(`The Facilities list now holds ${x.added} facilities${x.skipped ? ` (${x.skipped} were left out)` : ""}.`); router.refresh(); } };
  return (
    <section className="card space-y-3 p-4" aria-label="Facility register">
      <h2 className="section-title"><Tx s="Facilities as a list" /></h2>
      <p className="text-sm text-muted"><Tx s="Makes a list of the facilities you already keep, with the details you chose, so forms and visits can choose a facility by name." /></p>
      <Button type="button" variant="secondary" disabled={action.busy} onClick={look}><Tx s="See what would be brought in" /></Button>
      {plan && (
        <div className="space-y-2 text-sm">
          <p>{plan.facilities} facilities, with {plan.fields.join(", ")}.{plan.alreadyMade ? " A Facilities list already exists; facilities already in it are left as they are." : ""}</p>
          {plan.skipped.length > 0 && <ul className="text-warning">{plan.skipped.slice(0, 5).map((s, i) => <li key={i}>{s.name}: {s.reason}</li>)}</ul>}
          <Button type="button" disabled={action.busy || plan.facilities === 0} onClick={apply}><Tx s="Make the list" /></Button>
        </div>
      )}
      {done && <p className="text-sm" role="status">{done}</p>}
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </section>
  );
}

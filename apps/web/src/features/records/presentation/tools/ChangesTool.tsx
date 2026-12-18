"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { applyMigrationAction, planMigrationAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
type Q = { key: string; label: string; type: string };
const STEPS = [
  ["TO_CHOICE_FROM_LIST", "Change a text question into a choice from a list", ["TEXT"]], ["RETARGET_LIST", "Choose from a different list", ["REFERENCE", "MULTI_REFERENCE"]],
  ["TEXT_TO_NUMBER", "Change a text question into a number", ["TEXT"]], ["TEXT_TO_DATE", "Change a text question into a date", ["TEXT"]],
] as const;

/** Guided changes: what other tools answer with "export, change, import again". The change is checked on every entry first and nothing is written if any would fail. */
export function ChangesTool({ listId, questions, lists }: { listId: string; questions: Q[]; lists: Array<{ id: string; name: string }> }) {
  const router = useRouter();
  const [kind, setKind] = useState<(typeof STEPS)[number][0]>("TO_CHOICE_FROM_LIST");
  const eligible = questions.filter((q) => (STEPS.find((s) => s[0] === kind)![2] as readonly string[]).includes(q.type));
  const [field, setField] = useState("");
  const [target, setTarget] = useState("");
  const [plan, setPlan] = useState<{ changes: unknown[]; unmatched: Array<{ text: string }>; ambiguous: Array<{ text: string }>; unchanged: number } | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const action = useActionState();
  const needsTarget = kind === "TO_CHOICE_FROM_LIST" || kind === "RETARGET_LIST";
  const input = { field: field || eligible[0]?.key || "", kind, ...(needsTarget ? { targetListId: target } : {}) };

  const preview = async () => { setDone(null); const r = await action.run(() => planMigrationAction(listId, input)); if (r) setPlan(r as never); };
  const apply = async () => { const r = await action.run(() => applyMigrationAction(listId, input)); if (r && typeof r === "object") { const x = r as { changed: number; cleared: number }; setDone(`Changed ${x.changed} answer(s)${x.cleared ? `, left ${x.cleared} blank because they could not be converted` : ""}.`); setPlan(null); router.refresh(); } };

  return (
    <div className="space-y-4">
      <Field label="Change"><Select value={kind} onChange={(e) => { setKind(e.target.value as never); setPlan(null); setField(""); }}>{STEPS.map(([k, w]) => <option key={k} value={k}>{w}</option>)}</Select></Field>
      <Field label="Question"><Select value={field || eligible[0]?.key || ""} onChange={(e) => { setField(e.target.value); setPlan(null); }}>{eligible.length === 0 ? <option value=""><Tx s="No question fits this change" /></option> : eligible.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select></Field>
      {needsTarget && <Field label="Choose from"><Select value={target} onChange={(e) => { setTarget(e.target.value); setPlan(null); }}><option value=""><Tx s="Choose a list" /></option>{lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select></Field>}
      <Button type="button" variant="secondary" disabled={action.busy || eligible.length === 0 || (needsTarget && !target)} onClick={preview}><Tx s="See what would change" /></Button>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
      {done && <p className="text-sm" role="status">{done}</p>}
      {plan && (
        <div className="space-y-2 text-sm" aria-label="What would change">
          <p><Tx s="{length} answer(s) would be converted; {unchanged} have no answer; {length2} could not be converted; {length3} match more than one entry." v={{ length: plan.changes.length, unchanged: plan.unchanged, length2: plan.unmatched.length, length3: plan.ambiguous.length }} /></p>
          {plan.unmatched.slice(0, 5).map((u, i) => <p key={i} className="text-warning"><Tx s={"Not found: \"{text}\""} v={{ text: u.text }} /></p>)}
          <Button type="button" disabled={action.busy || plan.ambiguous.length > 0} onClick={apply}><Tx s="Make the change" /></Button>
        </div>
      )}
    </div>
  );
}

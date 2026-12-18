"use client";

import { useEffect, useState } from "react";
import { TRIGGER_DEFS, type Trigger } from "@donordesk/domain/contexts/records/index.js";
import { automationRunsAction, deleteAutomationAction, listAutomationsAction, saveAutomationAction } from "@/lib/actions/lists-more";
import { listPeopleForSharingAction } from "@/lib/actions/home-pins";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
type Q = { key: string; label: string; type: string };
interface Rule { id: string; name: string; active: boolean; trigger: Trigger; actions: Array<{ kind: string; to?: string; message?: string; field?: string; value?: unknown }> }

/** "When ... then ...": a trigger, and what to do. Every action goes through the same checks as a person adding an entry, and what a rule did is listed. */
export function AutomationsTool({ listId, questions }: { listId: string; questions: Q[] }) {
  const [rules, setRules] = useState<Rule[]>([]);
  const [people, setPeople] = useState<Array<{ id: string; name: string }>>([]);
  const [runs, setRuns] = useState<Record<string, Array<{ at: string; ok: boolean; note: string }>>>({});
  const [d, setD] = useState({ name: "", kind: "ENTRY_ADDED" as Trigger["kind"], field: questions[0]?.key ?? "", equals: "", dateField: questions.find((q) => q.type === "DATE")?.key ?? "", days: "2", action: "NOTIFY", to: "ENTRY_CREATOR", message: "", setField: questions[0]?.key ?? "", setValue: "" });
  const action = useActionState();
  const labels = Object.fromEntries(questions.map((q) => [q.key, q.label]));
  const reload = () => listAutomationsAction(listId).then((r) => { if (r.ok) setRules(r.value as Rule[]); });
  useEffect(() => { void reload(); void listPeopleForSharingAction().then((r) => { if (r.ok) setPeople(r.value); }); }, [listId]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = async () => {
    const trigger: Trigger = d.kind === "ANSWER_BECAME" ? { kind: d.kind, field: d.field, equals: d.equals } : d.kind === "DATE_APPROACHES" ? { kind: d.kind, dateField: d.dateField, daysBefore: Number(d.days) || 0 } : { kind: d.kind };
    const act = d.action === "NOTIFY" ? { kind: "NOTIFY", to: d.to, message: d.message } : { kind: "SET_ANSWER", field: d.setField, value: d.setValue };
    const r = await action.run(() => saveAutomationAction(listId, { name: d.name, active: true, trigger, actions: [act] }));
    if (r) { await reload(); setD({ ...d, name: "", message: "" }); }
  };
  const showRuns = async (id: string) => { const r = await automationRunsAction(listId, id); if (r.ok) setRuns((x) => ({ ...x, [id]: r.value })); };
  const sentence = (r: Rule) => `When ${TRIGGER_DEFS[r.trigger.kind].words(r.trigger, labels)}, then ${r.actions.map((a) => (a.kind === "NOTIFY" ? `tell ${a.to === "ENTRY_CREATOR" ? "the person who added it" : people.find((p) => p.id === a.to)?.name ?? "someone"}` : `set ${labels[a.field ?? ""] ?? "an answer"} to ${String(a.value)}`)).join(" and ")}`;

  return (
    <div className="space-y-4">
      {rules.length === 0 ? <p className="text-sm text-muted"><Tx s="No rules yet." /></p> : (
        <ul className="space-y-3 text-sm">{rules.map((r) => (
          <li key={r.id} className="card space-y-2 p-3">
            <p className="font-medium">{r.name}{r.active ? "" : " (off)"}</p><p>{sentence(r)}</p>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={() => showRuns(r.id)}><Tx s="What it did" /></Button>
              <Button type="button" size="sm" variant="ghost" onClick={async () => { await deleteAutomationAction(listId, r.id); await reload(); }}><Tx s="Remove" /></Button>
            </div>
            {runs[r.id] && (runs[r.id]!.length === 0 ? <p className="text-muted"><Tx s="It has not run yet." /></p> : <ul className="space-y-1">{runs[r.id]!.slice(0, 8).map((x, i) => <li key={i} className={x.ok ? "" : "text-danger"}>{new Date(x.at).toLocaleString()}: {x.note}</li>)}</ul>)}
          </li>
        ))}</ul>
      )}
      <fieldset className="card space-y-3 p-3 text-sm"><legend className="px-1 font-medium"><Tx s="Add a rule" /></legend>
        <Field label="Name"><Input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
        <Field label="When"><Select value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as Trigger["kind"] })}>
          <option value="ENTRY_ADDED"><Tx s="an entry is added" /></option><option value="ENTRY_CHANGED"><Tx s="an entry is changed" /></option><option value="ANSWER_BECAME"><Tx s="an answer becomes…" /></option><option value="ENTRY_RETIRED"><Tx s="an entry is retired" /></option><option value="DATE_APPROACHES"><Tx s="a date is coming" /></option>
        </Select></Field>
        {d.kind === "ANSWER_BECAME" && <div className="grid gap-3 sm:grid-cols-2"><Select aria-label="Question" value={d.field} onChange={(e) => setD({ ...d, field: e.target.value })}>{questions.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select><Input aria-label="Becomes" value={d.equals} onChange={(e) => setD({ ...d, equals: e.target.value })} placeholder="the answer" /></div>}
        {d.kind === "DATE_APPROACHES" && <div className="grid gap-3 sm:grid-cols-2"><Select aria-label="Date question" value={d.dateField} onChange={(e) => setD({ ...d, dateField: e.target.value })}>{questions.filter((q) => q.type === "DATE").map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select><Input aria-label="Days before" value={d.days} onChange={(e) => setD({ ...d, days: e.target.value })} placeholder="days before" /></div>}
        <Field label="Then"><Select value={d.action} onChange={(e) => setD({ ...d, action: e.target.value })}><option value="NOTIFY"><Tx s="tell someone" /></option><option value="SET_ANSWER"><Tx s="fill in an answer" /></option></Select></Field>
        {d.action === "NOTIFY" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select aria-label="Tell" value={d.to} onChange={(e) => setD({ ...d, to: e.target.value })}><option value="ENTRY_CREATOR"><Tx s="The person who added the entry" /></option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
            <Input aria-label="Message" value={d.message} onChange={(e) => setD({ ...d, message: e.target.value })} placeholder="Words; {Question} puts in an answer" />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2"><Select aria-label="Question to fill" value={d.setField} onChange={(e) => setD({ ...d, setField: e.target.value })}>{questions.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select><Input aria-label="Answer" value={d.setValue} onChange={(e) => setD({ ...d, setValue: e.target.value })} placeholder="the answer" /></div>
        )}
        <Button type="button" disabled={action.busy} onClick={add}><Tx s="Add the rule" /></Button>
      </fieldset>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </div>
  );
}

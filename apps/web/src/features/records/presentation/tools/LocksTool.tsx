"use client";

import { useEffect, useState } from "react";
import { LOCK_KINDS, type EntryLock } from "@donordesk/domain/contexts/records/index.js";
import { getLocksAction, saveLocksAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
type Q = { key: string; label: string; type: string };

/** Close a period or close by an answer ("Status is Closed"). A closed entry can be changed only by a reviewer, who can reopen it. */
export function LocksTool({ listId, questions }: { listId: string; questions: Q[] }) {
  const dates = questions.filter((q) => q.type === "DATE");
  const [locks, setLocks] = useState<EntryLock[]>([]);
  const [d, setD] = useState({ kind: "DATE_RANGE" as EntryLock["kind"], dateField: dates[0]?.key ?? "", from: "", to: "", field: questions[0]?.key ?? "", equals: "", reason: "" });
  const action = useActionState();
  const labels = Object.fromEntries(questions.map((q) => [q.key, q.label]));
  useEffect(() => { void getLocksAction(listId).then((r) => { if (r.ok) setLocks(r.value as EntryLock[]); }); }, [listId]);
  const save = async (next: ReadonlyArray<Omit<EntryLock, "id"> & { id?: string }>) => { const r = await action.run(() => saveLocksAction(listId, { locks: next })); if (r) setLocks(r as EntryLock[]); };
  const add = () => save([...locks, d.kind === "ANSWER_IS" ? { kind: d.kind, active: true, field: d.field, equals: d.equals, reason: d.reason } : { kind: d.kind, active: true, dateField: d.dateField, ...(d.from ? { from: d.from } : {}), ...(d.to ? { to: d.to } : {}), reason: d.reason }]);

  return (
    <div className="space-y-4">
      {locks.length === 0 ? <p className="text-sm text-muted"><Tx s="Nothing is closed." /></p> : (
        <ul className="space-y-2 text-sm">{locks.map((l, i) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-2">
            <span>{LOCK_KINDS[l.kind].sentence(l, labels)}: {l.reason}{l.active ? "" : " (reopened)"}</span>
            <span className="flex gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={() => save(locks.map((x, j) => (j === i ? { ...x, active: !x.active } : x)))}>{l.active ? "Reopen" : "Close again"}</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => save(locks.filter((_, j) => j !== i))}><Tx s="Remove" /></Button>
            </span>
          </li>
        ))}</ul>
      )}
      <fieldset className="card space-y-3 p-3 text-sm"><legend className="px-1 font-medium"><Tx s="Close entries" /></legend>
        <Select aria-label="What to close" value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as EntryLock["kind"] })}>
          <option value="DATE_RANGE"><Tx s="Entries from a period" /></option><option value="UNTIL_DATE"><Tx s="Entries up to a day" /></option><option value="ANSWER_IS"><Tx s="Entries where an answer is…" /></option>
        </Select>
        {d.kind === "ANSWER_IS" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Question"><Select value={d.field} onChange={(e) => setD({ ...d, field: e.target.value })}>{questions.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select></Field>
            <Field label="Answer that closes it"><Input value={d.equals} onChange={(e) => setD({ ...d, equals: e.target.value })} /></Field>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Date question"><Select value={d.dateField} onChange={(e) => setD({ ...d, dateField: e.target.value })}>{dates.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select></Field>
            {d.kind === "DATE_RANGE" && <Field label="From (YYYY-MM-DD)"><Input value={d.from} onChange={(e) => setD({ ...d, from: e.target.value })} /></Field>}
            <Field label={d.kind === "DATE_RANGE" ? "To (YYYY-MM-DD)" : "Up to and including (YYYY-MM-DD)"}><Input value={d.to} onChange={(e) => setD({ ...d, to: e.target.value })} /></Field>
          </div>
        )}
        <Field label="Why is it closed?"><Input value={d.reason} onChange={(e) => setD({ ...d, reason: e.target.value })} placeholder="March has been checked" /></Field>
        <Button type="button" disabled={action.busy} onClick={add}><Tx s="Close" /></Button>
      </fieldset>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </div>
  );
}

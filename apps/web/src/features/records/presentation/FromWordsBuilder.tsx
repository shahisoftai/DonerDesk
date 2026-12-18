"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createListAction } from "@/lib/actions/lists";
import { proposeFromWordsAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";

import { Tx } from "@/components/i18n/Tx";
interface Question { key: string; label: string; type: string; list?: string; options?: Array<{ label: string }> }
interface Proposed { name: string; noun?: string; fields: Question[]; displayFields: string[]; samples: Record<string, string[]>; skipped: string[] }
type Outcome = { available: false; reason: string } | { available: true; truncated: boolean; lists: Proposed[]; dropped: { lists: number; questions: number } };
const KIND: Record<string, string> = { TEXT: "Text", NUMBER: "Number", DATE: "Date", YES_NO: "Yes / No", SELECT: "Choice", MULTI_SELECT: "Choices", PLACE: "Place", REFERENCE: "Choose from a list" };

/**
 * "Describe what you track": a few sentences, and the AI proposes lists and questions. Each one is shown beside the words of yours it came from;
 * anything your words do not support is dropped. Nothing is made until you press the button, and you can change every list afterwards.
 */
export function FromWordsBuilder() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const action = useActionState();

  const suggest = async () => { setOutcome(null); const r = await action.run(() => proposeFromWordsAction({ text })); if (r) setOutcome(r as Outcome); };
  const make = async () => {
    if (!outcome?.available) return;
    const ids: Record<string, string> = {};
    for (const l of outcome.lists) {
      const fields = l.fields.map(({ list, ...f }) => (list ? { ...f, list: ids[list] ?? list } : f));
      const r = await action.run(() => createListAction({ name: l.name, ...(l.noun ? { noun: l.noun } : {}), definition: { fields }, displayFields: l.displayFields }));
      if (!r || typeof r !== "object") return;
      ids[l.name] = (r as { id: string }).id;
    }
    router.push("/lists"); router.refresh();
  };

  return (
    <section className="space-y-4" aria-label="Describe what you track">
      <h2 className="section-title"><Tx s="Or describe what you track" /></h2>
      <Field label="In your own words" description="For example: I visit about 40 clinics every month and note whether the pharmacy had stock. I also keep a list of the clinics with their district."><Textarea rows={5} value={text} maxLength={8000} onChange={(e) => { setText(e.target.value); setOutcome(null); }} /></Field>
      <Button type="button" variant="secondary" disabled={text.trim().length < 30 || action.busy} onClick={suggest}>{action.busy && !outcome ? "Reading…" : "Suggest lists"}</Button>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
      {outcome && !outcome.available && <p className="text-sm" role="status">{outcome.reason}</p>}
      {outcome?.available && (
        <div className="space-y-4" aria-label="Proposed lists">
          {outcome.lists.length === 0 && <p className="text-sm text-muted"><Tx s="Nothing could be proposed from these words. Add a little more detail about the things you keep track of." /></p>}
          {outcome.lists.map((l) => (
            <div key={l.name} className="card space-y-2 p-3 text-sm">
              <p className="font-semibold">{l.name}</p>
              <ul className="space-y-1">{l.fields.map((f) => <li key={f.key}><strong>{f.label}</strong> — {KIND[f.type] ?? f.type}{f.list ? ` (${f.list})` : ""}{f.options?.length ? `: ${f.options.map((o) => o.label).join(", ")}` : ""}{l.samples[f.key]?.[0] ? <span className="text-muted"> — from "{l.samples[f.key]![0]}"</span> : null}</li>)}</ul>
              {l.skipped.map((s) => <p key={s} className="text-warning">{s}</p>)}
            </div>
          ))}
          {outcome.dropped.questions + outcome.dropped.lists > 0 && <p className="text-xs text-muted">{outcome.dropped.questions + outcome.dropped.lists} suggestion(s) were left out because your words do not support them.</p>}
          {outcome.truncated && <p className="text-xs text-warning"><Tx s="Only the first part of your description was read." /></p>}
          {outcome.lists.length > 0 && <Button type="button" disabled={action.busy} onClick={make}>Make {outcome.lists.length === 1 ? "this list" : "these lists"}</Button>}
        </div>
      )}
    </section>
  );
}

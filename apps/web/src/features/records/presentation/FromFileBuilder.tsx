"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createListAction } from "@/lib/actions/lists";
import { proposeFromSheetAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

import { Tx } from "@/components/i18n/Tx";
interface Proposal { name: string; fields: Array<{ key: string; label: string; type: string }>; noRepeats: Array<{ id: string; fields: string[] }>; displayFields: string[]; suggestions: Array<{ id: string; sentence: string }>; samples: Record<string, string[]>; skipped: string[] }
const KIND: Record<string, string> = { TEXT: "Text", NUMBER: "Number", DATE: "Date", SELECT: "Choice", YES_NO: "Yes / No" };

/** Start from a spreadsheet: its headings become questions, with what was read shown beside each. Nothing is made until you say so; suggestions are ticked by you. */
export function FromFileBuilder() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [accepted, setAccepted] = useState<string[]>([]);
  const action = useActionState();

  const read = async () => { const r = await action.run(() => proposeFromSheetAction({ name, text })); if (r) { setProposal(r as Proposal); setAccepted([]); } };
  const make = async () => {
    if (!proposal) return;
    const design = {
      name: proposal.name, definition: { fields: proposal.fields }, displayFields: proposal.displayFields,
      ...(accepted.some((id) => id.startsWith("once_")) ? { noRepeats: proposal.noRepeats } : {}),
    };
    const r = await action.run(() => createListAction(design));
    if (r && typeof r === "object") { router.push(`/lists/${(r as { id: string }).id}/settings`); router.refresh(); }
  };

  return (
    <div className="space-y-5">
      <Field label="Name of the list" description="Plural, for example Schools."><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Paste the sheet" description="Copy the heading row and a few rows from Excel, or paste a comma separated file."><Textarea rows={8} value={text} onChange={(e) => { setText(e.target.value); setProposal(null); }} /></Field>
      <Button type="button" variant="secondary" disabled={!text.trim() || action.busy} onClick={read}><Tx s="Read the sheet" /></Button>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
      {proposal && (
        <section className="space-y-3" aria-label="What was read">
          <ul className="space-y-1 text-sm">{proposal.fields.map((f) => <li key={f.key}><strong>{f.label}</strong> — {KIND[f.type] ?? f.type}{proposal.samples[f.key]?.length ? <span className="text-muted"> (for example {proposal.samples[f.key]!.join(", ")})</span> : null}</li>)}</ul>
          {proposal.skipped.map((s) => <p key={s} className="text-sm text-warning">{s}</p>)}
          {proposal.suggestions.filter((s) => s.id.startsWith("once_")).map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={accepted.includes(s.id)} onChange={(e) => setAccepted((a) => (e.target.checked ? [...a, s.id] : a.filter((x) => x !== s.id)))} /> {s.sentence}</label>
          ))}
          <Button type="button" disabled={action.busy || !proposal.fields.length} onClick={make}><Tx s="Make this list" /></Button>
        </section>
      )}
    </div>
  );
}

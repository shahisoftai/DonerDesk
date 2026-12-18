"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FormFieldType } from "@donordesk/domain/contexts/collection/index.js";
import { createListAction, updateListAction } from "@/lib/actions/lists";
import { listImpactAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { FIELD_TYPE_ORDER, TYPE_LABEL } from "@/features/collection/domain/designer-model";
import { TYPE_DETAILS } from "@/features/collection/presentation/designer/TypeDetails";
import { SentenceRule } from "./SentenceRule";
import { addQuestion, builderProblems, designOf, newListState, removeQuestion, setQuestion, stateOfList, suggestNoun, toggleNoRepeat, type ListDesign } from "../domain/list-builder";

import { Tx } from "@/components/i18n/Tx";
/** Types a list question may be. Sections and notes belong to long forms; a list keeps to plain questions. */
const LIST_TYPES: readonly FormFieldType[] = FIELD_TYPE_ORDER.filter((t) => t !== "SECTION" && t !== "NOTE");

/**
 * Builds or changes a list (Phase 72): a name, what one entry is called, and question cards. "No repeats" is one tick per question;
 * nothing technical is shown. The same question cards as the form designer, so a person learns them once.
 */
export function ListBuilder({ list }: { list?: (ListDesign & { id: string; version: number }) | undefined }) {
  const router = useRouter();
  const [state, setState] = useState(() => (list ? stateOfList(list) : newListState()));
  const [tried, setTried] = useState(false);
  const [impact, setImpact] = useState<{ affected: number; total: number; reasons: Array<{ sentence: string; count: number }>; choices: string[]; problems: string[] } | null>(null);
  const action = useActionState();
  const problems = builderProblems(state);

  const save = async (confirmed = false) => {
    setTried(true);
    if (problems.length) return;
    const design = designOf(state);
    // A change to a list that already has entries is previewed first: how many entries would need something, and why.
    if (list && !confirmed) {
      const r = await action.run(() => listImpactAction(list.id, design.definition));
      if (r && (r as { affected: number }).affected > 0) { setImpact(r as never); return; }
    }
    const saved = list ? await action.run(() => updateListAction(list.id, { ...design, expectedVersion: list.version })) : await action.run(() => createListAction(design));
    if (saved && typeof saved === "object") { router.push(`/lists/${saved.id}`); router.refresh(); }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name of the list" description="Plural, for example Schools, Facilities or Vehicles.">
          <Input value={state.name} maxLength={120} onChange={(e) => setState((s) => ({ ...s, name: e.target.value, noun: s.noun && s.noun !== suggestNoun(s.name) ? s.noun : suggestNoun(e.target.value) }))} />
        </Field>
        <Field label="One entry is called" description="Used in sentences such as &quot;Another school already has this name&quot;.">
          <Input value={state.noun} maxLength={60} onChange={(e) => setState((s) => ({ ...s, noun: e.target.value }))} />
        </Field>
      </div>

      <ol className="space-y-4">
        {state.questions.map((q, i) => {
          const Detail = TYPE_DETAILS[q.type];
          const patch = (p: Partial<typeof q>) => setState((s) => setQuestion(s, i, { ...s.questions[i]!, ...p }));
          const saved = state.savedKeys.includes(q.key);
          return (
            <li key={i} className="card space-y-3 p-4" aria-label={`Question ${i + 1}`}>
              <div className="grid gap-3 sm:grid-cols-[1fr_16rem]">
                <Field label={`Question ${i + 1}`}><Input value={q.label} maxLength={200} onChange={(e) => patch({ label: e.target.value })} /></Field>
                <Field label="Kind of answer" description={saved ? "Fixed once entries may hold answers." : undefined}>
                  <Select value={q.type} disabled={saved} onChange={(e) => patch({ type: e.target.value as FormFieldType })}>
                    {LIST_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
                  </Select>
                </Field>
              </div>
              <SentenceRule kind="SHOW" targetLabel={q.label} earlier={state.questions.slice(0, i).map((x) => ({ key: x.key, label: x.label }))} value={q.showWhen} onChange={(v) => patch({ showWhen: v })} />
              <SentenceRule kind="REQUIRE" targetLabel={q.label} earlier={state.questions.slice(0, i).map((x) => ({ key: x.key, label: x.label }))} value={q.requiredWhen} onChange={(v) => patch({ requiredWhen: v })} />
              {Detail && <Detail draft={q} patch={patch} takenKeys={state.questions.map((x) => x.key)} earlier={state.questions.slice(0, i).filter((x) => x.type === "NUMBER" || x.type === "CALCULATED").map((x) => ({ key: x.key, label: x.label }))} />}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <label className="flex items-center gap-2 text-sm"><Checkbox checked={q.required} onChange={(e) => patch({ required: e.target.checked })} />{" "}<Tx s="Must be answered" /></label>
                {q.type !== "MULTI_REFERENCE" && q.type !== "REPEAT" && q.type !== "GRID" && q.type !== "FILE" && (
                  <label className="flex items-center gap-2 text-sm"><Checkbox checked={state.noRepeats.includes(q.key)} onChange={() => setState((s) => toggleNoRepeat(s, q.key))} /> No two {state.name.trim().toLowerCase() || "entries"} with the same answer</label>
                )}
                <label className="flex items-center gap-2 text-sm">
                  <input type="radio" name="name-question" checked={(state.nameQuestion || state.questions[0]?.key) === q.key} onChange={() => setState((s) => ({ ...s, nameQuestion: q.key }))} />
                  Names the {state.noun.trim() || "entry"}
                </label>
                {!saved && state.questions.length > 1 && <Button type="button" variant="ghost" size="sm" onClick={() => setState((s) => removeQuestion(s, i))}><Tx s="Remove" /></Button>}
              </div>
              <details className="text-sm"><summary className="cursor-pointer text-muted"><Tx s="More about this question" /></summary>
                <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <label className="flex items-center gap-2"><Checkbox checked={q.setOnce} onChange={(e) => patch({ setOnce: e.target.checked })} />{" "}<Tx s="Set once (cannot be changed after it is saved)" /></label>
                  <label className="flex items-center gap-2"><Checkbox checked={q.reviewerOnly} onChange={(e) => patch({ reviewerOnly: e.target.checked })} />{" "}<Tx s="Filled by the reviewer" /></label>
                  <label className="flex items-center gap-2"><Checkbox checked={q.hideFromEntry} onChange={(e) => patch({ hideFromEntry: e.target.checked })} />{" "}<Tx s="Kept out of the form" /></label>
                </div>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {q.type === "TEXT" && <Field label="Format" description="0 is a digit, L a letter, A a letter or digit. For example 1-00000000."><Input value={q.mask} onChange={(e) => patch({ mask: e.target.value })} /></Field>}
                  <Field label="A new entry starts with"><Input value={q.defaultValue} onChange={(e) => patch({ defaultValue: e.target.value })} /></Field>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
      <label className="flex items-center gap-2 text-sm"><Checkbox checked={state.review} onChange={(e) => setState((s) => ({ ...s, review: e.target.checked }))} />{" "}<Tx s="Entries are handed in for review before they count" /></label>
      <Button type="button" variant="secondary" onClick={() => setState(addQuestion)}><Tx s="Add a question" /></Button>

      {tried && problems.length > 0 && <ul className="space-y-1 text-sm text-danger" role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      {impact && (
        <section className="card space-y-2 p-4 text-sm" role="alert" aria-label="What this change would do">
          <p className="font-medium"><Tx s="{affected} of {total} saved entries would need something after this change:" v={{ affected: impact.affected, total: impact.total }} /></p>
          <ul className="list-disc ps-5">{impact.reasons.slice(0, 6).map((r, i) => <li key={i}>{r.sentence} ({r.count})</li>)}</ul>
          <p className="text-muted"><Tx s="The entries are not changed. They are asked for the missing answers the next time each is opened." /></p>
          <div className="flex gap-3"><Button type="button" onClick={() => { setImpact(null); void save(true); }}><Tx s="Save the change" /></Button><Button type="button" variant="ghost" onClick={() => setImpact(null)}><Tx s="Keep working" /></Button></div>
        </section>
      )}
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
      <div className="flex gap-3">
        <Button type="button" onClick={() => void save()} disabled={action.busy}>{action.busy ? "Saving…" : list ? "Save changes" : "Make the list"}</Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}><Tx s="Cancel" /></Button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FormFieldType } from "@donordesk/domain/contexts/collection/index.js";
import { createListAction, updateListAction } from "@/lib/actions/lists";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { FIELD_TYPE_ORDER, TYPE_LABEL } from "@/features/collection/domain/designer-model";
import { TYPE_DETAILS } from "@/features/collection/presentation/designer/TypeDetails";
import { addQuestion, builderProblems, designOf, newListState, removeQuestion, setQuestion, stateOfList, suggestNoun, toggleNoRepeat, type ListDesign } from "../domain/list-builder";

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
  const action = useActionState();
  const problems = builderProblems(state);

  const save = async () => {
    setTried(true);
    if (problems.length) return;
    const design = designOf(state);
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
              {Detail && <Detail draft={q} patch={patch} takenKeys={state.questions.map((x) => x.key)} earlier={state.questions.slice(0, i).filter((x) => x.type === "NUMBER" || x.type === "CALCULATED").map((x) => ({ key: x.key, label: x.label }))} />}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <label className="flex items-center gap-2 text-sm"><Checkbox checked={q.required} onChange={(e) => patch({ required: e.target.checked })} /> Must be answered</label>
                {q.type !== "MULTI_REFERENCE" && q.type !== "REPEAT" && q.type !== "GRID" && q.type !== "FILE" && (
                  <label className="flex items-center gap-2 text-sm"><Checkbox checked={state.noRepeats.includes(q.key)} onChange={() => setState((s) => toggleNoRepeat(s, q.key))} /> No two {state.name.trim().toLowerCase() || "entries"} with the same answer</label>
                )}
                <label className="flex items-center gap-2 text-sm">
                  <input type="radio" name="name-question" checked={(state.nameQuestion || state.questions[0]?.key) === q.key} onChange={() => setState((s) => ({ ...s, nameQuestion: q.key }))} />
                  Names the {state.noun.trim() || "entry"}
                </label>
                {!saved && state.questions.length > 1 && <Button type="button" variant="ghost" size="sm" onClick={() => setState((s) => removeQuestion(s, i))}>Remove</Button>}
              </div>
            </li>
          );
        })}
      </ol>
      <Button type="button" variant="secondary" onClick={() => setState(addQuestion)}>Add a question</Button>

      {tried && problems.length > 0 && <ul className="space-y-1 text-sm text-danger" role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
      <div className="flex gap-3">
        <Button type="button" onClick={save} disabled={action.busy}>{action.busy ? "Saving…" : list ? "Save changes" : "Make the list"}</Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
      </div>
    </div>
  );
}

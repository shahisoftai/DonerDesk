"use client";

import { useState } from "react";
import type { ConstraintKind, FormConstraint } from "@donordesk/domain/contexts/collection/index.js";
import { PERIOD_LABEL, noRepeatSentence, type NoRepeatDraft, type RepeatPeriodKey } from "../../domain/no-repeat-draft";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

import { Tx } from "@/components/i18n/Tx";
export type Subject = "NONE" | "FACILITY" | "PLACE";
const SUBJECT_LABEL: Record<Subject, string> = { NONE: "Nothing in particular", FACILITY: "A facility (one assessment per visit)", PLACE: "A place" };
const KIND_LABEL: Record<ConstraintKind, string> = { LTE: "is not more than", GTE: "is not less than", SUM_EQUALS: "equals the sum of", ONE_OF_REQUIRED: "at least one of these is given" };

export type { NoRepeatDraft, RepeatPeriodKey } from "../../domain/no-repeat-draft";
export { noRepeatSentence } from "../../domain/no-repeat-draft";

export interface FormSettingsValue { subject: Subject; constraints: FormConstraint[]; scoreText: string; languages: string; noRepeats: NoRepeatDraft[] }

/**
 * What a form is about, the rules across answers (functional beds not above sanctioned beds), how it scores, and the languages its wording
 * exists in. The score is edited as its rules (a kit supplies them); a mistake is named when the form is saved.
 */
export function FormSettings({ value, onChange, questions, dates = [], locked = false }: { value: FormSettingsValue; onChange(v: FormSettingsValue): void; questions: Array<{ key: string; label: string }>; dates?: Array<{ key: string; label: string }>; locked?: boolean }) {
  const [open, setOpen] = useState(value.subject !== "NONE" || value.constraints.length > 0 || value.scoreText.trim() !== "" || value.languages.trim() !== "" || value.noRepeats.length > 0);
  const patch = (p: Partial<FormSettingsValue>) => onChange({ ...value, ...p });
  const label = (k: string) => questions.find((q) => q.key === k)?.label || k;
  const setRule = (i: number, rule: FormConstraint) => patch({ constraints: value.constraints.map((c, j) => (j === i ? rule : c)) });
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
      <summary className="cursor-pointer text-base font-semibold"><Tx s="Assessment settings (facility forms, rules, score, languages)" /></summary>
      <div className="mt-3 space-y-5">
        <Field label="What one record is about" description="A facility form is filled once per facility visit, can be given to assessors, and keeps the visits apart so they can be compared.">
          <Select value={value.subject} onChange={(e) => patch({ subject: e.target.value as Subject })}>{(Object.keys(SUBJECT_LABEL) as Subject[]).map((s) => <option key={s} value={s}>{SUBJECT_LABEL[s]}</option>)}</Select>
        </Field>

        <div className="space-y-2">
          <p className="text-sm font-medium"><Tx s="Rules across answers" /></p>
          {value.constraints.map((c, i) => (
            <div key={i} className="grid gap-2 rounded-md border border-slate-200 p-2 sm:grid-cols-[2fr_1.5fr_2fr_auto] dark:border-slate-700">
              <Select aria-label={`Rule ${i + 1}: first question`} value={c.fields[0] ?? ""} onChange={(e) => setRule(i, { ...c, fields: [e.target.value, ...c.fields.slice(1)] })}>{questions.map((q) => <option key={q.key} value={q.key}>{label(q.key)}</option>)}</Select>
              <Select aria-label={`Rule ${i + 1}: kind`} value={c.kind} onChange={(e) => setRule(i, { ...c, kind: e.target.value as ConstraintKind })}>{(Object.keys(KIND_LABEL) as ConstraintKind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</Select>
              <Input aria-label={`Rule ${i + 1}: other questions (keys, separated by commas)`} placeholder="keys of the other questions, comma separated" value={c.fields.slice(1).join(", ")} onChange={(e) => setRule(i, { ...c, fields: [c.fields[0] ?? "", ...e.target.value.split(",").map((s) => s.trim()).filter(Boolean)] })} />
              <Button variant="secondary" onClick={() => patch({ constraints: value.constraints.filter((_, j) => j !== i) })} aria-label={`Remove rule ${i + 1}`}><Tx s="Remove" /></Button>
            </div>
          ))}
          <Button variant="secondary" onClick={() => patch({ constraints: [...value.constraints, { kind: "LTE", fields: [questions[0]?.key ?? "", questions[1]?.key ?? ""] }] })} disabled={questions.length < 2}><Tx s="Add a rule" /></Button>
        </div>

        <div className="space-y-2" data-testid="no-repeats">
          <p className="text-sm font-medium"><Tx s="No repeats" /></p>
          <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Refuse a record that has the same answers as one already sent, for example one visit per facility per month. It is checked for every way a record arrives, and a rejected record no longer counts." /></p>
          {value.noRepeats.map((r, i) => (
            <div key={r.id} className="space-y-2 rounded-md border border-slate-200 p-2 dark:border-slate-700">
              <div className="grid gap-2 sm:grid-cols-[2fr_1.5fr_1fr_auto]">
                <Input aria-label={`No repeats ${i + 1}: questions (keys, separated by commas)`} placeholder="keys of the questions, comma separated" value={r.fields.join(", ")} disabled={locked} onChange={(e) => patch({ noRepeats: value.noRepeats.map((x, j) => (j === i ? { ...x, fields: e.target.value.split(",").map((k) => k.trim()).filter(Boolean) } : x)) })} />
                <Select aria-label={`No repeats ${i + 1}: date question`} value={r.dateField} disabled={locked} onChange={(e) => patch({ noRepeats: value.noRepeats.map((x, j) => (j === i ? { ...x, dateField: e.target.value, period: e.target.value ? x.period || "MONTH" : "" } : x)) })}>
                  <option value=""><Tx s="Any time" /></option>
                  {dates.map((q) => <option key={q.key} value={q.key}>{q.label || q.key}</option>)}
                </Select>
                <Select aria-label={`No repeats ${i + 1}: period`} value={r.period} disabled={locked || !r.dateField} onChange={(e) => patch({ noRepeats: value.noRepeats.map((x, j) => (j === i ? { ...x, period: e.target.value as RepeatPeriodKey } : x)) })}>
                  {(Object.keys(PERIOD_LABEL) as Array<Exclude<RepeatPeriodKey, "">>).map((p) => <option key={p} value={p}>per {PERIOD_LABEL[p]}</option>)}
                </Select>
                <Button variant="secondary" disabled={locked} onClick={() => patch({ noRepeats: value.noRepeats.filter((_, j) => j !== i) })} aria-label={`Remove no repeats ${i + 1}`}><Tx s="Remove" /></Button>
              </div>
              <p className="text-sm" data-testid={`no-repeats-sentence-${i}`}>{noRepeatSentence(r, label)}</p>
            </div>
          ))}
          <Button variant="secondary" disabled={locked || questions.length === 0 || value.noRepeats.length >= 5} onClick={() => patch({ noRepeats: [...value.noRepeats, { id: `once_${value.noRepeats.length + 1}_${Math.random().toString(36).slice(2, 6)}`, fields: [questions[0]?.key ?? ""], dateField: "", period: "" }] })}><Tx s="Add a no-repeats rule" /></Button>
        </div>

        <Field label="Score rules (advanced)" description="How answers become a score: sections, items with points per answer, and bands. A ready-made form comes with its own. Leave empty for no score.">
          <Textarea rows={6} value={value.scoreText} onChange={(e) => patch({ scoreText: e.target.value })} className="font-mono text-xs" spellCheck={false} />
        </Field>

        <Field label="Languages this form has wording for" description="Language codes separated by commas, for example ur, fr, es. Add the wording for each language in the table below.">
          <Input value={value.languages} onChange={(e) => patch({ languages: e.target.value })} placeholder="ur, fr" />
        </Field>
      </div>
    </details>
  );
}

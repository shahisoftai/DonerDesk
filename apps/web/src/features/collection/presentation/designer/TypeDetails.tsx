"use client";

import type { FormFieldType } from "@donordesk/domain/contexts/collection/index.js";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useEffect, useState } from "react";
import { getListAction, listListsAction } from "@/lib/actions/lists";
import { CHILD_TYPES, COLUMN_LABEL, COLUMN_TYPES, TYPE_LABEL, newChild, newColumn, type Draft } from "../../domain/designer-model";

import { Tx } from "@/components/i18n/Tx";
interface DetailProps { draft: Draft; patch(p: Partial<Draft>): void; takenKeys: string[]; /** The questions before this one that hold a figure, for a formula to name. */ earlier: Array<{ key: string; label: string }>; /** The earlier "choose from a list" questions, for a copied answer. */ references?: Array<{ key: string; label: string; list: string }> }

const Choices = ({ draft, patch }: DetailProps) => <Field label="Choices, one per line"><Textarea rows={3} value={draft.optionsText} onChange={(e) => patch({ optionsText: e.target.value })} /></Field>;

const Range = ({ draft, patch }: DetailProps) => (
  <div className="mt-2 grid grid-cols-2 gap-3">
    <Field label="What it counts (optional)" description='For example "children" or "kg". Shown beside the box and in tables; never converted.'><Input value={draft.unit} maxLength={30} onChange={(e) => patch({ unit: e.target.value })} /></Field>
    <div />
    <Field label="Smallest allowed (optional)"><Input inputMode="decimal" value={draft.min} onChange={(e) => patch({ min: e.target.value })} /></Field>
    <Field label="Largest allowed (optional)"><Input inputMode="decimal" value={draft.max} onChange={(e) => patch({ max: e.target.value })} /></Field>
  </div>
);

const Table = ({ draft, patch, takenKeys }: DetailProps) => (
  <div className="mt-2 space-y-3">
    <Field label="Rows, one per line" description="Each line is one item to answer, for example a room or a service."><Textarea rows={5} value={draft.rowsText} onChange={(e) => patch({ rowsText: e.target.value })} /></Field>
    <div className="space-y-2">
      <p className="text-sm font-medium"><Tx s="Columns" /></p>
      {draft.columns.map((c, i) => {
        const set = (p: Partial<typeof c>) => patch({ columns: draft.columns.map((x, j) => (j === i ? { ...x, ...p } : x)) });
        return (
          <div key={c.key} className="grid gap-2 rounded-md border border-slate-200 p-2 sm:grid-cols-[2fr_1fr_auto] dark:border-slate-700">
            <Input aria-label={`Column ${i + 1} name`} placeholder="Column name" value={c.label} onChange={(e) => set({ label: e.target.value })} />
            <Select aria-label={`Column ${i + 1} type`} value={c.type} onChange={(e) => set({ type: e.target.value as typeof c.type })}>{COLUMN_TYPES.map((t) => <option key={t} value={t}>{COLUMN_LABEL[t]}</option>)}</Select>
            <Button variant="secondary" onClick={() => patch({ columns: draft.columns.filter((_, j) => j !== i) })} aria-label={`Remove column ${i + 1}`}><Tx s="Remove" /></Button>
            {c.type === "SELECT" && <div className="sm:col-span-3"><Textarea rows={2} aria-label={`Column ${i + 1} choices`} placeholder="Choices, one per line" value={c.optionsText} onChange={(e) => set({ optionsText: e.target.value })} /></div>}
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={c.required} onChange={(e) => set({ required: e.target.checked })} />{" "}<Tx s="Required" /></label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={c.allowNotApplicable} onChange={(e) => set({ allowNotApplicable: e.target.checked })} />{" "}<Tx s={"Can be \"not applicable\""} /></label>
          </div>
        );
      })}
      <Button variant="secondary" onClick={() => patch({ columns: [...draft.columns, newColumn([...takenKeys, ...draft.columns.map((c) => c.key)])] })}><Tx s="Add a column" /></Button>
    </div>
  </div>
);

const Repeat = ({ draft, patch }: DetailProps) => (
  <div className="mt-2 space-y-3">
    <div className="grid gap-3 sm:grid-cols-3">
      <Field label="What one row is called"><Input value={draft.rowLabel} placeholder="Block, ward, person…" onChange={(e) => patch({ rowLabel: e.target.value })} maxLength={60} /></Field>
      <Field label="Fewest rows"><Input inputMode="numeric" value={draft.minRows} onChange={(e) => patch({ minRows: e.target.value })} /></Field>
      <Field label="Most rows"><Input inputMode="numeric" value={draft.maxRows} onChange={(e) => patch({ maxRows: e.target.value })} /></Field>
    </div>
    <div className="space-y-2">
      <p className="text-sm font-medium"><Tx s="Questions asked for every row" /></p>
      {draft.children.map((c, i) => {
        const set = (p: Partial<typeof c>) => patch({ children: draft.children.map((x, j) => (j === i ? { ...x, ...p } : x)) });
        return (
          <div key={c.key} className="grid gap-2 rounded-md border border-slate-200 p-2 sm:grid-cols-[2fr_1fr_auto] dark:border-slate-700">
            <Input aria-label={`Row question ${i + 1}`} placeholder="Question" value={c.label} onChange={(e) => set({ label: e.target.value })} />
            <Select aria-label={`Row question ${i + 1} type`} value={c.type} onChange={(e) => set({ type: e.target.value as FormFieldType })}>{CHILD_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</Select>
            <Button variant="secondary" onClick={() => patch({ children: draft.children.filter((_, j) => j !== i) })} aria-label={`Remove row question ${i + 1}`}><Tx s="Remove" /></Button>
            {(c.type === "SELECT" || c.type === "MULTI_SELECT") && <div className="sm:col-span-3"><Textarea rows={2} aria-label={`Row question ${i + 1} choices`} placeholder="Choices, one per line" value={c.optionsText} onChange={(e) => set({ optionsText: e.target.value })} /></div>}
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={c.required} onChange={(e) => set({ required: e.target.checked })} />{" "}<Tx s="Required" /></label>
          </div>
        );
      })}
      <Button variant="secondary" onClick={() => patch({ children: [...draft.children, newChild(draft.children.map((c) => c.key))] })}><Tx s="Add a question to the row" /></Button>
    </div>
  </div>
);

const Calculated = ({ draft, patch, earlier }: DetailProps) => (
  <div className="mt-2 space-y-2">
    <div className="grid gap-3 sm:grid-cols-[3fr_1fr]">
      <Field label="Formula" description="Name earlier questions by their key (shown under each question), with + − * / and brackets, for example q3 / q2 * 100. sum(table.*.column) adds a column of a table or repeat.">
        <Input value={draft.formula} onChange={(e) => patch({ formula: e.target.value })} maxLength={400} />
      </Field>
      <Field label="Decimals"><Input inputMode="numeric" value={draft.decimals} onChange={(e) => patch({ decimals: e.target.value })} /></Field>
    </div>
    {earlier.length > 0 && (
      <label className="flex items-center gap-2 text-sm"><Tx s="Add a question to the formula:" /><Select aria-label="Add a question to the formula" value="" onChange={(e) => e.target.value && patch({ formula: `${draft.formula}${draft.formula && !draft.formula.endsWith(" ") ? " " : ""}${e.target.value}` })}>
          <option value=""><Tx s="Choose…" /></option>
          {earlier.map((q) => <option key={q.key} value={q.key}>{q.label || q.key} ({q.key})</option>)}
        </Select>
      </label>
    )}
  </div>
);

const Signature = ({ draft, patch }: DetailProps) => <Field label="Who signs"><Input value={draft.signer} onChange={(e) => patch({ signer: e.target.value })} placeholder="Medical Superintendent" maxLength={120} /></Field>;

/** "Choose from a list": which of the organisation's lists, and for several, the most that may be chosen. */
const ListPick = ({ draft, patch }: DetailProps) => {
  const [lists, setLists] = useState<Array<{ id: string; name: string }> | null>(null);
  useEffect(() => { let live = true; void listListsAction().then((r) => { if (live) setLists(r.ok ? r.value.map((l) => ({ id: l.id, name: l.name })) : []); }); return () => { live = false; }; }, []);
  const fixed = !!draft.original?.list;
  return (
    <div className="mt-2 space-y-3">
      <Field label="Choose from" description={fixed ? "The list cannot be changed here once the question is saved; a guided change will move its answers." : "The organisation's lists, under Lists in the side menu."}>
        <Select value={draft.list} disabled={fixed} onChange={(e) => patch({ list: e.target.value })}>
          <option value="">{lists === null ? "Loading lists…" : lists.length ? "Choose a list" : "No lists yet"}</option>
          {(lists ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </Select>
      </Field>
      {draft.type === "MULTI_REFERENCE" && <Field label="The most that may be chosen (optional)"><Input inputMode="numeric" value={draft.maxChoices} onChange={(e) => patch({ maxChoices: e.target.value })} /></Field>}
    </div>
  );
};

/** The extra settings each question type has. A type with none is `null`; the table is typed over every type, so a new type must say. */
/** A position that must be accurate to some metres (Phase 73.3). Without a limit any reading is accepted, as before. */
const GpsDetails = ({ draft, patch }: DetailProps) => (
  <div className="mt-2 grid gap-3 sm:grid-cols-2">
    <Field label="Least exact position accepted, in metres (optional)" description="Leave empty to accept any reading. With a limit the phone keeps looking until it is accurate enough."><Input inputMode="numeric" value={draft.maxAccuracyM} onChange={(e) => patch({ maxAccuracyM: e.target.value })} /></Field>
    {draft.maxAccuracyM.trim() !== "" && <label className="flex items-center gap-2 text-sm self-end"><Checkbox checked={draft.allowTyped} onChange={(e) => patch({ allowTyped: e.target.checked })} />{" "}<Tx s="Accept a typed position or the best reading so far (kept as such)" /></label>}
  </div>
);

/** The number the system gives each record when it is sent (Phase 74.5). */
const SerialDetails = ({ draft, patch }: DetailProps) => (
  <div className="mt-2 grid gap-3 sm:grid-cols-2">
    <Field label="Text before the number (optional)" description='For example "VIS-". The number is given when the record is sent, so two people never get the same one.'><Input value={draft.serialPrefix} maxLength={20} onChange={(e) => patch({ serialPrefix: e.target.value })} /></Field>
    <Field label="Digits in the number (optional)" description="Padded with zeros. Default 6."><Input inputMode="numeric" value={draft.serialDigits} onChange={(e) => patch({ serialDigits: e.target.value })} /></Field>
  </div>
);

/** Which fact about the record the system writes. */
const MetadataDetails = ({ draft, patch }: DetailProps) => (
  <Field label="Which fact" description="The system writes it; nobody types it. A record sent from a link has no person, so it stays empty.">
    <Select value={draft.metadata} onChange={(e) => patch({ metadata: e.target.value as Draft["metadata"] })}>
      <option value=""><Tx s="Choose one" /></option>
      <option value="ADDED_BY"><Tx s="Who added the record" /></option>
      <option value="LAST_CHANGED_BY"><Tx s="Who last reviewed it" /></option>
    </Select>
  </Field>
);

const BarcodeDetails = ({ draft, patch }: DetailProps) => (
  <Field label="How the code must look (optional)" description="0 a digit, L a letter, A a letter or digit, anything else as written. The camera is used where the phone can scan; the code can always be typed.">
    <Input value={draft.mask} onChange={(e) => patch({ mask: e.target.value })} maxLength={60} />
  </Field>
);

/** A read-only answer copied from the entry picked in an earlier "choose from a list" question; stored as it was on the day of the visit. */
const LookupDetails = ({ draft, patch, references }: DetailProps) => {
  const source = (references ?? []).find((r) => r.key === draft.lookupFrom);
  const [fields, setFields] = useState<Array<{ key: string; label: string }>>([]);
  useEffect(() => {
    let live = true;
    if (!source?.list) { setFields([]); return; }
    void getListAction(source.list).then((r) => { if (live) setFields(r.ok ? r.value.definition.fields.map((f) => ({ key: String(f.key), label: String(f.label ?? f.key) })) : []); });
    return () => { live = false; };
  }, [source?.list]);
  return (
    <div className="mt-2 grid gap-3 sm:grid-cols-2">
      <Field label="Copy from the entry chosen in" description={(references ?? []).length ? undefined : 'Add a "Choose from a list" question above this one first.'}>
        <Select value={draft.lookupFrom} onChange={(e) => patch({ lookupFrom: e.target.value, lookupField: "" })}>
          <option value=""><Tx s="Choose a question" /></option>
          {(references ?? []).map((r) => <option key={r.key} value={r.key}>{r.label || r.key}</option>)}
        </Select>
      </Field>
      <Field label="Which answer to copy">
        <Select value={draft.lookupField} disabled={!source} onChange={(e) => patch({ lookupField: e.target.value })}>
          <option value="">{source ? "Choose an answer" : "Choose a question first"}</option>
          {fields.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
        </Select>
      </Field>
    </div>
  );
};

export const TYPE_DETAILS: Readonly<Record<FormFieldType, ((p: DetailProps) => React.ReactNode) | null>> = {
  NUMBER: Range, TEXT: null, DATE: null, SELECT: Choices, MULTI_SELECT: Choices, YES_NO: null, PLACE: null, GPS: GpsDetails, FILE: null,
  SIGNATURE: Signature, SECTION: null, NOTE: null, GRID: Table, REPEAT: Repeat, CALCULATED: Calculated,
  REFERENCE: ListPick, MULTI_REFERENCE: ListPick, LOOKED_UP: LookupDetails, BARCODE: BarcodeDetails,
  AUDIO: null, WEEK: null, FORTNIGHT: null, MONTH: null, USER: null, SERIAL_NUMBER: SerialDetails, METADATA: MetadataDetails,
};

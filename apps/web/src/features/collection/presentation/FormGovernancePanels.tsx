"use client";

import { useEffect, useState } from "react";
import { fieldRuleSentence, type FieldAccessRule } from "@donordesk/domain/contexts/collection/index.js";
import { importFromApiAction, type ApiImportView, findFormDuplicatesAction, getFormRecordHistoryAction, listMemberParametersAction, mergeFormRecordsAction, removeMemberParameterAction, setFormAccessAction, setFormAutomationsAction, setFormLocksAction, setMemberParameterAction } from "@/lib/actions/assessments";
import { listPeopleForSharingAction } from "@/lib/actions/home-pins";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ROLES, ROLE_LABEL, type Rule } from "./FormAccessPanel";

import { Tx } from "@/components/i18n/Tx";
type Question = { key: string; label: string };
/** A closed period as the form stores it (the domain's shape; written here because the lists module is not imported by browser code). */
type EntryLock = { id: string; kind: "DATE_RANGE" | "UNTIL_DATE" | "ANSWER_IS"; active: boolean; dateField?: string; from?: string; to?: string; field?: string; equals?: string; reason: string };
const frame = "space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-700";
const newId = (p: string) => `${p}_${Math.random().toString(36).slice(2, 8)}`;

function SaveRow({ onSave, busy, saved, error }: { onSave(): void; busy: boolean; saved: boolean; error: string | null | undefined }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={onSave} pending={busy}><Tx s="Save" /></Button>
      {saved && <span role="status" className="text-sm text-emerald-700 dark:text-emerald-300"><Tx s="Saved." /></span>}
      {error && <span role="alert" className="text-sm text-danger-600">{error}</span>}
    </div>
  );
}

/** Which questions a role may see or change (Phase 74.1). With no rule every role sees and changes every question. */
export function FieldAccessPanel({ formId, rules: initial, recordRules, questions }: { formId: string; rules: FieldAccessRule[]; recordRules: Rule[]; questions: Question[] }) {
  const [rules, setRules] = useState<FieldAccessRule[]>(initial);
  const [saved, setSaved] = useState(false);
  const act = useActionState();
  const labels = Object.fromEntries(questions.map((q) => [q.key, q.label || q.key]));
  const set = (i: number, p: Partial<FieldAccessRule>) => { setSaved(false); setRules((l) => l.map((r, j) => (j === i ? { ...r, ...p } : r))); };
  async function save() { const r = await act.run(() => setFormAccessAction(formId, { rules: recordRules, fieldRules: rules })); if (r) setSaved(true); }
  return (
    <section className={frame} data-testid="field-access">
      <h2 className="text-base font-semibold"><Tx s="Who can see or change which questions" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{rules.length === 0 ? "No rule is set, so every role sees and changes every question." : "A question a role may not see is left out for them everywhere: tables, files, charts and messages. A calculated question built from one is left out too. Administrators are never held to a rule."}</p>
      {rules.map((r, i) => (
        <div key={r.id} className="space-y-2 rounded-md border border-slate-200 p-3 dark:border-slate-700">
          <fieldset className="flex flex-wrap gap-3">
            <legend className="sr-only">Who question rule {i + 1} is for (none ticked means everyone)</legend>
            {ROLES.map((role) => (
              <label key={role} className="flex items-center gap-2 text-sm"><Checkbox checked={r.roles.includes(role)} onChange={(e) => set(i, { roles: e.target.checked ? [...r.roles, role] : r.roles.filter((x) => x !== role) })} /> {ROLE_LABEL[role]}</label>
            ))}
          </fieldset>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Select aria-label={`Question rule ${i + 1}: see or change`} value={r.op} onChange={(e) => set(i, { op: e.target.value as FieldAccessRule["op"] })}><option value="VIEW"><Tx s="May see" /></option><option value="EDIT"><Tx s="May change" /></option></Select>
            <Select aria-label={`Question rule ${i + 1}: which questions`} value={r.mode} onChange={(e) => set(i, { mode: e.target.value as FieldAccessRule["mode"] })}><option value="ALL_EXCEPT"><Tx s="Every question except…" /></option><option value="ONLY"><Tx s="Only these questions…" /></option></Select>
            <Button variant="secondary" onClick={() => { setSaved(false); setRules((l) => l.filter((_, j) => j !== i)); }} aria-label={`Remove question rule ${i + 1}`}><Tx s="Remove" /></Button>
          </div>
          <fieldset className="flex flex-wrap gap-3">
            <legend className="sr-only">The questions of question rule {i + 1}</legend>
            {questions.map((q) => (
              <label key={q.key} className="flex items-center gap-2 text-sm"><Checkbox checked={r.fields.includes(q.key)} onChange={(e) => set(i, { fields: e.target.checked ? [...r.fields, q.key] : r.fields.filter((x) => x !== q.key) })} /> {q.label || q.key}</label>
            ))}
          </fieldset>
          <p className="text-sm" data-testid={`field-sentence-${i}`}>{fieldRuleSentence(r, labels)}.</p>
        </div>
      ))}
      <Button variant="secondary" disabled={rules.length >= 20} onClick={() => { setSaved(false); setRules((l) => [...l, { id: newId("q"), roles: ["FIELD_OFFICER"], op: "VIEW", mode: "ALL_EXCEPT", fields: [] }]); }}><Tx s="Add a question rule" /></Button>
      <SaveRow onSave={() => void save()} busy={act.busy} saved={saved} error={act.error} />
    </section>
  );
}

/** Closed periods and closing rules (Phase 74.3a): a record that falls under an active one is not accepted. */
export function ClosedPeriodsPanel({ formId, locks: initial, questions }: { formId: string; locks: EntryLock[]; questions: Question[] }) {
  const [locks, setLocks] = useState<EntryLock[]>(initial);
  const [saved, setSaved] = useState(false);
  const act = useActionState();
  const set = (i: number, p: Partial<EntryLock>) => { setSaved(false); setLocks((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x))); };
  async function save() { const r = await act.run(() => setFormLocksAction(formId, { locks })); if (r) setSaved(true); }
  return (
    <section className={frame} data-testid="closed-periods">
      <h2 className="text-base font-semibold"><Tx s="Closed periods" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="A record whose answers fall in a closed period is not accepted, from a form, a link, a phone or an import. Turn the period off to accept it again. Records already stored are not changed." /></p>
      {locks.map((l, i) => (
        <div key={l.id} className="grid gap-2 rounded-md border border-slate-200 p-3 sm:grid-cols-2 dark:border-slate-700">
          <Select aria-label={`Closed period ${i + 1}: kind`} value={l.kind} onChange={(e) => set(i, { kind: e.target.value as EntryLock["kind"] })}>
            <option value="DATE_RANGE"><Tx s="Between two days" /></option><option value="UNTIL_DATE"><Tx s="Up to and including a day" /></option><option value="ANSWER_IS"><Tx s="When an answer is…" /></option>
          </Select>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={l.active} onChange={(e) => set(i, { active: e.target.checked })} />{" "}<Tx s="Closed now" /></label>
          {l.kind === "ANSWER_IS" ? (
            <>
              <Select aria-label={`Closed period ${i + 1}: question`} value={l.field ?? ""} onChange={(e) => set(i, { field: e.target.value })}><option value=""><Tx s="Choose a question" /></option>{questions.map((q) => <option key={q.key} value={q.key}>{q.label || q.key}</option>)}</Select>
              <Input aria-label={`Closed period ${i + 1}: the answer that closes`} placeholder="The answer that closes a record" value={l.equals ?? ""} onChange={(e) => set(i, { equals: e.target.value })} />
            </>
          ) : (
            <>
              <Select aria-label={`Closed period ${i + 1}: date question`} value={l.dateField ?? ""} onChange={(e) => set(i, { dateField: e.target.value })}><option value=""><Tx s="Choose the date question" /></option>{questions.map((q) => <option key={q.key} value={q.key}>{q.label || q.key}</option>)}</Select>
              <div className="flex gap-2">
                {l.kind === "DATE_RANGE" && <Input type="date" aria-label={`Closed period ${i + 1}: from`} value={l.from ?? ""} onChange={(e) => set(i, { from: e.target.value || undefined })} />}
                <Input type="date" aria-label={`Closed period ${i + 1}: to`} value={l.to ?? ""} onChange={(e) => set(i, { to: e.target.value || undefined })} />
              </div>
            </>
          )}
          <Input aria-label={`Closed period ${i + 1}: why`} placeholder="Why it is closed (shown to the person)" value={l.reason} maxLength={300} onChange={(e) => set(i, { reason: e.target.value })} />
          <Button variant="secondary" onClick={() => { setSaved(false); setLocks((x) => x.filter((_, j) => j !== i)); }} aria-label={`Remove closed period ${i + 1}`}><Tx s="Remove" /></Button>
        </div>
      ))}
      <Button variant="secondary" disabled={locks.length >= 30} onClick={() => { setSaved(false); setLocks((x) => [...x, { id: newId("lock"), kind: "DATE_RANGE", active: true, reason: "" }]); }}><Tx s="Add a closed period" /></Button>
      <SaveRow onSave={() => void save()} busy={act.busy} saved={saved} error={act.error} />
    </section>
  );
}

type AutomationView = { id: string; name: string; active: boolean; trigger: { kind: "ENTRY_ADDED" | "ENTRY_CHANGED" | "ANSWER_BECAME" | "DATE_APPROACHES"; field?: string; equals?: string; dateField?: string; daysBefore?: number }; actions: Array<{ kind: "NOTIFY"; to: string; message: string }>; filter?: unknown };
const TRIGGER_WORDS: Record<AutomationView["trigger"]["kind"], string> = { ENTRY_ADDED: "a record is sent", ENTRY_CHANGED: "a record is reviewed", ANSWER_BECAME: "an answer becomes…", DATE_APPROACHES: "a date is coming up" };

/** "When … then tell someone" (Phase 74.3d). A message quotes only answers no role is kept from seeing. */
export function FormRulesPanel({ formId, rules: initial, questions }: { formId: string; rules: AutomationView[]; questions: Question[] }) {
  const [rules, setRules] = useState<AutomationView[]>(initial);
  const [saved, setSaved] = useState(false);
  const act = useActionState();
  const set = (i: number, p: Partial<AutomationView>) => { setSaved(false); setRules((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x))); };
  async function save() { const r = await act.run(() => setFormAutomationsAction(formId, { rules })); if (r) setSaved(true); }
  return (
    <section className={frame} data-testid="form-rules">
      <h2 className="text-base font-semibold"><Tx s="When something happens, tell someone" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Tell the person who sent a record, a role on the project, or one person. Use {Question} in the message to quote an answer. A question that any role is kept from seeing is never quoted." /></p>
      {rules.map((r, i) => {
        const action = r.actions[0] ?? { kind: "NOTIFY" as const, to: "ENTRY_CREATOR", message: "" };
        const setAction = (p: Partial<typeof action>) => set(i, { actions: [{ ...action, ...p }] });
        return (
          <div key={r.id} className="grid gap-2 rounded-md border border-slate-200 p-3 sm:grid-cols-2 dark:border-slate-700">
            <Input aria-label={`Rule ${i + 1}: name`} placeholder="Name of the rule" value={r.name} maxLength={120} onChange={(e) => set(i, { name: e.target.value })} />
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={r.active} onChange={(e) => set(i, { active: e.target.checked })} />{" "}<Tx s="On" /></label>
            <Select aria-label={`Rule ${i + 1}: when`} value={r.trigger.kind} onChange={(e) => set(i, { trigger: { kind: e.target.value as AutomationView["trigger"]["kind"] } })}>
              {(Object.keys(TRIGGER_WORDS) as Array<keyof typeof TRIGGER_WORDS>).map((k) => <option key={k} value={k}>When {TRIGGER_WORDS[k]}</option>)}
            </Select>
            {r.trigger.kind === "ANSWER_BECAME" && (
              <div className="flex gap-2">
                <Select aria-label={`Rule ${i + 1}: question`} value={r.trigger.field ?? ""} onChange={(e) => set(i, { trigger: { ...r.trigger, field: e.target.value } })}><option value=""><Tx s="Question" /></option>{questions.map((q) => <option key={q.key} value={q.key}>{q.label || q.key}</option>)}</Select>
                <Input aria-label={`Rule ${i + 1}: becomes`} placeholder="becomes" value={r.trigger.equals ?? ""} onChange={(e) => set(i, { trigger: { ...r.trigger, equals: e.target.value } })} />
              </div>
            )}
            {r.trigger.kind === "DATE_APPROACHES" && (
              <div className="flex gap-2">
                <Select aria-label={`Rule ${i + 1}: date question`} value={r.trigger.dateField ?? ""} onChange={(e) => set(i, { trigger: { ...r.trigger, dateField: e.target.value } })}><option value=""><Tx s="Date question" /></option>{questions.map((q) => <option key={q.key} value={q.key}>{q.label || q.key}</option>)}</Select>
                <Input aria-label={`Rule ${i + 1}: days before`} inputMode="numeric" placeholder="days before" value={String(r.trigger.daysBefore ?? 0)} onChange={(e) => set(i, { trigger: { ...r.trigger, daysBefore: Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0) } })} />
              </div>
            )}
            <Select aria-label={`Rule ${i + 1}: tell`} value={action.to.startsWith("ROLE:") ? action.to : action.to === "ENTRY_CREATOR" ? "ENTRY_CREATOR" : "PERSON"} onChange={(e) => setAction({ to: e.target.value === "PERSON" ? "" : e.target.value })}>
              <option value="ENTRY_CREATOR"><Tx s="The person who sent the record" /></option>
              {ROLES.filter((x) => x !== "PARTNER" && x !== "VIEWER").map((role) => <option key={role} value={`ROLE:${role}`}>Everyone who is a {ROLE_LABEL[role]?.replace(/s$/, "")} on the project</option>)}
              <option value="PERSON"><Tx s="One person (their id)…" /></option>
            </Select>
            {!action.to.startsWith("ROLE:") && action.to !== "ENTRY_CREATOR" && <Input aria-label={`Rule ${i + 1}: person id`} placeholder="Person id" value={action.to} onChange={(e) => setAction({ to: e.target.value })} />}
            <Input className="sm:col-span-2" aria-label={`Rule ${i + 1}: message`} placeholder="Message, for example: {Name} sent a visit" value={action.message} maxLength={500} onChange={(e) => setAction({ message: e.target.value })} />
            <Button variant="secondary" onClick={() => { setSaved(false); setRules((x) => x.filter((_, j) => j !== i)); }} aria-label={`Remove rule ${i + 1}`}><Tx s="Remove" /></Button>
          </div>
        );
      })}
      <Button variant="secondary" disabled={rules.length >= 20} onClick={() => { setSaved(false); setRules((x) => [...x, { id: newId("rule"), name: "", active: true, trigger: { kind: "ENTRY_ADDED" }, actions: [{ kind: "NOTIFY", to: "ENTRY_CREATOR", message: "" }] }]); }}><Tx s="Add a rule" /></Button>
      <SaveRow onSave={() => void save()} busy={act.busy} saved={saved} error={act.error} />
    </section>
  );
}

/** Find records that repeat each other and fold them into one (Phase 74.3b). Nothing is deleted: the others are set aside with a note. */
export function DuplicatesPanel({ formId, questions, defaultFields }: { formId: string; questions: Question[]; defaultFields: string[] }) {
  const [fields, setFields] = useState<string[]>(defaultFields);
  const [groups, setGroups] = useState<Awaited<ReturnType<typeof findFormDuplicatesAction>> extends infer R ? (R extends { ok: true; value: infer V } ? V : never) : never>([]);
  const [looked, setLooked] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [choices, setChoices] = useState<Record<string, Record<string, string>>>({});
  const act = useActionState();
  async function find(keepMessage = false) { if (!keepMessage) setDone(null); const r = await act.run(() => findFormDuplicatesAction(formId, { fields })); if (Array.isArray(r)) { setGroups(r); setLooked(true); setChoices({}); } }
  async function merge(key: string, ids: string[]) {
    const [primary, ...rest] = ids;
    const r = await act.run(() => mergeFormRecordsAction(formId, { primaryId: primary, mergeIds: rest, choices: choices[key] ?? {} }));
    if (r && typeof r === "object") { setDone(`Merged ${r.merged} record${r.merged === 1 ? "" : "s"} into one.${r.unresolved.length ? ` Where they disagreed on ${r.unresolved.length} question${r.unresolved.length === 1 ? "" : "s"}, the first record's answer was kept.` : ""}`); await find(true); }
  }
  return (
    <section className={frame} data-testid="duplicates">
      <h2 className="text-base font-semibold"><Tx s="Find duplicate records" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Choose the questions that tell two records apart. Records that give the same answers to all of them (ignoring capitals, accents and spacing) are listed. Merging keeps the first record and sets the others aside; nothing is deleted." /></p>
      <fieldset className="flex flex-wrap gap-3"><legend className="sr-only"><Tx s="Questions to compare" /></legend>
        {questions.map((q) => <label key={q.key} className="flex items-center gap-2 text-sm"><Checkbox checked={fields.includes(q.key)} onChange={(e) => setFields((l) => (e.target.checked ? [...l, q.key] : l.filter((x) => x !== q.key)))} /> {q.label || q.key}</label>)}
      </fieldset>
      <Button variant="secondary" disabled={fields.length === 0} onClick={() => void find()} pending={act.busy}><Tx s="Find duplicates" /></Button>
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
      {done && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{done}</p>}
      {looked && groups.length === 0 && <p role="status" className="text-sm" data-testid="duplicates-none"><Tx s="No duplicates found." /></p>}
      {groups.map((g) => (
        <div key={g.key} className="space-y-2 rounded-md border border-slate-200 p-3 dark:border-slate-700" data-testid="duplicate-group">
          <p className="text-sm font-medium"><Tx s="{length} records share these answers" v={{ length: g.records.length }} /></p>
          <ul className="space-y-1 text-sm">{g.records.map((r, i) => <li key={r.id}>{i === 0 ? "Kept: " : "Set aside: "}{r.id.slice(0, 8)} · {r.status.toLowerCase()} · {r.submittedOn}</li>)}</ul>
          <Button onClick={() => void merge(g.key, g.records.map((r) => r.id))} pending={act.busy}><Tx s="Merge into the first record" /></Button>
        </div>
      ))}
    </section>
  );
}

/** The people of a project and the values rules compare answers with (Phase 74.2), set once and used by every rule. */
export function MemberValuesPanel({ projectId }: { projectId: string }) {
  const [rows, setRows] = useState<Array<{ userId: string; parameters: Record<string, string> }>>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState({ userId: "", key: "partner", value: "" });
  const act = useActionState();
  async function load() { const r = await listMemberParametersAction(projectId); if (r.ok) setRows(r.value); }
  useEffect(() => { void load(); void listPeopleForSharingAction().then((r) => { if (r.ok) setNames(Object.fromEntries(r.value.map((p) => [p.id, p.name]))); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [projectId]);
  async function add() { const r = await act.run(() => setMemberParameterAction(projectId, draft.userId, draft.key, { value: draft.value })); if (r) { setDraft((d) => ({ ...d, value: "" })); await load(); } }
  async function remove(userId: string, key: string) { const r = await act.run(() => removeMemberParameterAction(projectId, userId, key)); if (r) await load(); }
  return (
    <section className={frame} data-testid="member-values">
      <h2 className="text-base font-semibold"><Tx s="Values for people" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="A short name and a value for a person on this project, for example partner = Care. A rule can then show each person only the records that carry their own value. A person with no value sees nothing under such a rule." /></p>
      <ul className="space-y-1 text-sm">
        {rows.flatMap((r) => Object.entries(r.parameters).map(([k, v]) => (
          <li key={`${r.userId}:${k}`} className="flex items-center gap-3"><span>{names[r.userId] ?? r.userId}: {k} = {v}</span><button type="button" className="min-h-[44px] text-sm font-semibold text-danger-600 underline" onClick={() => void remove(r.userId, k)}><Tx s="Remove" /></button></li>
        )))}
        {rows.length === 0 && <li className="text-slate-500"><Tx s="No values set yet." /></li>}
      </ul>
      <div className="grid gap-2 sm:grid-cols-[2fr_1fr_2fr_auto]">
        <Input aria-label="Person id" placeholder="Person (id)" value={draft.userId} list="member-values-people" onChange={(e) => setDraft((d) => ({ ...d, userId: e.target.value }))} />
        <datalist id="member-values-people">{Object.entries(names).map(([id, n]) => <option key={id} value={id}>{n}</option>)}</datalist>
        <Input aria-label="Value name" placeholder="partner" value={draft.key} maxLength={30} onChange={(e) => setDraft((d) => ({ ...d, key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") }))} />
        <Input aria-label="Value" placeholder="Care" value={draft.value} maxLength={200} onChange={(e) => setDraft((d) => ({ ...d, value: e.target.value }))} />
        <Button variant="secondary" disabled={!draft.userId || !draft.key || !draft.value.trim()} onClick={() => void add()} pending={act.busy}><Tx s="Set" /></Button>
      </div>
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
    </section>
  );
}

/** Who did what to a record, and when (Phase 74.3c). Opened on demand so a long list of records stays light. */
export function RecordHistoryButton({ recordId }: { recordId: string }) {
  const [entries, setEntries] = useState<Array<{ at: string; by: string; what: string }> | null>(null);
  const [open, setOpen] = useState(false);
  async function toggle() {
    if (open) { setOpen(false); return; }
    const r = await getFormRecordHistoryAction(recordId);
    setEntries(r.ok ? r.value : []);
    setOpen(true);
  }
  return (
    <div>
      <button type="button" className="min-h-[44px] text-sm font-semibold underline" aria-expanded={open} onClick={() => void toggle()}>{open ? "Hide history" : "History"}</button>
      {open && (
        <ul className="mt-1 space-y-1 text-sm" data-testid={`history-${recordId}`}>
          {(entries ?? []).map((e, i) => <li key={`${e.at}-${i}`}>{new Date(e.at).toLocaleString()} · {e.what}{e.by ? ` · ${e.by}` : ""}</li>)}
          {(entries ?? []).length === 0 && <li className="text-slate-500"><Tx s="Nothing recorded yet." /></li>}
        </ul>
      )}
    </div>
  );
}

/** Bring records in from another system's web address (Phase 74.10). Check first; nothing is stored until "Bring in". */
export function ApiImportPanel({ formId }: { formId: string }) {
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<"NONE" | "BEARER" | "BASIC">("NONE");
  const [secret, setSecret] = useState({ token: "", user: "", password: "" });
  const [path, setPath] = useState("");
  const [shown, setShown] = useState<ApiImportView | null>(null);
  const act = useActionState();
  async function run(apply: boolean) {
    const auth = kind === "NONE" ? { kind } : kind === "BEARER" ? { kind, token: secret.token } : { kind, user: secret.user, password: secret.password };
    const r = await act.run(() => importFromApiAction(formId, { url, auth, ...(path.trim() ? { path: path.trim() } : {}), apply }));
    if (r && typeof r === "object") setShown(r);
  }
  return (
    <section className={frame} data-testid="api-import">
      <h2 className="text-base font-semibold"><Tx s="Bring in records from another system" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Give the web address that answers with a list of records. They are matched to this form's questions and checked like any import: one problem row stops the whole import. The address and key are used for this request only and are not saved." /></p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Input aria-label="Web address (https)" placeholder="https://other-system.example/api/records" value={url} onChange={(e) => setUrl(e.target.value)} />
        <Input aria-label="Where the list is inside the answer (optional)" placeholder="data.items (optional)" value={path} onChange={(e) => setPath(e.target.value)} />
        <Select aria-label="How to sign in" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}><option value="NONE"><Tx s="No sign-in" /></option><option value="BEARER"><Tx s="A key (bearer)" /></option><option value="BASIC"><Tx s="A user name and password" /></option></Select>
        {kind === "BEARER" && <Input aria-label="Key" type="password" autoComplete="off" value={secret.token} onChange={(e) => setSecret((s) => ({ ...s, token: e.target.value }))} />}
        {kind === "BASIC" && (<><Input aria-label="User name" autoComplete="off" value={secret.user} onChange={(e) => setSecret((s) => ({ ...s, user: e.target.value }))} /><Input aria-label="Password" type="password" autoComplete="off" value={secret.password} onChange={(e) => setSecret((s) => ({ ...s, password: e.target.value }))} /></>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={!url.startsWith("https://")} onClick={() => void run(false)} pending={act.busy}><Tx s="Check" /></Button>
        <Button disabled={!url.startsWith("https://") || !shown || shown.invalid > 0 || shown.valid === 0} onClick={() => void run(true)} pending={act.busy}><Tx s="Bring in" /></Button>
      </div>
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
      {shown && (
        <div className="space-y-1 text-sm" data-testid="api-import-result" role="status">
          <p>{shown.saved > 0 ? `Brought in ${shown.saved} record${shown.saved === 1 ? "" : "s"}.` : `${shown.total} record${shown.total === 1 ? "" : "s"} read: ${shown.valid} ready, ${shown.invalid} with a problem.`}</p>
          <p>Matched: {shown.matched.map((m) => `${m.column} → ${m.question}`).join(", ") || "nothing"}.</p>
          {shown.unused.length > 0 && <p className="text-slate-600 dark:text-slate-300">Not used: {shown.unused.join(", ")}.</p>}
          {shown.missingRequired.length > 0 && <p className="text-danger-600">Nothing fills: {shown.missingRequired.join(", ")}.</p>}
        </div>
      )}
    </section>
  );
}

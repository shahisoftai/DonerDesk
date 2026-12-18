"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  applyCollectionTotalsAction, createCollectionLinkAction, getCollectionTotalsAction, listCollectionLinksAction, listCollectionRecordsAction,
  getCollectionTemplateAction, importCollectionRecordsAction, reviewCollectionRecordAction, revokeCollectionLinkAction, setCollectionFormStatusAction, deleteDraftCollectionFormAction, submitCollectionRecordAction,
} from "@/lib/actions/collection";
import { useActionState } from "@/lib/client/action-state";
import { newIdempotencyKey } from "@/lib/shared/create-retry";
import type { RecordImportPreview, CollectionFormView, CollectionLinkView, CollectionRecordView, CollectionTotalsView } from "@/lib/server/schemas-collection";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/data/Badge";
import { Textarea } from "@/components/ui/Textarea";
import { FormFiller, type FillFile } from "./filler/FormFiller";
import { chooseFromOnline } from "./filler/choose-from";
import { OnlineAssessmentFill } from "./OnlineAssessmentFill";
import { FacilitiesTab } from "./FacilitiesTab";
import { visibleFormTabs, type FormTabKey } from "../domain/form-tabs";
import { AssessmentRecordsTab } from "./AssessmentRecordsTab";
import { ConnectorsPanel } from "./ConnectorsPanel";
import { FormAccessPanel, RepeatCheckPanel } from "./FormAccessPanel";
import { RecordPage, ViewBar } from "./RecordTools";
import { RecordGrid } from "./RecordGrid";
import { applyFormView, type FormViewConfig } from "@donordesk/domain/contexts/collection/index.js";
import { ApiImportPanel, RecordHistoryButton, ClosedPeriodsPanel, DuplicatesPanel, FieldAccessPanel, FormRulesPanel, MemberValuesPanel } from "./FormGovernancePanels";

import { Tx } from "@/components/i18n/Tx";
type Tab = FormTabKey;

const STATUS_LABEL = { DRAFT: "Draft", PUBLISHED: "Open for answers", CLOSED: "Closed" } as const;
const REVIEW_LABEL = { PENDING: "Waiting for review", ACCEPTED: "Accepted", REJECTED: "Rejected" } as const;

/** A published form at work: filling it, reviewing what came in, seeing what it adds up to, sharing a link. */
export function FormWorkspace({ form, periods, canEdit, canSubmit, canReview, canEnter = false, initialPlaceId }: {
  form: CollectionFormView;
  periods: Array<{ id: string; label: string }>;
  canEdit: boolean;
  canSubmit: boolean;
  canReview: boolean;
  canEnter?: boolean;
  /** A facility named by the link that opened the page (the Home list): the fill tab opens it. */
  initialPlaceId?: string | undefined;
}) {
  const router = useRouter();
  const status = useActionState();
  const assessment = form.subject === "FACILITY" || form.subject === "PLACE";
  const tabs = visibleFormTabs({ published: form.status === "PUBLISHED", assessment, hasMappings: form.mappings.length > 0, pending: form.counts.PENDING, canEdit, canSubmit, canReview, canEnter });
  const [tab, setTab] = useState<Tab>(tabs[0]?.[0] ?? "fill");

  async function setState(to: "publish" | "close" | "reopen") {
    if (await status.run(() => setCollectionFormStatusAction(form.id, to))) router.refresh();
  }

  async function removeDraft() {
    if (!window.confirm("Delete this draft form? It was never published, so no answers are lost.")) return;
    if (await status.run(() => deleteDraftCollectionFormAction(form.id))) router.push(`/projects/${form.projectId}/forms`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Badge tone={form.status === "PUBLISHED" ? "success" : "neutral"}>{STATUS_LABEL[form.status]}</Badge>
        {canEdit && form.status === "DRAFT" && <Button onClick={() => void setState("publish")} pending={status.busy}><Tx s="Publish" /></Button>}
        {canEdit && form.status === "DRAFT" && <Button variant="secondary" onClick={() => void removeDraft()} pending={status.busy}><Tx s="Delete this draft" /></Button>}
        {canEdit && form.status === "CLOSED" && <Button onClick={() => void setState("reopen")} pending={status.busy}><Tx s="Reopen this form" /></Button>}
        {canEdit && form.status === "PUBLISHED" && <Button variant="secondary" onClick={() => void setState("close")} pending={status.busy}><Tx s="Close this form" /></Button>}
        {status.error && <span role="alert" className="text-sm text-danger-600">{status.error}</span>}
      </div>
      {form.status === "DRAFT" ? (
        <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="This form is a draft. Publish it to start collecting answers; after that its questions cannot change." /></p>
      ) : (
        <>
          <div role="tablist" className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-700">
            {tabs.map(([key, label]) => (
              <button key={key} role="tab" aria-selected={tab === key} className={`px-3 py-2 text-sm ${tab === key ? "border-b-2 border-brand-600 font-medium" : "text-slate-600 dark:text-slate-300"}`} onClick={() => setTab(key)}>{label}</button>
            ))}
          </div>
          {tab === "fill" && <FillTab form={form} canManage={canEdit || canReview} initialPlaceId={initialPlaceId} />}
          {tab === "fill" && canEnter && form.status === "PUBLISHED" && !assessment && <RecordGrid formId={form.id} definition={{ ...definitionOf(form), fields: form.fields as never }} />}
          {tab === "facilities" && <FacilitiesTab formId={form.id} projectId={form.projectId} formName={form.name} canEdit={canEdit} />}
          {tab === "records" && (assessment
            ? <AssessmentRecordsTab formId={form.id} projectId={form.projectId} form={{ fields: form.fields as never, definition: definitionOf(form) }} hasScore={form.score !== undefined} canReview={canReview} canAct={canReview} />
            : <RecordsTab formId={form.id} fields={form.fields} canReview={canReview} canShare={canEdit} />)}
          {tab === "totals" && <TotalsTab formId={form.id} periods={periods} canApply={canSubmit} />}
          {tab === "share" && <ShareTab formId={form.id} />}
          {tab === "connect" && <ConnectorsPanel form={form} />}
          {canEdit && (form.noRepeats?.length ?? 0) > 0 && <RepeatCheckPanel formId={form.id} />}
          {canEdit && <FormAccessPanel formId={form.id} rules={(form.access ?? []) as never} questions={form.fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => ({ key: f.key, label: f.label }))} />}
          {canEdit && <FieldAccessPanel formId={form.id} rules={(form.fieldAccess ?? []) as never} recordRules={(form.access ?? []) as never} questions={form.fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => ({ key: f.key, label: f.label }))} />}
          {canEdit && <MemberValuesPanel projectId={form.projectId} />}
          {canEdit && <ClosedPeriodsPanel formId={form.id} locks={(form.locks ?? []) as never} questions={form.fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => ({ key: f.key, label: f.label }))} />}
          {canEdit && <FormRulesPanel formId={form.id} rules={(form.automations ?? []) as never} questions={form.fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => ({ key: f.key, label: f.label }))} />}
          {canEdit && form.status === "PUBLISHED" && <ApiImportPanel formId={form.id} />}
          {canReview && <DuplicatesPanel formId={form.id} defaultFields={(form.noRepeats as Array<{ fields: string[] }> | undefined)?.[0]?.fields ?? []} questions={form.fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => ({ key: f.key, label: f.label }))} />}
        </>
      )}
    </div>
  );
}

/** Sends a photo, document or drawn signature to this form and returns the id to keep as the answer. */
const uploadTo = (formId: string): FillFile => async (file) => {
  const body = new FormData();
  body.set("file", file);
  try {
    const response = await fetch(`/api/collection-forms/${encodeURIComponent(formId)}/files`, { method: "POST", body });
    const json = (await response.json().catch(() => null)) as { id?: string; name?: string; title?: string; detail?: string } | null;
    if (response.ok && json?.id) return { ok: true, id: json.id, name: json.name ?? file.name };
    return { ok: false, message: json?.detail ?? json?.title ?? "That file could not be sent." };
  } catch {
    return { ok: false, message: "No connection. Try again when you are online." };
  }
};

/** The rest of a form's definition (rules across answers, score, languages), for the filler. */
const definitionOf = (form: CollectionFormView) => ({
  ...(form.constraints?.length ? { constraints: form.constraints as never } : {}), ...(form.subject ? { subject: form.subject } : {}),
  ...(form.score ? { score: form.score as never } : {}), ...(form.languages?.length ? { languages: form.languages } : {}),
});

function FillTab({ form, canManage, initialPlaceId }: { form: CollectionFormView; canManage: boolean; initialPlaceId?: string | undefined }) {
  const [key, setKey] = useState(newIdempotencyKey);
  const upload = useMemo(() => uploadTo(form.id), [form.id]);
  const definition = definitionOf(form);
  // Questions this role may see but not change are not asked here (Phase 74.1).
  const asked = form.fields.filter((f) => !(form.readOnlyFields ?? []).includes(f.key));
  if (form.subject === "FACILITY" || form.subject === "PLACE") {
    return <OnlineAssessmentFill form={{ id: form.id, projectId: form.projectId, name: form.name, fields: asked as never, definition }} uploadFile={upload} canManage={canManage} initialPlaceId={initialPlaceId} />;
  }
  return (
    <div className="space-y-8">
      <FormFiller
        key={key}
        fields={asked as never}
        definition={definition}
        uploadFile={upload}
        chooseFrom={chooseFromOnline}
        onSubmit={async (answers, { how }) => {
          // The same key is reused if the send is repeated, so a retry after a bad connection is stored once.
          const r = await submitCollectionRecordAction(form.id, { id: key.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60).padEnd(8, "0"), answers, ...(Object.keys(how).length ? { how } : {}) });
          if (!r.ok) return { ok: false, message: r.error.message };
          setKey(newIdempotencyKey());
          return { ok: true };
        }}
      />
      <SheetImport formId={form.id} />
    </div>
  );
}

function download(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = fileName; a.click();
  URL.revokeObjectURL(url);
}

/** Many records at once from a spreadsheet: the form's own template, a preview, and an error file when something is wrong. */
function SheetImport({ formId }: { formId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<RecordImportPreview | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const act = useActionState();

  async function template() {
    const r = await getCollectionTemplateAction(formId);
    if (r.ok) download(r.value.fileName, r.value.text);
  }
  async function run(apply: boolean) {
    setSaved(null);
    const r = await act.run(() => importCollectionRecordsAction(formId, { text, apply }));
    if (r && typeof r === "object") {
      setPreview(r);
      if (apply) { setSaved(r.saved); router.refresh(); }
    }
  }

  return (
    <section className="space-y-3 border-t border-slate-200 pt-6 dark:border-slate-700">
      <h2 className="text-base font-semibold"><Tx s="Import many answers from a sheet" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Download the sheet made for this form, fill one row per record, then paste it or choose the file. Nothing is saved until every row is right." /></p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => void template()}><Tx s="Download the sheet" /></Button>
        <label className="btn-secondary cursor-pointer"><Tx s="Choose a file" /><input type="file" accept=".csv,.tsv,.txt,text/csv" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setText(await f.text()); setPreview(null); } e.target.value = ""; }} />
        </label>
      </div>
      <Field label="Or paste the rows here"><Textarea rows={5} value={text} onChange={(e) => { setText(e.target.value); setPreview(null); }} /></Field>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => void run(false)} pending={act.busy} disabled={!text.trim()}><Tx s="Check the sheet" /></Button>
        <Button onClick={() => void run(true)} pending={act.busy} disabled={!text.trim() || (preview !== null && preview.invalid > 0)}><Tx s="Import" /></Button>
      </div>
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
      {saved !== null && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{saved === 0 ? "Nothing new: these rows were already imported." : `${saved} record${saved === 1 ? "" : "s"} imported. They wait for review.`}</p>}
      {preview && (
        <div className="space-y-2 text-sm">
          <p>{preview.total} row{preview.total === 1 ? "" : "s"}: {preview.valid} fine, {preview.invalid} with a problem.</p>
          {preview.missingColumns.length > 0 && <p className="text-danger-600">The sheet has no column for {preview.missingColumns.join(", ")}.</p>}
          {preview.unknownColumns.length > 0 && <p className="text-slate-500">These columns match no question and are ignored: {preview.unknownColumns.join(", ")}.</p>}
          <ul className="list-disc pl-5">
            {preview.rows.slice(0, 30).map((r) => <li key={r.rowNumber}>Row {r.rowNumber}: {[...r.problems, ...(r.ignored.length ? [`not asked here, so not stored: ${r.ignored.join(", ")}`] : [])].join(" ")}</li>)}
          </ul>
          {preview.errorFile && <Button variant="secondary" onClick={() => download("rows-to-fix.csv", preview.errorFile!)}><Tx s="Download the rows to fix" /></Button>}
        </div>
      )}
    </section>
  );
}

function answerText(value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") {
    // A copied answer is a snapshot ({ value, entryId, version }); a position carries its accuracy when it was read from the phone.
    if ("entryId" in value && "value" in value) return answerText((value as { value: unknown }).value);
    const g = value as { lat?: number; lon?: number; accuracyM?: number; source?: string };
    if (typeof g.lat === "number" || typeof g.lon === "number" || typeof g.lat === "string") return `${g.lat}, ${g.lon}${typeof g.accuracyM === "number" ? ` (±${Math.round(g.accuracyM)} m${g.source === "BEST_SO_FAR" ? ", best available" : ""})` : g.source === "TYPED" ? " (typed)" : ""}`;
    if ("na" in value) return "Not applicable";
    return JSON.stringify(value);
  }
  return String(value);
}

/** The names of the chosen list entries, never their ids ("Not available" for one the viewer may not see). */
function referenceText(value: unknown, labels: Record<string, string> | undefined): string {
  const ids = (Array.isArray(value) ? value : [value]).filter((x): x is string => typeof x === "string");
  return ids.length === 0 ? "—" : ids.map((id) => labels?.[id] ?? "Not available").join(", ");
}

function RecordsTab({ formId, fields: allFields, canReview, canShare }: { formId: string; fields: CollectionFormView["fields"]; canReview: boolean; canShare?: boolean }) {
  const [records, setRecords] = useState<CollectionRecordView[] | null>(null);
  const [view, setView] = useState<FormViewConfig>({});
  const [opened, setOpened] = useState<CollectionRecordView | null>(null);
  // A view narrows and orders what the person may already see; its columns pick from the questions they may see.
  const fields = view.columns?.length ? allFields.filter((f) => view.columns!.includes(f.key)) : allFields;
  const [filter, setFilter] = useState<"PENDING" | "ACCEPTED" | "REJECTED">("PENDING");
  const [rejecting, setRejecting] = useState<{ id: string; note: string } | null>(null);
  const act = useActionState();
  const load = useCallback(async () => {
    const r = await listCollectionRecordsAction(formId, filter);
    setRecords(r.ok ? r.value : []);
  }, [formId, filter]);
  useEffect(() => { void load(); }, [load]);

  async function decide(id: string, decision: "ACCEPT" | "REJECT" | "REOPEN", note?: string) {
    if (await act.run(() => reviewCollectionRecordAction(id, { decision, ...(note ? { note } : {}) }))) { setRejecting(null); await load(); }
  }

  return (
    <div className="space-y-3">
      <Field label="Show"><Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
        {(Object.keys(REVIEW_LABEL) as Array<keyof typeof REVIEW_LABEL>).map((s) => <option key={s} value={s}>{REVIEW_LABEL[s]}</option>)}
      </Select></Field>
      <ViewBar formId={formId} questions={allFields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => ({ key: f.key, label: f.label }))} config={view} onChange={setView} canShare={canShare === true} />
      {opened && <RecordPage title={`Record sent ${opened.submittedOn}`} fields={allFields} answers={opened.answers as Record<string, unknown>} onClose={() => setOpened(null)} />}
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
      {records === null ? <p className="text-sm text-slate-500"><Tx s="Loading…" /></p> : records.length === 0 ? <p className="text-sm text-slate-500"><Tx s="Nothing here." /></p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="text-xs text-slate-500"><th className="py-2 pr-3"><Tx s="Sent" /></th><th className="pr-3"><Tx s="By" /></th>{fields.map((f) => <th key={f.key} className="pr-3">{f.label}</th>)}<th /></tr></thead>
            <tbody>
              {applyFormView(records, view, allFields.map((f) => f.key)).map((r) => (
                <tr key={r.id} className="border-t border-slate-100 align-top dark:border-slate-800">
                  <td className="py-2 pr-3">{r.submittedOn}</td>
                  <td className="pr-3">{r.submitter}{r.source === "LINK" ? " (link)" : r.source === "CONNECTOR" ? " (imported)" : ""}</td>
                  {fields.map((f) => (
                    <td key={f.key} className="pr-3">
                      {f.type === "FILE" ? <FileLinks files={r.files} fieldKey={f.key} /> : f.type === "REFERENCE" || f.type === "MULTI_REFERENCE" ? referenceText(r.answers[f.key], r.entryLabels) : answerText(r.answers[f.key])}
                      {f.type === "PLACE" && r.places?.[f.key] && (
                        <span className={`block text-xs ${r.places[f.key]!.status === "RESOLVED" ? "text-slate-500" : "text-amber-700 dark:text-amber-300"}`}>{r.places[f.key]!.status === "RESOLVED" ? r.places[f.key]!.label : `To confirm: ${r.places[f.key]!.label}`}</span>
                      )}
                    </td>
                  ))}
                  <td className="whitespace-nowrap py-2">
                    {r.status === "REJECTED" && r.reviewNote ? <span className="text-xs text-slate-500">{r.reviewNote.startsWith("Merged into record ") ? `Set aside: ${r.reviewNote}` : `Rejected: ${r.reviewNote}`}</span> : null}
                    <button type="button" className="min-h-[44px] pr-3 text-sm font-semibold underline" onClick={() => setOpened(r)}><Tx s="Open" /></button>
                    <RecordHistoryButton recordId={r.id} />
                    {canReview && r.status !== "PENDING" && <Button variant="secondary" onClick={() => void decide(r.id, "REOPEN")}><Tx s="Return to waiting" /></Button>}
                    {canReview && r.status === "PENDING" && (rejecting?.id === r.id ? (
                      <span className="flex items-center gap-1">
                        <Input aria-label="Why it is rejected" placeholder="Why?" value={rejecting.note} onChange={(e) => setRejecting({ id: r.id, note: e.target.value })} />
                        <Button variant="secondary" onClick={() => void decide(r.id, "REJECT", rejecting.note)} disabled={!rejecting.note.trim()}><Tx s="Reject" /></Button>
                      </span>
                    ) : (
                      <span className="flex gap-1">
                        <Button variant="secondary" onClick={() => void decide(r.id, "ACCEPT")}><Tx s="Accept" /></Button>
                        <Button variant="secondary" onClick={() => setRejecting({ id: r.id, note: "" })}><Tx s="Reject…" /></Button>
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function TotalsTab({ formId, periods, canApply }: { formId: string; periods: Array<{ id: string; label: string }>; canApply: boolean }) {
  const [totals, setTotals] = useState<CollectionTotalsView | null>(null);
  const [periodId, setPeriodId] = useState(periods[0]?.id ?? "");
  const [done, setDone] = useState<string | null>(null);
  const act = useActionState();
  useEffect(() => { void getCollectionTotalsAction(formId).then((r) => setTotals(r.ok ? r.value : [])); }, [formId]);

  async function apply() {
    setDone(null);
    const r = await act.run(() => applyCollectionTotalsAction(formId, { reportingPeriodId: periodId }));
    if (r && typeof r === "object") setDone(`${r.saved} value${r.saved === 1 ? "" : "s"} entered as drafts${r.skipped ? `, ${r.skipped} verified value${r.skipped === 1 ? "" : "s"} left as they were` : ""}.`);
  }

  if (totals === null) return <p className="text-sm text-slate-500"><Tx s="Loading…" /></p>;
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Only accepted records are counted. A period with no accepted records stays empty; it is never read as 0." /></p>
      {totals.map((t) => (
        <div key={t.indicatorId} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
          <h3 className="font-medium">{t.indicatorCode} · {t.method === "COUNT" ? "records counted" : "numbers added up"}</h3>
          <ul className="mt-2 text-sm">
            {t.periods.map((p) => <li key={p.periodId}>{p.label}: <strong>{p.value === "" ? "Nothing collected" : p.value}</strong>{p.recordCount > 0 ? ` (${p.recordCount} record${p.recordCount === 1 ? "" : "s"})` : ""}</li>)}
          </ul>
          {(t.outsidePeriods > 0 || t.missingFigure > 0 || t.duplicates > 0) && (
            <p className="mt-2 text-xs text-slate-500">
              {[t.outsidePeriods > 0 && `${t.outsidePeriods} record${t.outsidePeriods === 1 ? "" : "s"} fall in no reporting period`, t.missingFigure > 0 && `${t.missingFigure} lack the number to add up`, t.duplicates > 0 && `${t.duplicates} repeat${t.duplicates === 1 ? "s" : ""} of a later record`].filter(Boolean).join("; ")}. They are left out.
            </p>
          )}
        </div>
      ))}
      {canApply && periods.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Enter these totals into the indicator values for"><Select value={periodId} onChange={(e) => setPeriodId(e.target.value)}>{periods.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select></Field>
          <Button onClick={() => void apply()} pending={act.busy}><Tx s="Enter as drafts" /></Button>
        </div>
      )}
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
      {done && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300"><Tx s="{done} Review and submit them from the indicator values page." v={{ done }} /></p>}
    </div>
  );
}

function ShareTab({ formId }: { formId: string }) {
  const [links, setLinks] = useState<CollectionLinkView[] | null>(null);
  const [label, setLabel] = useState("");
  const [days, setDays] = useState("30");
  const [fresh, setFresh] = useState<string | null>(null);
  const act = useActionState();
  const load = useCallback(async () => { const r = await listCollectionLinksAction(formId); setLinks(r.ok ? r.value : []); }, [formId]);
  useEffect(() => { void load(); }, [load]);

  async function create() {
    const r = await act.run(() => createCollectionLinkAction(formId, { label, expiresInDays: Number(days) }));
    if (r && typeof r === "object") { setFresh(`${window.location.origin}/collect/${r.token}`); setLabel(""); await load(); }
  }
  async function revoke(id: string) { if (await act.run(() => revokeCollectionLinkAction(id))) await load(); }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Anyone with a link can answer this form without signing in. Their answers wait here for a person to accept them. A link expires and can be withdrawn." /></p>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Who is this link for?"><Input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={120} /></Field>
        <Field label="Works for (days)"><Input inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} /></Field>
        <Button onClick={() => void create()} pending={act.busy} disabled={!label.trim()}><Tx s="Make a link" /></Button>
      </div>
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
      {fresh && (
        <div role="status" className="rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-500/10"><Tx s="Copy this link now; it is not shown again:" /><input readOnly aria-label="The new link" className="mt-1 w-full rounded border border-slate-300 bg-white p-2 font-mono text-xs dark:bg-slate-900" value={fresh} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
      <ul className="space-y-1 text-sm">
        {(links ?? []).map((l) => (
          <li key={l.id} className="flex items-center gap-3">
            <span>{l.label}</span>
            <span className="text-xs text-slate-500">{l.revoked ? "Withdrawn" : l.live ? `Works until ${l.expiresAt.slice(0, 10)}` : "Expired"}</span>
            {l.live && <Button variant="secondary" onClick={() => void revoke(l.id)}><Tx s="Withdraw" /></Button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The files a record holds for one question, each a link: the first under the question's own key, the rest under `key#2`, `key#3`…, or a dash when there are none. */
function FileLinks({ files, fieldKey }: { files: Record<string, { id: string; name: string }> | undefined; fieldKey: string }) {
  const keys = Object.keys(files ?? {}).filter((k) => k === fieldKey || k.startsWith(`${fieldKey}#`)).sort((a, b) => (a === fieldKey ? -1 : b === fieldKey ? 1 : a.localeCompare(b, undefined, { numeric: true })));
  if (keys.length === 0) return <>—</>;
  return <>{keys.map((k) => <a key={k} className="block underline" href={`/api/collection-files/${encodeURIComponent(files![k]!.id)}`}>{files![k]!.name}</a>)}</>;
}

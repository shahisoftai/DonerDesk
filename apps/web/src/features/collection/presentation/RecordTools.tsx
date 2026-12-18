"use client";

import { useEffect, useState } from "react";
import { SORT_SENT_ON, type FormViewConfig } from "@donordesk/domain/contexts/collection/index.js";
import { deleteFormViewAction, listFormViewsAction, saveFormViewAction, type FormViewView } from "@/lib/actions/assessments";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
type Question = { key: string; label: string };

/**
 * Saved views of a form's records (Phase 74.7): which questions to show, words to look for and how to sort. A view only changes what is
 * shown from records the person may already see. Personal by default; sharing needs the right to change the project.
 */
export function ViewBar({ formId, questions, config, onChange, canShare }: { formId: string; questions: Question[]; config: FormViewConfig; onChange(c: FormViewConfig): void; canShare: boolean }) {
  const [views, setViews] = useState<FormViewView[]>([]);
  const [current, setCurrent] = useState<string>("");
  const [name, setName] = useState("");
  const [shared, setShared] = useState(false);
  const [open, setOpen] = useState(false);
  const act = useActionState();
  async function load() { const r = await listFormViewsAction(formId); if (r.ok) setViews(r.value); }
  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [formId]);
  const choose = (id: string) => { setCurrent(id); const v = views.find((x) => x.id === id); onChange(v ? v.config : {}); if (v) { setName(v.name); setShared(v.shared); } };
  async function save(asNew: boolean) {
    const r = await act.run(() => saveFormViewAction(formId, { ...(!asNew && current ? { id: current } : {}), name, shared, config }));
    if (r && typeof r === "object") { setCurrent(r.id); await load(); }
  }
  async function remove() { if (!current) return; const r = await act.run(() => deleteFormViewAction(formId, current)); if (r) { setCurrent(""); setName(""); onChange({}); await load(); } }
  const columns = config.columns ?? [];
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700" data-testid="view-bar">
      <div className="grid gap-2 sm:grid-cols-[1fr_2fr_1fr_auto]">
        <Select aria-label="Saved view" value={current} onChange={(e) => choose(e.target.value)}>
          <option value=""><Tx s="All records" /></option>
          {views.map((v) => <option key={v.id} value={v.id}>{v.name}{v.shared ? " (shared)" : ""}</option>)}
        </Select>
        <Input aria-label="Words to look for" placeholder="Words to look for" value={config.search ?? ""} maxLength={100} onChange={(e) => onChange({ ...config, search: e.target.value })} />
        <Select aria-label="Sort by" value={config.sort ? `${config.sort.key}|${config.sort.dir}` : ""} onChange={(e) => { const [key, dir] = e.target.value.split("|"); onChange({ ...config, sort: key ? { key, dir: dir as "ASC" | "DESC" } : undefined }); }}>
          <option value=""><Tx s="Newest first" /></option>
          <option value={`${SORT_SENT_ON}|ASC`}><Tx s="Oldest first" /></option>
          {questions.flatMap((q) => [<option key={`${q.key}a`} value={`${q.key}|ASC`}>{q.label || q.key}: low to high</option>, <option key={`${q.key}d`} value={`${q.key}|DESC`}>{q.label || q.key}: high to low</option>])}
        </Select>
        <Button variant="secondary" onClick={() => setOpen((o) => !o)} aria-expanded={open}><Tx s="Columns and saving" /></Button>
      </div>
      {open && (
        <div className="space-y-2 text-sm">
          <fieldset className="flex flex-wrap gap-3"><legend className="sr-only"><Tx s="Questions to show (none ticked shows all)" /></legend>
            {questions.map((q) => <label key={q.key} className="flex items-center gap-2"><Checkbox checked={columns.includes(q.key)} onChange={(e) => onChange({ ...config, columns: e.target.checked ? [...columns, q.key] : columns.filter((k) => k !== q.key) })} /> {q.label || q.key}</label>)}
          </fieldset>
          <div className="flex flex-wrap items-center gap-2">
            <Input aria-label="Name of the view" placeholder="Name of the view" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
            {canShare && <label className="flex items-center gap-2"><Checkbox checked={shared} onChange={(e) => setShared(e.target.checked)} />{" "}<Tx s="Share with everyone on the project" /></label>}
            <Button variant="secondary" disabled={!name.trim()} onClick={() => void save(false)} pending={act.busy}>{current ? "Save changes" : "Save view"}</Button>
            {current && <Button variant="secondary" onClick={() => void save(true)} disabled={!name.trim()}><Tx s="Save as a new view" /></Button>}
            {current && <Button variant="secondary" onClick={() => void remove()}><Tx s="Delete view" /></Button>}
          </div>
          {act.error && <p role="alert" className="text-danger-600">{act.error}</p>}
        </div>
      )}
    </div>
  );
}

/** One record as a page: its answers grouped under the form's own headings, only what this person may see (Phase 74.7). */
export function RecordPage({ fields, answers, onClose, title }: { fields: Array<{ key: string; label: string; type: string }>; answers: Record<string, unknown>; onClose(): void; title: string }) {
  const show = (v: unknown): string => (v === undefined || v === null || v === "" ? "—" : typeof v === "boolean" ? (v ? "Yes" : "No") : Array.isArray(v) ? v.join(", ") : typeof v === "object" ? ((v as { na?: boolean }).na ? "Not applicable" : "…") : String(v));
  return (
    <section className="space-y-3 rounded-lg border border-slate-300 p-4 dark:border-slate-600" aria-label={title} data-testid="record-page">
      <div className="flex items-center justify-between"><h2 className="text-base font-semibold">{title}</h2><Button variant="secondary" onClick={onClose}><Tx s="Close" /></Button></div>
      <dl className="space-y-2 text-sm">
        {fields.map((f) => f.type === "SECTION"
          ? <dt key={f.key} className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{f.label}</dt>
          : f.type === "NOTE" ? null
          : <div key={f.key} className="grid gap-1 sm:grid-cols-[1fr_2fr]"><dt className="text-slate-600 dark:text-slate-300">{f.label}</dt><dd>{show(answers[f.key])}</dd></div>)}
      </dl>
    </section>
  );
}

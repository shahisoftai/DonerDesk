"use client";

import { useState } from "react";
import { checkFormRepeatsAction, setFormAccessAction } from "@/lib/actions/assessments";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
export type Kind = "ALL" | "OWN" | "FIELD_IS_MY_VALUE" | "FIELD_IS_MY_PARAMETER";
export type Rule = { id: string; roles: string[]; kind: Kind; ops: Array<"SEE" | "EXPORT">; field?: string; userValues?: Record<string, string>; parameter?: string };
export const ROLES = ["PROJECT_MANAGER", "ME_OFFICER", "FIELD_OFFICER", "FINANCE_OFFICER", "VIEWER", "PARTNER"] as const;
export const ROLE_LABEL: Record<string, string> = { PROJECT_MANAGER: "project managers", ME_OFFICER: "M&E officers", FIELD_OFFICER: "field officers", FINANCE_OFFICER: "finance officers", VIEWER: "viewers", PARTNER: "outside partners" };
const KIND_LABEL: Record<Kind, string> = { ALL: "all records", OWN: "the records they sent themselves", FIELD_IS_MY_VALUE: "the records where an answer is their own", FIELD_IS_MY_PARAMETER: "the records where an answer matches the value set for them" };

/** The rule as one sentence ("Field officers may see the records they sent themselves"). */
export function accessSentence(r: Rule, label: (k: string) => string): string {
  const who = r.roles.length ? r.roles.map((x) => ROLE_LABEL[x] ?? x.toLowerCase()).join(" and ") : "Everyone";
  const what = r.ops.map((o) => (o === "SEE" ? "see" : "export")).join(" and ");
  const kind = r.kind === "FIELD_IS_MY_VALUE" ? `the records where ${label(r.field ?? "")} is their own` : r.kind === "FIELD_IS_MY_PARAMETER" ? `the records where ${label(r.field ?? "")} is their own ${(r.parameter ?? "value").replace(/_/g, " ")}` : KIND_LABEL[r.kind];
  return `${who[0]!.toUpperCase()}${who.slice(1)} may ${what} ${kind}.`;
}

/**
 * Who sees which records of this form. With no rule everyone who may open the form sees every record, as before. Administrators are never
 * held to a rule. The rules limit viewing and exporting; what the totals add up still counts every accepted record.
 */
export function FormAccessPanel({ formId, rules: initial, questions }: { formId: string; rules: Rule[]; questions: Array<{ key: string; label: string }> }) {
  const [rules, setRules] = useState<Rule[]>(initial);
  const [saved, setSaved] = useState(false);
  const act = useActionState();
  const label = (k: string) => questions.find((q) => q.key === k)?.label || k;
  const set = (i: number, p: Partial<Rule>) => { setSaved(false); setRules((l) => l.map((r, j) => (j === i ? { ...r, ...p } : r))); };
  async function save() {
    const r = await act.run(() => setFormAccessAction(formId, { rules }));
    if (r) setSaved(true);
  }
  return (
    <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-700" data-testid="form-access">
      <h2 className="text-base font-semibold"><Tx s="Who can see which records" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{rules.length === 0 ? "No rule is set, so everyone who can open this form sees every record." : "Only the people a rule names see records. Administrators are never held to a rule."} This limits who can look at and export records. The totals that feed indicators still count every accepted record.</p>
      {rules.map((r, i) => (
        <div key={r.id} className="space-y-2 rounded-md border border-slate-200 p-3 dark:border-slate-700">
          <fieldset className="flex flex-wrap gap-3">
            <legend className="sr-only">Who rule {i + 1} is for (none ticked means everyone)</legend>
            {ROLES.map((role) => (
              <label key={role} className="flex items-center gap-2 text-sm"><Checkbox checked={r.roles.includes(role)} onChange={(e) => set(i, { roles: e.target.checked ? [...r.roles, role] : r.roles.filter((x) => x !== role) })} /> {ROLE_LABEL[role]}</label>
            ))}
          </fieldset>
          <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]">
            <Select aria-label={`Rule ${i + 1}: which records`} value={r.kind} onChange={(e) => set(i, { kind: e.target.value as Kind })}>{(Object.keys(KIND_LABEL) as Kind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</Select>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={r.ops.includes("SEE")} onChange={(e) => set(i, { ops: e.target.checked ? [...new Set([...r.ops, "SEE" as const])] : r.ops.filter((o) => o !== "SEE") })} />{" "}<Tx s="see" /></label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={r.ops.includes("EXPORT")} onChange={(e) => set(i, { ops: e.target.checked ? [...new Set([...r.ops, "EXPORT" as const])] : r.ops.filter((o) => o !== "EXPORT") })} />{" "}<Tx s="export" /></label>
            <Button variant="secondary" onClick={() => { setSaved(false); setRules((l) => l.filter((_, j) => j !== i)); }} aria-label={`Remove rule ${i + 1}`}><Tx s="Remove" /></Button>
          </div>
          {r.kind === "FIELD_IS_MY_PARAMETER" && (
            <div className="grid gap-2 sm:grid-cols-2">
              <Select aria-label={`Rule ${i + 1}: the question compared`} value={r.field ?? ""} onChange={(e) => set(i, { field: e.target.value })}><option value=""><Tx s="Choose a question" /></option>{questions.map((q) => <option key={q.key} value={q.key}>{q.label || q.key}</option>)}</Select>
              <Input aria-label={`Rule ${i + 1}: the value set for each person (a short name such as partner)`} placeholder="the person value, for example partner" value={r.parameter ?? ""} maxLength={30} onChange={(e) => set(i, { parameter: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") })} />
            </div>
          )}
          {r.kind === "FIELD_IS_MY_VALUE" && (
            <div className="grid gap-2 sm:grid-cols-2">
              <Select aria-label={`Rule ${i + 1}: the question compared`} value={r.field ?? ""} onChange={(e) => set(i, { field: e.target.value })}><option value=""><Tx s="Choose a question" /></option>{questions.map((q) => <option key={q.key} value={q.key}>{q.label || q.key}</option>)}</Select>
              <Input aria-label={`Rule ${i + 1}: each person's own answer (user id = answer, one per line)`} placeholder="user id=answer, comma separated" value={Object.entries(r.userValues ?? {}).map(([u, v]) => `${u}=${v}`).join(", ")} onChange={(e) => set(i, { userValues: Object.fromEntries(e.target.value.split(",").map((p) => p.split("=").map((x) => x.trim())).filter((p) => p[0] && p[1]) as Array<[string, string]>) })} />
            </div>
          )}
          <p className="text-sm" data-testid={`access-sentence-${i}`}>{accessSentence(r, label)}</p>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" disabled={rules.length >= 20} onClick={() => { setSaved(false); setRules((l) => [...l, { id: `rule_${Math.random().toString(36).slice(2, 8)}`, roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE"] }]); }}><Tx s="Add a rule" /></Button>
        <Button onClick={() => void save()} pending={act.busy}><Tx s="Save who sees what" /></Button>
        {saved && <span role="status" className="text-sm text-emerald-700 dark:text-emerald-300"><Tx s="Saved." /></span>}
        {act.error && <span role="alert" className="text-sm text-danger-600">{act.error}</span>}
      </div>
    </section>
  );
}

/** "Check existing records": lists records that already share the answers a no-repeats rule forbids. Changes nothing. */
export function RepeatCheckPanel({ formId }: { formId: string }) {
  const [result, setResult] = useState<{ checked: number; groups: Array<{ sentence: string; recordIds: string[] }> } | null>(null);
  const act = useActionState();
  async function run() { const r = await act.run(() => checkFormRepeatsAction(formId)); if (r && typeof r === "object") setResult(r); }
  return (
    <section className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-700" data-testid="repeat-check">
      <h2 className="text-base font-semibold"><Tx s="Check existing records for repeats" /></h2>
      <p className="text-sm text-slate-600 dark:text-slate-300"><Tx s="Lists records that already share the answers a no-repeats rule forbids. Nothing is changed or deleted." /></p>
      <Button variant="secondary" onClick={() => void run()} pending={act.busy}><Tx s="Check existing records" /></Button>
      {act.error && <p role="alert" className="text-sm text-danger-600">{act.error}</p>}
      {result && <p role="status" className="text-sm" data-testid="repeat-check-result">{result.groups.length === 0 ? `Checked ${result.checked} records: none share the same answers.` : `Checked ${result.checked} records: ${result.groups.length} group(s) share the same answers. ${result.groups.map((g) => `${g.sentence} (${g.recordIds.length} records)`).join(" ")}`}</p>}
    </section>
  );
}

"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import type { Person, Protection, ProtectionState } from "../domain/types";
import { ErrorLine, Note } from "./ui";
import { useMeal } from "./use-meal";
import { useMealText } from "./use-meal-text";

export const BASES = ["CONSENT", "LEGAL_DUTY", "VITAL_INTEREST", "PUBLIC_TASK", "CONTRACT", "LEGITIMATE_INTEREST"] as const;
export const emptyProtection = (): Protection => ({ lawfulBasis: "CONSENT", purpose: "", retainUntil: "", viewerIds: [] });

/** The four things said about people's information: why it is kept, for what, until when, and who may see it. One set of fields, used when a group is made and when it is changed. */
export function ProtectionFields({ value, onChange, people }: { value: Protection; onChange: (next: Protection) => void; people: Person[] }) {
  const { t } = useMealText();
  const named = value.viewerIds.length > 0;
  const toggle = (id: string) => onChange({ ...value, viewerIds: value.viewerIds.includes(id) ? value.viewerIds.filter((x) => x !== id) : [...value.viewerIds, id] });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t("meal.co.prot.basis")}><Select value={value.lawfulBasis} onChange={(e) => onChange({ ...value, lawfulBasis: e.target.value })}>{BASES.map((b) => <option key={b} value={b}>{t(`meal.basis.${b}`)}</option>)}</Select></Field>
      <Field label={t("meal.co.prot.until")}><Input type="date" value={value.retainUntil} onChange={(e) => onChange({ ...value, retainUntil: e.target.value })} /></Field>
      <div className="sm:col-span-2"><Field label={t("meal.co.prot.purpose")}><Textarea rows={2} value={value.purpose} onChange={(e) => onChange({ ...value, purpose: e.target.value })} /></Field></div>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium">{t("meal.co.prot.viewers")}</legend>
        <label className="mt-1 flex items-center gap-2 text-sm"><input type="radio" name="viewers" checked={!named} onChange={() => onChange({ ...value, viewerIds: [] })} /> {t("meal.co.prot.viewersAll")}</label>
        <label className="mt-1 flex items-center gap-2 text-sm"><input type="radio" name="viewers" checked={named} onChange={() => people[0] && onChange({ ...value, viewerIds: [people[0].userId] })} disabled={people.length === 0} /> {t("meal.co.prot.viewersNamed")}</label>
        {named && <ul className="mt-2 grid gap-1 sm:grid-cols-2">{people.map((p) => <li key={p.userId}><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={value.viewerIds.includes(p.userId)} onChange={() => toggle(p.userId)} /> {p.name}</label></li>)}</ul>}
      </fieldset>
    </div>
  );
}

/** What is said about a group's information today, with the way to change it and, once its day has passed, to erase the people's records. */
export function ProtectionPanel({ projectId, cohortId, state, protection, people, canManage }: { projectId: string; cohortId: string; state: ProtectionState; protection: Protection | null | undefined; people: Person[]; canManage: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t, day } = useMealText();
  const [editing, setEditing] = useState(state === "NOT_SET"), [draft, setDraft] = useState<Protection>(protection ?? emptyProtection());
  const [done, setDone] = useState<string | null>(null);
  const save = async () => { if (await run("cohort.protect", draft, { cohortId })) setEditing(false); };
  const erase = async () => {
    if (!window.confirm(t("meal.co.prot.eraseConfirm"))) return;
    const r = await run<{ people: number; visits: number }>("cohort.erase", {}, { cohortId });
    if (r) setDone(t("meal.co.prot.erased", { people: r.people, visits: r.visits }));
  };
  return (
    <div className="mt-4 rounded-md border border-slate-200 p-3 dark:border-white/10" data-testid="cohort-protection">
      <h3 className="text-sm font-semibold">{t("meal.co.prot.title")}</h3>
      {state === "ACTIVE" && protection && !editing && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t("meal.co.prot.ACTIVE", { purpose: protection.purpose, basis: t(`meal.basis.${protection.lawfulBasis}`), day: day(protection.retainUntil) })}</p>}
      {state !== "ACTIVE" && <div className="mt-1"><Note>{t(`meal.co.prot.${state}`)}</Note></div>}
      {done && <div className="mt-2"><Note>{done}</Note></div>}
      {canManage && editing && (
        <div className="mt-3"><ProtectionFields value={draft} onChange={setDraft} people={people} />
          <div className="mt-3 flex gap-2"><Button size="sm" pending={working} disabled={draft.purpose.trim().length < 10 || !draft.retainUntil} onClick={save}>{t("meal.co.prot.save")}</Button>{state !== "NOT_SET" && <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>{t("meal.common.cancel")}</Button>}</div></div>
      )}
      {canManage && !editing && <div className="mt-2 flex flex-wrap gap-2"><Button size="sm" variant="secondary" onClick={() => setEditing(true)}>{t("meal.co.prot.change")}</Button>{state === "DUE" && <Button size="sm" variant="danger" pending={working} onClick={erase}>{t("meal.co.prot.erase")}</Button>}</div>}
      <div className="mt-2"><ErrorLine message={error} /></div>
    </div>
  );
}

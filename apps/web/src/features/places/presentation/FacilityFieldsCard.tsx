"use client";

import { useState } from "react";
import { saveFacilityFieldsAction } from "@/lib/actions/facility-registry";
import type { FacilityField, FacilityRegistry } from "@/lib/server/schemas-facility-registry";
import { parseChoices } from "../domain/facility-view";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";
import type { MessageKey } from "@/features/i18n/messages/en";

type Draft = { key: string; label: string; kind: FacilityField["kind"]; choices: string; types: string[]; unit: string };
const KINDS: FacilityField["kind"][] = ["TEXT", "NUMBER", "YES_NO", "CHOICE", "DATE"];
const toDraft = (f: FacilityField): Draft => ({ key: f.key, label: f.label, kind: f.kind, choices: (f.options ?? []).join(", "), types: f.types ?? [], unit: f.unit ?? "" });

/**
 * The details an organisation keeps about each facility (Phase 67): a number, a yes or no, a date, a choice from a list or a short text,
 * for every facility or only for chosen kinds. An administrator defines them (or takes a starting list for a sector); everyone else
 * fills them in on a facility's page or from a spreadsheet.
 */
export function FacilityFieldsCard({ initial }: { initial: FacilityRegistry }) {
  const { t } = useI18n();
  const [rows, setRows] = useState<Draft[]>(initial.fields.map(toDraft));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (i: number, patch: Partial<Draft>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const save = async () => {
    const r = await saveFacilityFieldsAction(rows.filter((x) => x.label.trim()).map((x) => ({ key: x.key || undefined, label: x.label, kind: x.kind, ...(x.kind === "CHOICE" ? { options: parseChoices(x.choices) } : {}), ...(x.types.length ? { types: x.types } : {}), ...(x.kind === "NUMBER" && x.unit.trim() ? { unit: x.unit.trim() } : {}) })));
    if (r.ok) { setRows(r.value.fields.map(toDraft)); setMsg({ ok: true, text: t("facility.details.saved") }); } else setMsg({ ok: false, text: r.error.message });
  };
  const field = "rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900";
  return (
    <section className="card space-y-3" data-testid="facility-fields" aria-labelledby="facility-fields-h">
      <div>
        <h2 id="facility-fields-h" className="section-title">{t("facility.fields.title")}</h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">{t("facility.fields.intro")}</p>
      </div>
      <ul className="space-y-3">
        {rows.map((r, i) => (
          <li key={i} className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10">
            <label className="text-xs text-slate-500">{t("facility.fields.name")}<input className={`${field} mt-1 block w-full`} value={r.label} onChange={(e) => set(i, { label: e.target.value })} /></label>
            <label className="text-xs text-slate-500">{t("facility.fields.kind")}
              <select className={`${field} mt-1 block w-full`} value={r.kind} onChange={(e) => set(i, { kind: e.target.value as Draft["kind"] })}>{KINDS.map((k) => <option key={k} value={k}>{t(`facility.kind.${k}` as MessageKey)}</option>)}</select>
            </label>
            {r.kind === "CHOICE" && <label className="text-xs text-slate-500 sm:col-span-2">{t("facility.fields.choices")}<input className={`${field} mt-1 block w-full`} value={r.choices} onChange={(e) => set(i, { choices: e.target.value })} /></label>}
            {r.kind === "NUMBER" && <label className="text-xs text-slate-500">{t("facility.fields.unit")}<input className={`${field} mt-1 block w-full`} value={r.unit} onChange={(e) => set(i, { unit: e.target.value })} /></label>}
            <fieldset className="text-xs text-slate-500 sm:col-span-2">
              <legend>{t("facility.fields.appliesTo")}</legend>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-700 dark:text-slate-200">
                <label className="inline-flex items-center gap-1"><input type="checkbox" checked={r.types.length === 0} onChange={() => set(i, { types: [] })} />{t("facility.fields.allKinds")}</label>
                {initial.types.map((ty) => <label key={ty.key} className="inline-flex items-center gap-1"><input type="checkbox" checked={r.types.includes(ty.key)} onChange={(e) => set(i, { types: e.target.checked ? [...r.types, ty.key] : r.types.filter((x) => x !== ty.key) })} />{ty.label}</label>)}
              </div>
            </fieldset>
            <div className="flex items-end justify-end"><button type="button" className="text-xs text-red-700 underline" onClick={() => setRows(rows.filter((_, j) => j !== i))}>{t("rules.remove")}</button></div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-secondary btn-sm" onClick={() => setRows([...rows, { key: "", label: "", kind: "NUMBER", choices: "", types: [], unit: "" }])}>+ {t("facility.fields.add")}</button>
        <select aria-label={t("facility.fields.starting")} className={field} value="" onChange={(e) => { const add = initial.suggested[e.target.value] ?? []; setRows([...rows, ...add.filter((a) => !rows.some((x) => (x.key || x.label.toLowerCase()) === a.key)).map(toDraft)]); }}>
          <option value="">{t("facility.fields.starting")}</option>{Object.keys(initial.suggested).map((k) => <option key={k} value={k}>{k.replace(/_/g, " ").toLowerCase()}</option>)}
        </select>
        <button type="button" className="btn-primary btn-sm" onClick={() => void save()}>{t("facility.fields.save")}</button>
        {msg && <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-sm text-emerald-700" : "text-sm text-red-700"}>{msg.text}</span>}
      </div>
    </section>
  );
}

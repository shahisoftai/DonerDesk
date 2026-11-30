"use client";

import { useState } from "react";
import { saveFacilityDetailsAction } from "@/lib/actions/facility-registry";
import type { FacilityField, RegistryRow } from "@/lib/server/schemas-facility-registry";
import { inputValue } from "../domain/facility-view";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";

/** One facility's details on its own page (Phase 67): one input per field that applies to its kind; an empty box removes the answer. */
export function FacilityDetailsForm({ row, fields, canEdit }: { row: RegistryRow; fields: FacilityField[]; canEdit: boolean }) {
  const { t } = useI18n();
  const applicable = fields.filter((f) => row.fieldKeys.includes(f.key));
  const [vals, setVals] = useState<Record<string, string>>(Object.fromEntries(applicable.map((f) => [f.key, inputValue(row, f)])));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (applicable.length === 0) return <section className="space-y-1" data-testid="facility-details"><h2 className="section-title">{t("facility.details.title")}</h2><p className="text-sm text-slate-600 dark:text-slate-300">{t("facility.details.none")}</p></section>;
  const save = async () => {
    const r = await saveFacilityDetailsAction(row.id, vals);
    setMsg(r.ok ? { ok: true, text: t("facility.details.saved") } : { ok: false, text: r.error.message });
  };
  const input = "mt-1 block w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900";
  return (
    <section className="space-y-3" data-testid="facility-details" aria-labelledby="facility-details-h">
      <h2 id="facility-details-h" className="section-title">{t("facility.details.title")}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {applicable.map((f) => (
          <label key={f.key} className="text-xs text-slate-500">{f.label}{f.unit ? ` (${f.unit})` : ""}
            {f.kind === "YES_NO" ? (
              <select disabled={!canEdit} className={input} value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}><option value="">{t("facility.notSet")}</option><option value="yes">{t("facility.yes")}</option><option value="no">{t("facility.no")}</option></select>
            ) : f.kind === "CHOICE" ? (
              <select disabled={!canEdit} className={input} value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}><option value="">{t("facility.notSet")}</option>{(f.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}</select>
            ) : (
              <input disabled={!canEdit} className={input} type={f.kind === "DATE" ? "date" : "text"} inputMode={f.kind === "NUMBER" ? "decimal" : undefined} value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} />
            )}
          </label>
        ))}
      </div>
      {canEdit && <div className="flex items-center gap-3"><button type="button" className="btn-primary btn-sm" onClick={() => void save()}>{t("facility.details.save")}</button>{msg && <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-sm text-emerald-700" : "text-sm text-red-700"}>{msg.text}</span>}</div>}
    </section>
  );
}

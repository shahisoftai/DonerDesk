"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveFacilityDetailsAction } from "@/lib/actions/facility-registry";
import { updatePlaceAction } from "@/lib/actions/places";
import type { FacilityField, RegistryRow } from "@/lib/server/schemas-facility-registry";
import { inputValue } from "../domain/facility-view";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";

/** One facility's details on its own page (Phase 67): one input per field that applies to its kind; an empty box removes the answer. */
export function FacilityDetailsForm({ row, fields, types, canEdit }: { row: RegistryRow; fields: FacilityField[]; types: Array<{ key: string; label: string }>; canEdit: boolean }) {
  const { t } = useI18n();
  const router = useRouter();
  const applicable = fields.filter((f) => row.fieldKeys.includes(f.key));
  const [vals, setVals] = useState<Record<string, string>>(Object.fromEntries(applicable.map((f) => [f.key, inputValue(row, f)])));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const setType = async (key: string) => {
    const r = await updatePlaceAction(row.id, { facilityType: key || null });
    if (r.ok) router.refresh(); else setMsg({ ok: false, text: r.error.message });
  };
  const typePicker = types.length > 0 && (
    <label className="block text-xs text-slate-500">{t("facility.registry.filterType")}
      <select disabled={!canEdit} data-testid="facility-type" className="mt-1 block rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900" value={row.typeKey} onChange={(e) => void setType(e.target.value)}>
        <option value="">{t("facility.notSet")}</option>{types.map((ty) => <option key={ty.key} value={ty.key}>{ty.label}</option>)}
      </select>
    </label>
  );
  if (applicable.length === 0) return <section className="space-y-2" data-testid="facility-details"><h2 className="section-title">{t("facility.details.title")}</h2>{typePicker}<p className="text-sm text-slate-600 dark:text-slate-300">{fields.length === 0 ? t("facility.details.none") : t("facility.details.noneForKind")}</p>{msg && !msg.ok && <p role="alert" className="text-sm text-red-700">{msg.text}</p>}</section>;
  const save = async () => {
    const r = await saveFacilityDetailsAction(row.id, vals);
    setMsg(r.ok ? { ok: true, text: t("facility.details.saved") } : { ok: false, text: r.error.message });
  };
  const input = "mt-1 block w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900";
  return (
    <section className="space-y-3" data-testid="facility-details" aria-labelledby="facility-details-h">
      <h2 id="facility-details-h" className="section-title">{t("facility.details.title")}</h2>
      {typePicker}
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

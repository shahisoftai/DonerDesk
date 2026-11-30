"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { importFacilitySheetAction } from "@/lib/actions/facility-registry";
import type { FacilityImport, FacilityRegistry } from "@/lib/server/schemas-facility-registry";
import { cellText, filterFacilities } from "../domain/facility-view";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";

/** Every facility with its details (Phase 67): filter by kind, search, only the incomplete; a spreadsheet out and back, checked before it is saved. */
export function FacilityRegistryView({ data }: { data: FacilityRegistry }) {
  const { t } = useI18n();
  const [type, setType] = useState(""); const [search, setSearch] = useState(""); const [incompleteOnly, setIncompleteOnly] = useState(false);
  const [sheet, setSheet] = useState<string | null>(null);
  const [result, setResult] = useState<FacilityImport | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = useMemo(() => filterFacilities(data.rows, { type, search, incompleteOnly }), [data.rows, type, search, incompleteOnly]);
  const download = () => {
    const url = URL.createObjectURL(new Blob([data.csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "facilities.csv"; a.click(); URL.revokeObjectURL(url);
  };
  const run = async (apply: boolean) => {
    if (sheet === null) return;
    setBusy(true); const r = await importFacilitySheetAction(sheet, apply); setBusy(false);
    setResult(r.ok ? r.value : { applied: false, rows: 0, facilities: 0, problems: [{ row: 0, message: r.error.message }], notes: [] });
    if (r.ok && r.value.applied) { setSheet(null); window.setTimeout(() => window.location.reload(), 1200); }
  };
  const box = "rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900";
  if (data.rows.length === 0) return <p className="text-sm" data-testid="facility-empty">{t("facility.registry.empty")}</p>;
  return (
    <div className="space-y-4" data-testid="facility-registry">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label={t("facility.registry.filterType")} className={box} value={type} onChange={(e) => setType(e.target.value)}><option value="">{t("facility.registry.all")}</option>{data.types.map((ty) => <option key={ty.key} value={ty.key}>{ty.label}</option>)}</select>
        <input aria-label={t("facility.registry.search")} placeholder={t("facility.registry.search")} className={`${box} w-56`} value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="inline-flex items-center gap-1 text-sm"><input type="checkbox" checked={incompleteOnly} onChange={(e) => setIncompleteOnly(e.target.checked)} />{t("facility.registry.incomplete")}</label>
        <button type="button" className="btn-secondary btn-sm ms-auto" onClick={download}>{t("facility.registry.download")}</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-xs text-slate-500">
            <th className="py-1 text-start">{t("facility.fields.name")}</th><th className="py-1 text-start">{t("facility.registry.filterType")}</th>
            {data.fields.map((f) => <th key={f.key} className="py-1 text-start">{f.label}{f.unit ? ` (${f.unit})` : ""}</th>)}<th className="py-1 text-end">{t("facility.details.title")}</th>
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-200 align-top dark:border-white/10">
                <td className="py-1.5"><Link className="link" href={`/places/${r.id}`}>{r.name}</Link><div className="text-xs text-slate-500">{r.path}{r.code ? ` · ${r.code}` : ""}</div></td>
                <td className="py-1.5">{r.typeLabel}</td>
                {data.fields.map((f) => { const c = cellText(r, f); return <td key={f.key} className="py-1.5">{c === null ? <span className="text-slate-300" aria-label="not applicable">—</span> : c === "" ? <span className="text-slate-400">{t("facility.notSet")}</span> : c}</td>; })}
                <td className="py-1.5 text-end tabular-nums" title={t("facility.registry.complete", { done: r.filled, total: r.applicable })}>{r.filled}/{r.applicable}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.canEdit && (
        <section className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-white/10" data-testid="facility-import">
          <label className="text-sm font-medium">{t("facility.registry.upload")}
            <input type="file" accept=".csv,.tsv,.txt" className="mt-1 block text-sm" onChange={async (e) => { const f = e.target.files?.[0]; setResult(null); setSheet(f ? await f.text() : null); }} />
          </label>
          {sheet !== null && <div className="flex gap-2"><button type="button" disabled={busy} className="btn-secondary btn-sm" onClick={() => void run(false)}>{t("facility.registry.check")}</button>{result && result.problems.length === 0 && !result.applied && <button type="button" disabled={busy} className="btn-primary btn-sm" onClick={() => void run(true)}>{t("facility.registry.apply")}</button>}</div>}
          {result && result.problems.length === 0 && <p role="status" className="text-sm text-emerald-700">{result.applied ? t("facility.registry.saved", { count: result.facilities }) : t("facility.registry.checked", { count: result.facilities })}</p>}
          {result && result.problems.length > 0 && <div role="alert" className="text-sm text-red-700"><p>{t("facility.registry.problems")}</p><ul className="list-disc ps-5">{result.problems.map((p, i) => <li key={i}>{p.row ? `Row ${p.row}: ` : ""}{p.message}</li>)}</ul></div>}
          {result?.notes.map((n, i) => <p key={i} className="text-xs text-slate-500">{n}</p>)}
        </section>
      )}
    </div>
  );
}

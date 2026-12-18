"use client";

import { useMemo, useState, type ReactNode } from "react";
import { buildDataChart, CHART_PALETTES, DATA_CHART_TEMPLATES, DATA_CHART_TEMPLATE_ORDER, type DataChartResult, type DataChartSpec, type LegacyDataChartTemplate as DataChartTemplate } from "@donordesk/domain/contexts/reporting/data-charts.js";
import { CHART_MEASURES, PIVOT_MEASURE_LABEL, type ChartMeasure } from "@donordesk/domain/contexts/reporting/data-sheet.js";
import type { ChartType } from "@donordesk/domain/contexts/reporting/chart-config.js";
import type { DataSheetResponse } from "@/lib/server/schemas";
import { EChartFigure } from "@/features/reporting/presentation/ChartFigure";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
const TYPE_LABEL: Record<ChartType, string> = { BAR: "Bar", LINE: "Line", PIE: "Pie", AREA: "Area", RADAR: "Radar", GAUGE: "Gauge" };

/** Quick starts for the combinations people ask for most; each only fills the form. */
const PRESETS: Array<{ label: string; spec: Partial<DataChartSpec> & { template: DataChartTemplate } }> = [
  { label: "Monthly achievement of an indicator", spec: { template: "INDICATOR_OVER_TIME", measure: "PERIOD", type: "BAR" } },
  { label: "Cumulative vs target", spec: { template: "INDICATOR_OVER_TIME", measure: "CUMULATIVE", type: "LINE", showTarget: true } },
  { label: "Achievement vs target", spec: { template: "INDICATOR_VS_TARGET", type: "BAR" } },
  { label: "Progress of all indicators", spec: { template: "INDICATORS_PROGRESS", type: "BAR" } },
  { label: "Budget vs expenditure", spec: { template: "FINANCE_BUDGET_VS_SPEND", type: "BAR" } },
];

/**
 * Indicators worth drawing first: those with the most recorded values (a chart of one value says nothing). Progress charts
 * skip rates; several-over-time charts keep to the unit most of them share, so the default never mixes raw axes.
 */
export function defaultIndicatorIds(sheet: DataSheetResponse, template: DataChartTemplate): string[] {
  const info = DATA_CHART_TEMPLATES[template];
  if (info.indicators === "none") return [];
  const counts = new Map<string, number>();
  for (const c of sheet.cells) if (c.periodValue.trim() !== "" || c.cumulativeValue.trim() !== "") counts.set(c.indicatorId, (counts.get(c.indicatorId) ?? 0) + 1);
  let pool = sheet.indicators.filter((i) => counts.has(i.id));
  if (pool.length === 0) pool = sheet.indicators;
  if (template === "INDICATORS_PROGRESS") pool = pool.filter((i) => !i.isRate && Number.parseFloat(i.target.replace(/,/g, "")) > 0);
  if (template === "INDICATOR_VS_TARGET") pool = pool.filter((i) => !i.isRate && Number.parseFloat(i.target.replace(/,/g, "")) > 0).concat(pool);
  const ranked = [...pool].sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0));
  if (info.indicators === "one") return ranked[0] ? [ranked[0].id] : [];
  if (template === "INDICATORS_OVER_TIME") {
    const byUnit = new Map<string, number>();
    for (const i of ranked) byUnit.set(i.unit ?? "", (byUnit.get(i.unit ?? "") ?? 0) + 1);
    const unit = [...byUnit.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return ranked.filter((i) => (i.unit ?? "") === unit).slice(0, 6).map((i) => i.id);
  }
  return ranked.slice(0, 12).map((i) => i.id);
}

/**
 * The chart builder. On its own (the Data Center page) it only previews; give it `footer` to add controls under the preview,
 * such as "add to a report", and `initialSpec` to edit a chart that already exists.
 */
export function DataChartBuilder({
  sheet,
  initialSpec,
  footer,
  stacked = false,
}: {
  sheet: DataSheetResponse;
  initialSpec?: DataChartSpec;
  footer?: (state: { spec: DataChartSpec; result: DataChartResult }) => ReactNode;
  /** Settings above the preview instead of beside it (a narrow dialog). */
  stacked?: boolean;
}) {
  const [spec, setSpec] = useState<DataChartSpec>(
    initialSpec ?? { template: "INDICATOR_OVER_TIME", indicatorIds: defaultIndicatorIds(sheet, "INDICATOR_OVER_TIME"), measure: "PERIOD", type: "BAR", showTarget: false },
  );
  const [filter, setFilter] = useState("");
  const info = DATA_CHART_TEMPLATES[spec.template];
  const templates = DATA_CHART_TEMPLATE_ORDER.filter((t) => sheet.financeEnabled || !t.startsWith("FINANCE_"));

  const result = useMemo(() => buildDataChart(sheet, spec), [sheet, spec]);
  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return sheet.indicators.filter((i) => !q || i.code.toLowerCase().includes(q) || i.name.toLowerCase().includes(q));
  }, [sheet.indicators, filter]);

  function update(patch: Partial<DataChartSpec>): void {
    setSpec((s) => ({ ...s, ...patch }));
  }

  /** `fresh` (a quick start) picks the indicators itself; changing the chart keeps the person's choice where it still fits. */
  function applyTemplate(template: DataChartTemplate, patch: Partial<DataChartSpec> = {}, fresh = false): void {
    const next = DATA_CHART_TEMPLATES[template];
    setSpec((s) => {
      const keep = !fresh && next.indicators !== "none" && s.indicatorIds.length > 0;
      const ids = keep ? (next.indicators === "one" ? s.indicatorIds.slice(0, 1) : s.indicatorIds) : defaultIndicatorIds(sheet, template);
      return { ...s, template, type: next.types.includes(s.type) ? s.type : next.types[0]!, indicatorIds: ids, showTarget: false, ...patch };
    });
  }

  function toggle(id: string): void {
    setSpec((s) => {
      if (info.indicators === "one") return { ...s, indicatorIds: [id] };
      return { ...s, indicatorIds: s.indicatorIds.includes(id) ? s.indicatorIds.filter((x) => x !== id) : [...s.indicatorIds, id] };
    });
  }

  if (sheet.periods.length === 0) return <p className="card text-sm text-slate-500"><Tx s="Create a reporting period and record values to chart them here." /></p>;

  return (
    <div className={stacked ? "grid gap-6" : "grid gap-6 lg:grid-cols-[22rem_1fr]"}>
      <div className="space-y-4">
        <div>
          <p className="text-xs font-medium text-slate-500"><Tx s="Quick start" /></p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.filter((p) => sheet.financeEnabled || !p.spec.template.startsWith("FINANCE_")).map((p) => (
              <button key={p.label} type="button" className="rounded-full border border-slate-300 px-3 py-1 text-xs hover:border-brand-400 hover:text-brand-700 dark:border-white/15" onClick={() => applyTemplate(p.spec.template, { measure: p.spec.measure ?? "PERIOD", showTarget: p.spec.showTarget ?? false, ...(p.spec.type ? { type: p.spec.type } : {}) }, true)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-xs text-slate-500"><Tx s="Chart" /><Select className="mt-1" value={spec.template} onChange={(e) => applyTemplate(e.target.value as DataChartTemplate)}>
            {templates.map((t) => <option key={t} value={t}>{DATA_CHART_TEMPLATES[t].label}</option>)}
          </Select>
          <span className="mt-1 block">{info.description}</span>
        </label>

        {info.indicators !== "none" && (
          <fieldset>
            <legend className="text-xs text-slate-500">{info.indicators === "one" ? "Indicator" : `Indicators (${spec.indicatorIds.length} chosen)`}</legend>
            <Input className="mt-1" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find an indicator" aria-label="Find an indicator" />
            <div className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2 dark:border-white/10">
              {shown.map((i) => (
                <label key={i.id} className="flex cursor-pointer items-start gap-2 text-sm">
                  <input type={info.indicators === "one" ? "radio" : "checkbox"} name="chart-indicator" checked={spec.indicatorIds.includes(i.id)} onChange={() => toggle(i.id)} className="mt-1" />
                  <span><span className="font-mono text-xs text-slate-500">{i.code}</span> {i.name}</span>
                </label>
              ))}
              {shown.length === 0 && <p className="text-xs text-slate-500"><Tx s="No indicator matches." /></p>}
            </div>
            {info.indicators === "many" && (
              <div className="mt-1 flex gap-3 text-xs">
                <button type="button" className="text-brand-600 hover:underline" onClick={() => update({ indicatorIds: shown.map((i) => i.id) })}><Tx s="Choose all shown" /></button>
                <button type="button" className="text-brand-600 hover:underline" onClick={() => update({ indicatorIds: [] })}><Tx s="Clear" /></button>
              </div>
            )}
          </fieldset>
        )}

        {info.usesMeasure && (
          <label className="block text-xs text-slate-500"><Tx s="Measure" /><Select className="mt-1" value={spec.measure} onChange={(e) => update({ measure: e.target.value as ChartMeasure })}>
              {CHART_MEASURES.map((m) => <option key={m} value={m}>{PIVOT_MEASURE_LABEL[m]}</option>)}
            </Select>
          </label>
        )}

        {(spec.template === "INDICATOR_VS_TARGET" || spec.template === "INDICATORS_PROGRESS") && (
          <p className="text-xs text-slate-500"><Tx s="Uses the latest recorded value in the period range below." /></p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-slate-500"><Tx s="From" /><Select className="mt-1" value={spec.fromPeriodId ?? ""} onChange={(e) => update({ fromPeriodId: e.target.value || undefined })}>
              <option value=""><Tx s="First period" /></option>
              {sheet.periods.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </Select>
          </label>
          <label className="text-xs text-slate-500"><Tx s="To" /><Select className="mt-1" value={spec.toPeriodId ?? ""} onChange={(e) => update({ toPeriodId: e.target.value || undefined })}>
              <option value=""><Tx s="Last period" /></option>
              {sheet.periods.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </Select>
          </label>
        </div>

        <div>
          <p className="text-xs text-slate-500"><Tx s="Chart type" /></p>
          <div className="mt-1 flex flex-wrap gap-1" role="tablist" aria-label="Chart type">
            {info.types.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={spec.type === t} onClick={() => update({ type: t })} className={`rounded-md px-3 py-1.5 text-sm font-medium ${spec.type === t ? "bg-brand-500/15 text-brand-700 dark:text-brand-300" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"}`}>
                {TYPE_LABEL[t]}
              </button>
            ))}
          </div>
        </div>

        <ColourPicker spec={spec} result={result} onChange={(colors) => update({ colors })} />

        {spec.template === "INDICATOR_OVER_TIME" && spec.measure === "CUMULATIVE" && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={spec.showTarget} onChange={(e) => update({ showTarget: e.target.checked })} />{" "}<Tx s="Show the target line" /></label>
        )}

        <label className="block text-xs text-slate-500"><Tx s="Title (optional)" /><Input className="mt-1" value={spec.title ?? ""} onChange={(e) => update({ title: e.target.value || undefined })} placeholder="Leave empty for an automatic title" />
        </label>
      </div>

      <div>
        {result.ok ? (
          <>
            <h3 className="font-medium">{result.title}</h3>
            <EChartFigure option={result.option} caption={`Drawn from the recorded values in the data sheet.`} />
            {result.notes.map((n) => <p key={n} className="mt-1 text-xs text-amber-700 dark:text-amber-300">{n}</p>)}
          </>
        ) : (
          <div className="card text-sm text-slate-600 dark:text-slate-300" role="status">{result.reason}</div>
        )}
        {footer?.({ spec, result })}
      </div>
    </div>
  );
}

const STANDARD = CHART_PALETTES[0]!.colors;

/** Colour choice: a ready-made palette, or one colour per series (per slice for a pie). Saved with the chart. */
function ColourPicker({ spec, result, onChange }: { spec: DataChartSpec; result: DataChartResult; onChange: (colors: string[] | undefined) => void }) {
  if (!result.ok) return null;
  const labels = spec.type === "PIE" ? result.resolved.categories : result.resolved.series.map((s) => s.name);
  const slots = Math.min(labels.length, 12);
  if (slots === 0) return null;
  const current = (i: number): string => spec.colors?.[i] ?? STANDARD[i % STANDARD.length]!;
  const setOne = (i: number, value: string): void => onChange(Array.from({ length: slots }, (_, k) => (k === i ? value : current(k))));
  const usingPalette = (colors: string[]): boolean => Array.from({ length: slots }, (_, i) => colors[i % colors.length]!.toLowerCase()).join() === Array.from({ length: slots }, (_, i) => current(i).toLowerCase()).join();
  return (
    <fieldset>
      <legend className="text-xs text-slate-500"><Tx s="Colours" /></legend>
      <div className="mt-1 flex flex-wrap gap-2">
        {CHART_PALETTES.map((p) => {
          const active = usingPalette(p.colors);
          return (
            <button
              key={p.id}
              type="button"
              title={p.label}
              aria-label={`${p.label} colours`}
              aria-pressed={active}
              onClick={() => onChange(p.id === "STANDARD" ? undefined : Array.from({ length: slots }, (_, i) => p.colors[i % p.colors.length]!))}
              className={`flex overflow-hidden rounded-md border ${active ? "border-brand-600 ring-2 ring-brand-500/40" : "border-slate-300 dark:border-white/15"}`}
            >
              {p.colors.slice(0, 5).map((c) => <span key={c} className="block h-6 w-4" style={{ backgroundColor: c }} />)}
            </button>
          );
        })}
      </div>
      <div className="mt-2 space-y-1">
        {labels.slice(0, slots).map((label, i) => (
          <label key={`${label}-${i}`} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="color" aria-label={`Colour for ${label}`} value={current(i)} onChange={(e) => setOne(i, e.target.value)} className="h-7 w-9 cursor-pointer rounded border border-slate-300 bg-transparent p-0.5 dark:border-white/15" />
            <span className="truncate">{label}</span>
          </label>
        ))}
      </div>
      {spec.colors && <button type="button" className="mt-1 text-xs text-brand-600 hover:underline" onClick={() => onChange(undefined)}><Tx s="Back to standard colours" /></button>}
    </fieldset>
  );
}

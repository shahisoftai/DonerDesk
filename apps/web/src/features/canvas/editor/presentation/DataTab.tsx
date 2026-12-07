"use client";

import { respondsTo, type BlockInstance, type BlockModel, type BlockPin, type FilterChoices } from "@donordesk/domain/contexts/canvas/index.js";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";

interface Props { block: BlockInstance; model: BlockModel<unknown> | undefined; table: { headers: string[]; rows: string[][] } | undefined; projectName: string | undefined; choices?: FilterChoices | undefined; onPin?: ((pin: BlockPin | null) => void) | undefined }

/**
 * The Data tab (Phase 50.1): which project the block reads, which filters change it, and the figures it shows right now (the same
 * table "View data" shows). It reads; nothing here changes the block.
 */
export function DataTab({ block, model, table, projectName, choices, onPin }: Props) {
  const { t } = useI18n();
  const follows = respondsTo(block);
  const pin = block.pin ?? {};
  const set = (key: keyof BlockPin, value: string) => {
    const next: BlockPin = { ...pin };
    if (value) (next as Record<string, unknown>)[key] = value; else delete (next as Record<string, unknown>)[key];
    onPin?.(Object.keys(next).length ? next : null);
  };
  const box = "w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-600 dark:bg-slate-900";
  const field = (key: keyof BlockPin, label: string, options: Array<{ value: string; label: string }>) => options.length === 0 ? null : (
    <label className="block space-y-1"><span className="block text-xs">{label}</span>
      <select className={box} value={String((pin as Record<string, unknown>)[key] ?? "")} onChange={(e) => set(key, e.target.value)}><option value="">{t("data.pin.follow")}</option>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
  );
  return (
    <div className="space-y-4 text-sm" data-testid="data-tab">
      <section><h3 className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{t("data.source")}</h3><p>{projectName ?? t("data.noProject")}</p></section>
      <section><h3 className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{t("data.follows")}</h3>
        {follows.length === 0 ? <p className="text-slate-500">{t("data.followsNone")}</p> : <ul className="flex flex-wrap gap-1">{follows.map((d) => <li key={d} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">{t(`filter.${d}` as never)}</li>)}</ul>}
      </section>
      {onPin && choices && (
        <section data-testid="pin-section"><h3 className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{t("data.pin.title")}</h3>
          <p className="mb-2 text-xs text-slate-500">{t("data.pin.help")}</p>
          <div className="space-y-2">
            {field("periodId", t("canvas.ui.filtersPeriod"), choices.periods.map((p) => ({ value: p.id, label: p.label })))}
            {field("group", t("canvas.ui.filtersGroup"), choices.groups.map((g) => ({ value: g, label: g })))}
            {field("status", t("data.pin.status"), choices.statuses.map((g) => ({ value: g, label: g })))}
            {field("level", t("canvas.ui.filtersLevel"), choices.levels.map((g) => ({ value: g, label: g })))}
            {field("indicator", t("canvas.ui.filtersIndicator"), choices.indicators.map((i) => ({ value: i.id, label: `${i.label} ${i.name}` })))}
          </div>
          {block.pin && <button type="button" className="mt-2 text-xs underline" onClick={() => onPin(null)}>{t("data.pin.clear")}</button>}
        </section>
      )}
      <section><h3 className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{t("data.preview")}</h3>
        {table && table.rows.length > 0 ? (
          <div className="max-h-64 overflow-auto rounded border border-slate-200 dark:border-slate-700">
            <table className="w-full text-xs"><thead className="sticky top-0 bg-slate-50 dark:bg-slate-800"><tr>{table.headers.map((h, i) => <th key={i} scope="col" className="px-2 py-1 text-start font-medium">{h}</th>)}</tr></thead>
              <tbody>{table.rows.slice(0, 50).map((r, i) => <tr key={i} className="border-t border-slate-100 dark:border-slate-800">{r.map((c, j) => <td key={j} className="px-2 py-1 tabular-nums">{c === "" ? t("card.notReported") : c}</td>)}</tr>)}</tbody></table>
          </div>
        ) : model && model.state !== "ready" ? <p className="text-slate-500">{model.reason}</p> : <p className="text-slate-500">{t("data.previewEmpty")}</p>}
        {model?.state === "ready" && model.notes.length > 0 && <ul className="mt-1 text-xs text-amber-800 dark:text-amber-200">{model.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
      </section>
    </div>
  );
}
